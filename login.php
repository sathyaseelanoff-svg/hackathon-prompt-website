<?php
require_once __DIR__.'/includes/auth.php';
$error='';
if ($_SERVER['REQUEST_METHOD']==='POST') {
    $email=filter_var(trim($_POST['email']??''), FILTER_VALIDATE_EMAIL);
    $pass=(string)($_POST['password']??'');
    if($email && $pass) {
        $st=db()->prepare('SELECT id,name,email,password_hash,role FROM users WHERE email=? AND is_active=1');
        $st->execute([$email]); $u=$st->fetch();
        if($u && password_verify($pass,$u['password_hash'])) {
            session_regenerate_id(true); unset($u['password_hash']); $_SESSION['user']=$u;
            header('Location: '.BASE_URL.'/index.php'); exit;
        }
    }
    $error='Invalid email or password.';
}
$pageTitle='Sign in'; include __DIR__.'/includes/header.php';
?>
<section class="login-wrap"><div class="login-card"><p class="eyebrow">ARR FINANCE PORTAL</p><h1>Welcome back.</h1><p class="muted">Sign in to access vehicle intelligence and finance tools.</p>
<?php if($error): ?><div class="alert"><?= h($error) ?></div><?php endif; ?>
<form method="post"><label>Email address</label><input type="email" name="email" required autocomplete="username"><label>Password</label><input type="password" name="password" required autocomplete="current-password"><button class="btn btn-primary full">Sign in</button></form>
<div class="demo-hint"><b>Demo admin</b><br>admin@arrfinance.local / Password@123<br><br><b>Demo dealer</b><br>dealer@arrfinance.local / Password@123</div></div></section>
<?php include __DIR__.'/includes/footer.php'; ?>
