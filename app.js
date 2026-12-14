document.querySelectorAll('[data-tab]').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('[data-tab]').forEach(b=>b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c=>c.classList.add('hidden'));
  btn.classList.add('active'); document.getElementById(btn.dataset.tab).classList.remove('hidden');
}));
const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(n||0));
function renderResult(el,data,kind){
  if(kind==='recommend'){
    el.innerHTML=data.items.length?'<div class="recommend-grid">'+data.items.map(v=>`<article class="recommend-card"><div class="score">${Number(v.score).toFixed(0)}<small>/100</small></div><b>${esc(v.make)} ${esc(v.model)}</b><p>${esc(v.year)} · ${esc(v.fuel)} · ${esc(v.body_type)}</p><strong>${money(v.price)}</strong><small>${esc(v.reason||'')}</small></article>`).join('')+'</div>':'<p>No matching vehicles yet. Try widening your preferences.';
  } else if(kind==='affordability'){
    const r=data.result; el.innerHTML=`<div class="result-highlight"><span>Suggested vehicle budget</span><strong>${money(r.vehicle_budget)}</strong><p>Estimated comfortable EMI: ${money(r.suggested_emi)} / month</p><small>${esc(r.note)}</small></div>`;
  } else if(kind==='tco'){
    const r=data.result; el.innerHTML=`<div class="metric-grid">${metric('Fuel',r.fuel_cost)}${metric('Insurance',r.insurance_cost)}${metric('Maintenance',r.maintenance_cost)}${metric('Depreciation',r.depreciation)}</div><div class="result-highlight"><span>Net ownership cost</span><strong>${money(r.net_ownership_cost)}</strong><p>Average per year: ${money(r.annual_average)}</p></div>`;
  } else if(kind==='risk'){
    const r=data.result; el.innerHTML=`<div class="result-highlight"><span>Preliminary risk level</span><strong>${esc(r.level)} · ${r.score}/100</strong><p>${r.flags.length?r.flags.map(esc).join(' · '):'No risk flags from the supplied declarations.'}</p><small>${esc(r.note)}</small></div>`;
  } else if(kind==='ev'){
    const r=data.result; el.innerHTML=`<div class="metric-grid">${metric('Petrol annual cost',r.petrol_annual_cost)}${metric('EV annual energy',r.ev_annual_energy_cost)}${metric('Annual net savings',r.annual_net_saving)}</div><div class="result-highlight"><span>Estimated payback</span><strong>${r.estimated_payback_years===null?'Not reached':Number(r.estimated_payback_years).toFixed(1)+' years'}</strong><p>Five-year net savings after premium: ${money(r.five_year_net_saving)}</p></div>`;
  }
}
function metric(label,value){return `<div class="metric"><small>${label}</small><b>${money(value)}</b></div>`}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
document.querySelectorAll('.ajax-form').forEach(form=>form.addEventListener('submit',async e=>{
  e.preventDefault(); const action=form.dataset.action, target=document.getElementById(action+'-result');
  const button=form.querySelector('button'); button.disabled=true; button.textContent='Working…';
  try{
    const body=new FormData(form); body.append('action',action);
    const response=await fetch(window.ARR_BASE+'/api/action.php',{method:'POST',body});
    const data=await response.json(); if(!response.ok||!data.ok) throw new Error(data.error||'Request failed');
    renderResult(target,data,action);
  }catch(err){target.innerHTML='<div class="alert">'+esc(err.message)+'</div>';}
  finally{button.disabled=false;button.textContent=button.dataset.original||({recommend:'Find my matches',affordability:'Check affordability',tco:'Calculate ownership cost',risk:'Assess declared risk',ev:'Compare running costs',create_lead:'Create lead'}[action]||'Submit');}
}));
document.querySelectorAll('.ajax-form button').forEach(b=>b.dataset.original=b.textContent);
async function loadLeads(){
 const target=document.getElementById('lead-list'); if(!target)return;
 try{const r=await fetch(window.ARR_BASE+'/api/action.php?action=list_leads');const d=await r.json();if(!d.ok)throw Error(d.error);
 target.innerHTML=d.items.length?d.items.map(l=>`<div class="lead-row"><div><b>${esc(l.customer_name)}</b><small>${esc(l.phone)} · ${esc(l.vehicle_interest||'Vehicle enquiry')} · ${esc(l.dealer_name||'Unassigned')}</small></div><form class="lead-update"><input type="hidden" name="id" value="${l.id}"><select name="status">${['new','contacted','qualified','won','lost'].map(s=>`<option ${s===l.status?'selected':''}>${s}</option>`).join('')}</select><input name="note" placeholder="Follow-up note"><button class="btn btn-small">Save</button></form></div>`).join(''):'<p class="muted">No leads yet.</p>';
 target.querySelectorAll('.lead-update').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(f);fd.append('action','update_lead');const x=await fetch(window.ARR_BASE+'/api/action.php',{method:'POST',body:fd});const j=await x.json();if(!j.ok)alert(j.error||'Update failed');loadLeads();}));
 }catch(e){target.textContent='Unable to load leads. Sign in with an admin or dealer account and check the database.';}
}
loadLeads();
