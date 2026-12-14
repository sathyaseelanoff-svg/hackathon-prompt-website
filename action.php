<?php
require_once __DIR__.'/../includes/auth.php'; require_login();
header('Content-Type: application/json; charset=utf-8');
function out($data,int $status=200): never { http_response_code($status); echo json_encode($data); exit; }
function num(string $key,float $default=0): float { return max(0,(float)($_POST[$key]??$default)); }
$action=$_POST['action']??$_GET['action']??'';
try {
    if($action==='recommend') {
        $budget=num('budget'); $fuel=$_POST['fuel']??'Any'; $body=$_POST['body']??'Any'; $trans=$_POST['transmission']??'Any'; $mileage=num('min_mileage');
        $vehicles=db()->query("SELECT * FROM vehicles WHERE status='available'")->fetchAll();
        $payload=['budget'=>$budget,'fuel'=>$fuel,'body'=>$body,'transmission'=>$trans,'min_mileage'=>$mileage,'vehicles'=>$vehicles];
        $script=__DIR__.'/../ai_engine/recommendation.py';
        $cmd=escapeshellarg(PYTHON_BIN).' '.escapeshellarg($script).' --json '.escapeshellarg(json_encode($payload));
        $raw=@shell_exec($cmd.' 2>NUL');
        $ranked=json_decode((string)$raw,true);
        if(!is_array($ranked)) {
            $ranked=[];
            foreach($vehicles as $v) {
                $score=0;
                $score+=($budget>0 && $v['price']<=$budget)?40:($budget>0?max(0,20-20*($v['price']-$budget)/$budget):0);
                if($fuel==='Any'||strcasecmp($fuel,$v['fuel'])===0)$score+=20;
                if($body==='Any'||strcasecmp($body,$v['body_type'])===0)$score+=20;
                if($trans==='Any'||strcasecmp($trans,$v['transmission'])===0)$score+=10;
                if($v['mileage']>=$mileage)$score+=10;
                $v['score']=round($score,1); $v['reason']='Matched against your budget and selected preferences.'; $ranked[]=$v;
            }
            usort($ranked,fn($a,$b)=>$b['score']<=>$a['score']);
        }
        $top=array_slice($ranked,0,6);
        db()->prepare('INSERT INTO recommendations(user_id,preferences_json,results_json) VALUES(?,?,?)')->execute([
            current_user()['id'],
            json_encode(['budget'=>$budget,'fuel'=>$fuel,'body'=>$body,'transmission'=>$trans,'min_mileage'=>$mileage]),
            json_encode($top)
        ]);
        out(['ok'=>true,'items'=>$top,'engine'=>'Python scoring engine or PHP fallback']);
    }
    if($action==='affordability') {
        $income=num('income'); $expenses=num('expenses'); $existing=num('existing_emi'); $down=num('down_payment'); $rate=num('rate',9.5); $years=max(1,min(10,(int)num('years',5)));
        $surplus=max(0,$income-$expenses-$existing); $safeEmi=$surplus*.30; $n=$years*12; $r=$rate/1200;
        $factor=$r==0?$n:(pow(1+$r,$n)-1)/($r*pow(1+$r,$n));
        $loan=$safeEmi*$factor; $budget=$loan+$down;
        $result=['monthly_surplus'=>$surplus,'suggested_emi'=>$safeEmi,'estimated_loan'=>$loan,'vehicle_budget'=>$budget,'note'=>'Illustrative 30% of remaining monthly surplus rule; adjust with a qualified financial professional.'];
        db()->prepare('INSERT INTO affordability_profiles(user_id,monthly_income,monthly_expenses,existing_emi,down_payment,suggested_emi,estimated_budget) VALUES(?,?,?,?,?,?,?)')->execute([current_user()['id'],$income,$expenses,$existing,$down,$safeEmi,$budget]);
        out(['ok'=>true,'result'=>$result]);
    }
    if($action==='tco') {
        $price=num('price'); $distance=num('distance'); $eff=max(.1,num('efficiency',15)); $fuel=num('fuel_price'); $insurance=num('insurance'); $maint=num('maintenance'); $years=max(1,min(15,(int)num('years',5))); $resale=num('resale');
        $fuelCost=($distance/$eff)*$fuel*$years; $running=$fuelCost+($insurance+$maint)*$years; $depreciation=max(0,$price-$resale); $total=$price-$resale+$running;
        $r=['fuel_cost'=>$fuelCost,'insurance_cost'=>$insurance*$years,'maintenance_cost'=>$maint*$years,'depreciation'=>$depreciation,'net_ownership_cost'=>$total,'annual_average'=>$total/$years];
        db()->prepare('INSERT INTO ownership_costs(user_id,vehicle_price,annual_distance,years,total_cost,assumptions_json) VALUES(?,?,?,?,?,?)')->execute([current_user()['id'],$price,$distance,$years,$total,json_encode($r)]);
        out(['ok'=>true,'result'=>$r]);
    }
    if($action==='risk') {
        $age=num('age'); $km=num('km'); $acc=$_POST['accident']??'unknown'; $service=$_POST['service']??'none'; $docs=$_POST['docs']??'pending';
        $score=0; $flags=[];
        if($age>10){$score+=20;$flags[]='Vehicle age is above 10 years';} elseif($age>7){$score+=10;$flags[]='Vehicle age is above 7 years';}
        if($km>150000){$score+=25;$flags[]='High declared odometer reading';} elseif($km>100000){$score+=12;$flags[]='Odometer reading exceeds 100,000 km';}
        if($acc==='yes'){$score+=35;$flags[]='Accident history reported';} elseif($acc==='unknown'){$score+=15;$flags[]='Accident history is unknown';}
        if($service==='none'){$score+=20;$flags[]='No service records supplied';} elseif($service==='partial'){$score+=8;$flags[]='Service records are incomplete';}
        if($docs==='issue'){$score+=30;$flags[]='Document discrepancy declared';} elseif($docs==='pending'){$score+=10;$flags[]='Documents still require verification';}
        $score=min(100,$score); $level=$score>=60?'High':($score>=30?'Medium':'Lower');
        db()->prepare('INSERT INTO risk_assessments(user_id,vehicle_age,odometer_km,accident_status,service_status,document_status,risk_score,risk_level,flags_json) VALUES(?,?,?,?,?,?,?,?,?)')->execute([current_user()['id'],$age,$km,$acc,$service,$docs,$score,$level,json_encode($flags)]);
        out(['ok'=>true,'result'=>['score'=>$score,'level'=>$level,'flags'=>$flags,'note'=>'Preliminary screening only. Obtain an independent inspection and verify records with authorized sources.']]);
    }
    if($action==='ev') {
        $d=num('distance'); $pe=max(.1,num('petrol_eff',15)); $pp=num('petrol_price'); $ee=max(.1,num('ev_eff',7)); $ep=num('electricity'); $premium=num('premium'); $ms=num('maintenance_saving');
        $petrol=($d/$pe)*$pp; $electric=($d/$ee)*$ep; $saving=$petrol-$electric+$ms; $payback=$saving>0?$premium/$saving:null;
        $r=['petrol_annual_cost'=>$petrol,'ev_annual_energy_cost'=>$electric,'annual_net_saving'=>$saving,'estimated_payback_years'=>$payback,'five_year_net_saving'=>$saving*5-$premium];
        db()->prepare('INSERT INTO ev_cost_records(user_id,annual_distance,petrol_cost,ev_energy_cost,annual_saving,premium,assumptions_json) VALUES(?,?,?,?,?,?,?)')->execute([current_user()['id'],$d,$petrol,$electric,$saving,$premium,json_encode($r)]);
        out(['ok'=>true,'result'=>$r]);
    }
    if($action==='create_lead') {
        require_role(['admin']); $name=trim($_POST['customer_name']??''); $phone=trim($_POST['phone']??''); $interest=trim($_POST['vehicle_interest']??''); $dealer=num('dealer_id');
        if(!$name||!$phone) out(['ok'=>false,'error'=>'Customer name and phone are required.'],422);
        db()->prepare('INSERT INTO leads(customer_name,phone,vehicle_interest,assigned_dealer_id,created_by) VALUES(?,?,?,?,?)')->execute([$name,$phone,$interest?:null,$dealer?:null,current_user()['id']]);
        out(['ok'=>true,'message'=>'Lead created.']);
    }
    if($action==='list_leads') {
        require_role(['admin','dealer']);
        if(current_user()['role']==='admin') $rows=db()->query("SELECT l.*,u.name dealer_name FROM leads l LEFT JOIN users u ON u.id=l.assigned_dealer_id ORDER BY l.created_at DESC")->fetchAll();
        else { $st=db()->prepare("SELECT l.*,u.name dealer_name FROM leads l LEFT JOIN users u ON u.id=l.assigned_dealer_id WHERE l.assigned_dealer_id=? ORDER BY l.created_at DESC"); $st->execute([current_user()['id']]); $rows=$st->fetchAll(); }
        out(['ok'=>true,'items'=>$rows]);
    }
    if($action==='update_lead') {
        require_role(['admin','dealer']); $id=(int)($_POST['id']??0); $status=$_POST['status']??'new'; $allowed=['new','contacted','qualified','won','lost'];
        if(!in_array($status,$allowed,true)) out(['ok'=>false,'error'=>'Invalid status'],422);
        if(current_user()['role']==='admin') $st=db()->prepare('UPDATE leads SET status=? WHERE id=?');
        else $st=db()->prepare('UPDATE leads SET status=? WHERE id=? AND assigned_dealer_id=?');
        $args=current_user()['role']==='admin'?[$status,$id]:[$status,$id,current_user()['id']]; $st->execute($args);
        db()->prepare('INSERT INTO lead_followups(lead_id,user_id,note,status) VALUES(?,?,?,?)')->execute([$id,current_user()['id'],trim($_POST['note']??'Status updated'),$status]);
        out(['ok'=>true,'message'=>'Lead updated.']);
    }
    out(['ok'=>false,'error'=>'Unknown action'],404);
} catch(Throwable $e) { out(['ok'=>false,'error'=>'Request could not be completed. Check server configuration and database.'],500); }
