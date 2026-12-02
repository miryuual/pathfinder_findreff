<?php
/* Atur kata sandi pustakawan (sekali saja). Hanya bisa dibuka dari komputer server (localhost). */
declare(strict_types=1);

header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');

$remoteAddr = (string)($_SERVER['REMOTE_ADDR'] ?? '');
$isLoopback = in_array($remoteAddr, ['127.0.0.1', '::1'], true)
    || str_starts_with($remoteAddr, '127.');

// Tolak jika ada header forwarded/proxy yang menandakan akses dari luar localhost
$hasProxyHeader = !empty($_SERVER['HTTP_X_FORWARDED_FOR'])
    || !empty($_SERVER['HTTP_X_REAL_IP'])
    || !empty($_SERVER['HTTP_FORWARDED']);

$local = $isLoopback && !$hasProxyHeader;

$dir = __DIR__ . '/data';
$file = $dir . '/admin.php';
$msg = '';
$done = false;
$exists = is_file($file);

if ($local && !$exists && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $a = (string)($_POST['pw'] ?? '');
    $b = (string)($_POST['pw2'] ?? '');

    if (strlen($a) < 8) {
        $msg = 'Kata sandi minimal 8 karakter.';
    } elseif ($a !== $b) {
        $msg = 'Kedua kata sandi tidak sama.';
    } else {
        if (!is_dir($dir) && !@mkdir($dir, 0750, true) && !is_dir($dir)) {
            $msg = 'Gagal membuat folder data. Periksa izin folder.';
        } else {
            // Pastikan folder data memiliki .htaccess penolak akses langsung di Apache
            $htaccess = $dir . '/.htaccess';
            if (!is_file($htaccess)) {
                @file_put_contents($htaccess, "Require all denied\nDeny from all\n", LOCK_EX);
            }

            $payload = json_encode([
                'hash' => password_hash($a, PASSWORD_DEFAULT),
                'created_at' => gmdate('c'),
            ], JSON_UNESCAPED_SLASHES);

            $content = "<?php http_response_code(403); exit; ?>\n" . $payload . "\n";
            $ok = @file_put_contents($file, $content, LOCK_EX);
            if ($ok === false) {
                $msg = 'Gagal menulis ke folder data. Periksa izin folder.';
            } else {
                @chmod($file, 0640);
                $done = true;
                $exists = true;
            }
        }
    }
}
?><!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Pengaturan awal · FindReff</title>
  <style>
    body{font:16px/1.5 system-ui,sans-serif;background:#f1f3fd;color:#14183f;display:grid;place-items:center;min-height:100vh;margin:0}
    main{background:#fff;border-radius:18px;padding:28px;max-width:420px;width:calc(100% - 32px);box-shadow:0 12px 40px -18px rgba(20,24,63,.4)}
    h1{margin:0 0 8px;font-size:1.4rem}
    label{display:block;margin:14px 0 4px;font-weight:600}
    input{width:100%;padding:.7em .9em;border:1px solid #c9cff0;border-radius:10px;font:inherit;box-sizing:border-box}
    button{margin-top:18px;background:#2b3a9c;color:#fff;border:0;border-radius:999px;padding:.7em 1.4em;font:inherit;font-weight:700;cursor:pointer}
    .err{color:#b42318}.ok{color:#067647}a{color:#2b3a9c}
  </style>
</head>
<body>
  <main>
    <h1>🧭 FindReff · Pengaturan awal</h1>
    <?php if (!$local): ?>
      <p class="err">Halaman ini hanya bisa dibuka dari komputer server itu sendiri (alamat <b>http://localhost/…</b>), demi keamanan.</p>
    <?php elseif ($done): ?>
      <p class="ok">✓ Kata sandi pustakawan tersimpan.</p>
      <p>Buka <a href="index.html#/admin">halaman admin</a> dan masuk dengan nama Anda dan kata sandi tadi. Sebaiknya hapus berkas <b>setup.php</b> setelah ini.</p>
    <?php elseif ($exists): ?>
      <p>Kata sandi sudah pernah diatur. Untuk mengatur ulang, hapus berkas <b>data/admin.php</b> lalu muat ulang halaman ini.</p>
      <p><a href="index.html#/admin">Ke halaman admin</a></p>
    <?php else: ?>
      <p>Buat kata sandi untuk masuk ke panel pustakawan.</p>
      <?php if ($msg): ?><p class="err"><?= htmlspecialchars($msg, ENT_QUOTES, 'UTF-8') ?></p><?php endif; ?>
      <form method="post">
        <label for="pw">Kata sandi (min. 8 karakter)</label>
        <input id="pw" name="pw" type="password" required minlength="8" autocomplete="new-password">
        <label for="pw2">Ulangi kata sandi</label>
        <input id="pw2" name="pw2" type="password" required minlength="8" autocomplete="new-password">
        <button type="submit">Simpan</button>
      </form>
    <?php endif; ?>
  </main>
</body>
</html>