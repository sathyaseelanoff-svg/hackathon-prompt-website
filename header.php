<?php require_once __DIR__ . '/auth.php'; $u=current_user(); ?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= h($pageTitle ?? 'Dashboard') ?> | ARR Finance</title><link rel="stylesheet" href="<?= BASE_URL ?>/assets/css/style.css"></head><body>
<header class="topbar"><a class="brand" href="<?= BASE_URL ?>/index.php"><span class="brand-mark">ARR</span><span>FINANCE</span></a>
<nav><a href="<?= BASE_URL ?>/index.php">Dashboard</a><a href="<?= BASE_URL ?>/index.php#recommend">Recommendations</a><a href="<?= BASE_URL ?>/index.php#calculators">Calculators</a><?php if(($u['role']??'')!=='customer'): ?><a href="<?= BASE_URL ?>/index.php#leads">Leads</a><?php endif; ?></nav>
<div class="userbox"><span><?= h($u['name']??'') ?> · <?= h(ucfirst($u['role']??'')) ?></span><a class="btn btn-small btn-ghost" href="<?= BASE_URL ?>/logout.php">Logout</a></div></header>
<main class="container">
