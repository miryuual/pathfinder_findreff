<?php
/* FindReff · API untuk XAMPP (PHP 7.4+). Menyimpan state + sinkron ke MySQL (findreff). */
declare(strict_types=1);

const TEST_MODE = false;
const DATA      = __DIR__ . '/data';
const FLAGS     = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES;
const GUARD     = "<?php http_response_code(403); exit; ?>\n";

/* Konfigurasi MySQL phpMyAdmin */
const DB_HOST = '127.0.0.1';
const DB_PORT = '3306';
const DB_NAME = 'findreff';
const DB_USER = 'root';
const DB_PASS = '';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function out(int $c, $b): void {
  http_response_code($c);
  echo json_encode($b, FLAGS | JSON_PARTIAL_OUTPUT_ON_ERROR);
  exit;
}

function fail(int $c, string $m): void {
  out($c, ['error' => $m]);
}

function pf_pdo(): ?PDO {
  static $pdo = null;
  static $tried = false;
  if ($pdo instanceof PDO) return $pdo;
  if ($tried) return null;
  $tried = true;
  try {
    $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4';
    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
      PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
      PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
    return $pdo;
  } catch (Throwable $e) {
    return null;
  }
}

function dread(string $f) {
  $p = DATA . "/$f.php";
  if (!is_file($p)) return null;
  $s = (string)file_get_contents($p);
  $i = strpos($s, "\n");
  return json_decode($i === false ? '' : substr($s, $i + 1), true);
}

function sync_db_to_mysql(array $db): void {
  $pdo = pf_pdo();
  if (!$pdo) return;

  try {
    /* 1. Sinkronkan mata kuliah dari $db['content']['mk'] jika ada */
    $mkList = $db['content']['mk'] ?? null;
    if (is_array($mkList)) {
      $stmtMk = $pdo->prepare(
        "INSERT INTO mata_kuliah
            (mk_code, title, prodi_name, description, keywords, opac_query, rack_location, is_active)
         VALUES
            (:code, :title, :prodi, :descr, :kw, :opac, :rack, 1)
         ON DUPLICATE KEY UPDATE
            title = VALUES(title),
            prodi_name = VALUES(prodi_name),
            description = VALUES(description),
            keywords = VALUES(keywords),
            opac_query = VALUES(opac_query),
            rack_location = VALUES(rack_location),
            is_active = 1"
      );
      foreach ($mkList as $mk) {
        if (!is_array($mk)) continue;
        $code  = strtoupper(trim((string)($mk['kode'] ?? $mk['code'] ?? $mk['id'] ?? '')));
        $title = trim((string)($mk['nama'] ?? $mk['title'] ?? ''));
        if ($code === '' || $title === '') continue;
        $prodi = trim((string)($mk['prodi'] ?? ''));
        $descr = trim((string)($mk['deskripsi'] ?? $mk['description'] ?? $mk['ket'] ?? ''));
        $kwRaw = $mk['kata_kunci'] ?? $mk['keywords'] ?? '';
        $kw    = is_array($kwRaw) ? implode(', ', $kwRaw) : trim((string)$kwRaw);
        $opac  = trim((string)($mk['opac'] ?? $mk['opac_query'] ?? $title));
        $rack  = trim((string)($mk['rak'] ?? $mk['rack_location'] ?? ''));
        $stmtMk->execute([
          ':code'  => mb_substr($code, 0, 40),
          ':title' => mb_substr($title, 0, 220),
          ':prodi' => mb_substr($prodi, 0, 160),
          ':descr' => $descr,
          ':kw'    => $kw,
          ':opac'  => mb_substr($opac, 0, 255),
          ':rack'  => mb_substr($rack, 0, 120),
        ]);
      }
    }

    /* 2. Sinkronkan sesi & pesan chat (termasuk balasan admin) */
    $chats = $db['chats'] ?? [];
    if (is_array($chats)) {
      $stmtSess = $pdo->prepare(
        "INSERT INTO chat_sessions
            (id, session_key, requester_name, requester_contact, prodi_name, state, unread_count, is_done)
         VALUES
            (:id, :skey, :rname, :rcontact, :prodi, :state, :unread, :done)
         ON DUPLICATE KEY UPDATE
            requester_name = VALUES(requester_name),
            requester_contact = VALUES(requester_contact),
            prodi_name = VALUES(prodi_name),
            state = VALUES(state),
            unread_count = VALUES(unread_count),
            is_done = VALUES(is_done),
            last_message_at = CURRENT_TIMESTAMP"
      );
      $stmtClearMsg = $pdo->prepare("DELETE FROM chat_messages WHERE session_id = :sid");
      $stmtInsMsg   = $pdo->prepare(
        "INSERT INTO chat_messages (session_id, sender_role, sender_name, message_text)
         VALUES (:sid, :role, :name, :txt)"
      );

      foreach ($chats as $c) {
        if (!is_array($c) || empty($c['id'])) continue;
        $sid  = (string)$c['id'];
        $msgs = is_array($c['messages'] ?? null) ? $c['messages'] : [];
        $talk = array_values(array_filter($msgs, fn($x) => ($x['from'] ?? '') !== 'system'));
        $last = $talk ? $talk[count($talk) - 1] : null;
        $done = !empty($c['done']);
        $state = $done ? 'selesai' : (($last && ($last['from'] ?? '') === 'user') ? 'menunggu' : 'aktif');
        $readNo = (int)($c['read'] ?? 0);
        $unread = count(array_filter($msgs, fn($x) => ($x['from'] ?? '') === 'user' && (int)($x['n'] ?? 0) > $readNo));

        $stmtSess->execute([
          ':id'       => $sid,
          ':skey'     => (string)($c['key'] ?? ''),
          ':rname'    => (string)($c['name'] ?? 'Pemustaka'),
          ':rcontact' => (string)($c['contact'] ?? ''),
          ':prodi'    => (string)($c['prodi'] ?? ''),
          ':state'    => $state,
          ':unread'   => $unread,
          ':done'     => $done ? 1 : 0,
        ]);

        $stmtClearMsg->execute([':sid' => $sid]);
        foreach ($msgs as $m) {
          if (!is_array($m)) continue;
          $txt = trim((string)($m['text'] ?? ''));
          if ($txt === '') continue;
          $role = in_array(($m['from'] ?? ''), ['user', 'admin', 'system'], true) ? $m['from'] : 'user';
          $sname = trim((string)($m['name'] ?? ($role === 'admin' ? 'Pustakawan' : ($c['name'] ?? 'Pemustaka'))));
          $stmtInsMsg->execute([
            ':sid'  => $sid,
            ':role' => $role,
            ':name' => $sname,
            ':txt'  => $txt,
          ]);
        }
      }
    }
  } catch (Throwable $e) {
    /* Biarkan penyimpanan file tetap berjalan jika tabel belum siap */
  }
}

function dwrite(string $f, $v): void {
  if (file_put_contents(DATA . "/$f.php", GUARD . json_encode($v, FLAGS), LOCK_EX) === false) {
    fail(500, 'Folder data tidak dapat ditulis. Periksa izin folder.');
  }
  if ($f === 'db' && is_array($v)) {
    sync_db_to_mysql($v);
  }
}

function clean($v, int $n): string {
  if (!is_string($v) || !mb_check_encoding($v, 'UTF-8')) return '';
  return mb_substr(trim(preg_replace('/[\x00-\x08\x0B-\x1F]/', '', $v)), 0, $n);
}

function rnd(int $n): string {
  return bin2hex(random_bytes($n));
}

function header_val(string $name): string {
  $k = 'HTTP_' . strtoupper(str_replace('-', '_', $name));
  if (!empty($_SERVER[$k])) return (string)$_SERVER[$k];
  if (!empty($_SERVER['REDIRECT_' . $k])) return (string)$_SERVER['REDIRECT_' . $k];
  if (function_exists('getallheaders')) {
    foreach (getallheaders() as $h => $v) {
      if (strcasecmp($h, $name) === 0) return (string)$v;
    }
  }
  return '';
}

/* ---------- logika bersama (port dari assets/core.js) ---------- */
function core(array &$db, array $rq, array $env): array {
  $ok = function ($b, int $c = 200) { return [$c, $b]; };
  $fail = function (int $c, string $e) { return [$c, ['error' => $e]]; };
  $db += ['chats' => [], 'forms' => [], 'ver' => 0, 'closed' => false, 'content' => null];
  $content = function () use (&$db, $env) { return $db['content'] ?? $env['defaults']; };
  $FAK = array_map(function ($f) { return $f['id']; }, $env['defaults']['fak']);
  $body = $rq['body']; $p = $rq['path']; $get = $rq['method'] === 'GET'; $now = $env['now'];
  $hm = function (string $s) { return (int)substr($s, 0, 2) * 60 + (int)substr($s, 3); };
  $inHours = function () use ($content, $now, $hm) {
    $s = $content()['site']; $t = (int)($now / 1000) + 7 * 3600;
    $mins = (int)gmdate('G', $t) * 60 + (int)gmdate('i', $t);
    return in_array((int)gmdate('w', $t), $s['hari'], true) && $mins >= $hm($s['buka']) && $mins < $hm($s['tutup']) && !in_array(gmdate('Y-m-d', $t), $s['libur'], true);
  };
  $status = function () use (&$db, $env, $inHours) {
    $jam = $inHours() || !empty($env['force']);
    return ['app' => 'pathfinder', 'open' => $jam && !$db['closed'], 'inHours' => $jam, 'closedByAdmin' => (bool)$db['closed'], 'adminOnline' => !empty($env['adminOnline']), 'testMode' => !empty($env['force']), 'ver' => $db['ver']];
  };
  $add = function (array &$c, string $from, string $text, ?string $name = null) use ($now) {
    $m = ['n' => count($c['messages']) + 1, 'from' => $from, 'text' => $text];
    if ($name !== null) $m['name'] = $name;
    $m['at'] = $now; $c['messages'][] = $m; $c['updated'] = $now;
  };
  $summary = function (array $c) {
    $talk = array_values(array_filter($c['messages'], function ($x) { return $x['from'] !== 'system'; }));
    $last = $talk ? $talk[count($talk) - 1] : null;
    return ['id' => $c['id'], 'name' => $c['name'], 'prodi' => $c['prodi'], 'offline' => $c['offline'], 'updated' => $c['updated'],
      'last' => $last ? mb_substr($last['text'], 0, 90) : '',
      'state' => $c['done'] ? 'selesai' : ($last && $last['from'] === 'user' ? 'menunggu' : 'aktif'),
      'unread' => count(array_filter($c['messages'], function ($x) use ($c) { return $x['from'] === 'user' && $x['n'] > $c['read']; }))];
  };
  $findChat = function (string $id) use (&$db) { foreach ($db['chats'] as $i => $c) if ($c['id'] === $id) return $i; return -1; };
  $none = new stdClass();

  if ($p === 'status') return $ok($status());
  if ($p === 'content' && $get) return $ok(['ver' => $db['ver'], 'content' => $content()]);

  /* ----- pengguna ----- */
  if ($p === 'chat' && !$get) {
    $name = clean($body['name'] ?? null, 60); $text = clean($body['text'] ?? null, 1000);
    if ($name === '' || $text === '') return $fail(400, 'Nama dan pesan wajib diisi.');
    if (count($db['chats']) >= 2000) return $fail(429, 'Kotak masuk penuh. Hubungi lewat email.');
    $id = rnd(8); $key = rnd(24); $st = $status();
    $c = ['id' => $id, 'key' => $key, 'name' => $name, 'contact' => clean($body['contact'] ?? null, 100), 'prodi' => clean($body['prodi'] ?? null, 100), 'done' => false, 'offline' => !$st['open'], 'updated' => $now, 'read' => 0, 'messages' => []];
    $add($c, 'user', $text, $name);
    if ($c['offline']) $add($c, 'system', 'Layanan live chat sedang tutup. Pesan Anda tersimpan dan akan dibalas pada jam layanan.');
    $db['chats'][] = $c;
    return $ok(['id' => $id, 'key' => $key], 201);
  }
  if (preg_match('#^chat/([a-f0-9]{16})(/msg|/end)?$#', $p, $m)) {
    $i = $findChat($m[1]); $sfx = $m[2] ?? '';
    if ($i < 0 || !hash_equals((string)$db['chats'][$i]['key'], (string)($rq['key'] ?? ''))) return $fail(404, 'Percakapan tidak ditemukan.');
    $c = &$db['chats'][$i];
    if ($sfx === '' && $get) return $ok($status() + ['done' => $c['done'], 'messages' => $c['messages']]);
    if ($get) return $fail(405, 'Metode tidak didukung.');
    if ($c['done']) return $fail(409, 'Percakapan sudah selesai.');
    if ($sfx === '/end') { $c['done'] = true; $add($c, 'system', 'Percakapan diakhiri oleh pengguna.'); return $ok($none); }
    $text = clean($body['text'] ?? null, 1000);
    if ($text === '') return $fail(400, 'Pesan kosong.');
    if (count($c['messages']) >= 500) return $fail(429, 'Percakapan terlalu panjang.');
    $add($c, 'user', $text, $c['name']); return $ok($none, 201);
  }
  if ($p === 'konsultasi' && !$get) {
    $f = ['nama' => clean($body['nama'] ?? null, 60), 'fakultas' => clean($body['fakultas'] ?? null, 80), 'kontak' => clean($body['kontak'] ?? null, 100), 'jenis' => clean($body['jenis'] ?? null, 40), 'isi' => clean($body['isi'] ?? null, 2000)];
    if ($f['nama'] === '' || $f['kontak'] === '' || $f['isi'] === '') return $fail(400, 'Nama, kontak, dan deskripsi wajib diisi.');
    if (count($db['forms']) >= 2000) return $fail(429, 'Kotak masuk penuh. Hubungi lewat email.');
    array_unshift($db['forms'], ['id' => rnd(8)] + $f + ['status' => 'Baru', 'catatan' => '', 'at' => $now]);
    return $ok($none, 201);
  }

  /* ----- pustakawan ----- */
  if (strpos($p, 'admin/') !== 0) return $fail(404, 'Tidak ditemukan.');
  if (empty($rq['admin'])) return $fail(401, 'Silakan masuk kembali.');
  if ($p === 'admin/mode' && !$get) { $db['closed'] = ($body['closed'] ?? null) === true; return $ok($status()); }
  if ($p === 'admin/overview') {
    $list = array_map($summary, $db['chats']);
    return $ok($status() + ['waiting' => count(array_filter($list, function ($c) { return $c['state'] === 'menunggu'; })), 'unread' => array_sum(array_column($list, 'unread')), 'newForms' => count(array_filter($db['forms'], function ($f) { return $f['status'] === 'Baru'; }))]);
  }
  if ($p === 'admin/chats' && $get) {
    $l = $db['chats']; usort($l, function ($a, $b) { return $b['updated'] <=> $a['updated']; });
    return $ok($status() + ['chats' => array_map($summary, $l)]);
  }
  if (preg_match('#^admin/chats/([a-f0-9]{16})(/msg|/end|/delete)?$#', $p, $m)) {
    $i = $findChat($m[1]); $sfx = $m[2] ?? '';
    if ($i < 0) return $fail(404, 'Percakapan tidak ditemukan.');
    $c = &$db['chats'][$i];
    if ($sfx === '' && $get) { $c['read'] = count($c['messages']); $safe = $c; unset($safe['key']); return $ok($safe); }
    if ($get) return $fail(405, 'Metode tidak didukung.');
    if ($sfx === '/delete') { array_splice($db['chats'], $i, 1); return $ok($none); }
    if ($c['done']) return $fail(409, 'Percakapan sudah selesai.');
    if ($sfx === '/end') { $c['done'] = true; $add($c, 'system', 'Percakapan diselesaikan oleh pustakawan.'); }
    else { $text = clean($body['text'] ?? null, 2000); if ($text === '') return $fail(400, 'Pesan kosong.'); $add($c, 'admin', $text, $rq['admin']); }
    return $ok($none);
  }
  if ($p === 'admin/konsultasi' && $get) return $ok(['forms' => $db['forms']]);
  if (preg_match('#^admin/konsultasi/([a-f0-9]{16})(/delete)?$#', $p, $m) && !$get) {
    $fi = -1; foreach ($db['forms'] as $i => $f) if ($f['id'] === $m[1]) $fi = $i;
    if ($fi < 0) return $fail(404, 'Data tidak ditemukan.');
    if (!empty($m[2])) array_splice($db['forms'], $fi, 1);
    else {
      if (in_array($body['status'] ?? null, ['Baru', 'Diproses', 'Selesai'], true)) $db['forms'][$fi]['status'] = $body['status'];
      if (is_string($body['catatan'] ?? null)) $db['forms'][$fi]['catatan'] = clean($body['catatan'], 1000);
    }
    return $ok($none);
  }

  /* ----- kelola konten ----- */
  $check = function (array $f, $v) use ($FAK) {
    $t = $f['t'] ?? '';
    if ($t === 'bool') return $v === true;
    if ($t === 'multi') return array_values(array_filter(is_array($v) ? $v : [], function ($x) use ($FAK) { return is_string($x) && (in_array($x, $FAK, true) || $x === 'LINTAS'); }));
    $s = clean($v, (int)($f['max'] ?? 200));
    if ($s === '') { if (!empty($f['req'])) throw new Exception($f['l'] . ' wajib diisi.'); return ''; }
    if ($t === 'url' && !preg_match('#^https?://[^\s/$.?\#][^\s]*$#i', $s)) throw new Exception($f['l'] . ' harus diawali http:// atau https://');
    if ($t === 'select') { $opts = $f['o'] === 'FAK' ? $FAK : $f['o']; if (!in_array($s, $opts, true)) throw new Exception($f['l'] . ' tidak valid.'); }
    return $s;
  };
  $edit = function () use (&$db, $env) { if (!$db['content']) $db['content'] = $env['defaults']; };
  if (preg_match('#^admin/content/([a-z]+)(?:/([A-Za-z0-9_-]+)/delete)?$#', $p, $m) && !$get) {
    $S = $env['schema'][$m[1]] ?? null;
    if (!$S) return $fail(404, 'Jenis konten tidak dikenal.');
    $list = $content()[$m[1]]; $did = $m[2] ?? '';
    if ($did !== '') {
      if (!empty($S['fixed'])) return $fail(400, 'Data ini tidak dapat dihapus.');
      if (!array_filter($list, function ($x) use ($did) { return $x['id'] === $did; })) return $fail(404, 'Data tidak ditemukan.');
      $edit(); $db['content'][$m[1]] = array_values(array_filter($db['content'][$m[1]], function ($x) use ($did) { return $x['id'] !== $did; })); $db['ver']++;
      return $ok($none);
    }
    $item = is_array($body['item'] ?? null) ? $body['item'] : []; $iid = is_string($item['id'] ?? null) ? $item['id'] : '';
    $old = null; foreach ($list as $x) if ($iid !== '' && $x['id'] === $iid) $old = $x;
    if ($iid !== '' && !$old) return $fail(404, 'Data sudah dihapus. Muat ulang halaman.');
    if (!$old && (!empty($S['fixed']) || count($list) >= 600)) return $fail(400, 'Tidak dapat menambah data.');
    $o = ['id' => $old ? $old['id'] : rnd(6)];
    try { foreach ($S['fields'] as $f) $o[$f['k']] = $check($f, $item[$f['k']] ?? null); } catch (Exception $e) { return $fail(400, $e->getMessage()); }
    if ($m[1] === 'prodi') foreach ($list as $x) if ($x['id'] !== $o['id'] && $x['fak'] === $o['fak'] && mb_strtolower($x['nama']) === mb_strtolower($o['nama'])) return $fail(400, 'Program studi itu sudah ada.');
    $edit(); $idx = -1; foreach ($db['content'][$m[1]] as $k => $x) if ($x['id'] === $o['id']) $idx = $k;
    if ($idx >= 0) $db['content'][$m[1]][$idx] = $o; else $db['content'][$m[1]][] = $o;
    $db['ver']++; return $ok($o);
  }
  if ($p === 'admin/site' && !$get) {
    $v = is_array($body['site'] ?? null) ? $body['site'] : []; $o = [];
    try { foreach ($env['siteFields'] as $f) $o[$f['k']] = $check($f, $v[$f['k']] ?? null); } catch (Exception $e) { return $fail(400, $e->getMessage()); }
    $re = '/^([01]\d|2[0-3]):[0-5]\d$/';
    if (!preg_match($re, $o['buka']) || !preg_match($re, $o['tutup']) || $o['buka'] >= $o['tutup']) return $fail(400, 'Jam buka dan tutup tidak valid.');
    $h = []; foreach (is_array($v['hari'] ?? null) ? $v['hari'] : [] as $d) if (is_int($d) && $d >= 0 && $d <= 6) $h[$d] = $d;
    sort($h); $o['hari'] = array_values($h);
    $lb = $v['libur'] ?? ''; $lb = is_array($lb) ? implode(',', array_map('strval', $lb)) : (string)$lb;
    $o['libur'] = array_values(array_filter(preg_split('/[\s,]+/', $lb), function ($x) { return $x !== ''; }));
    foreach ($o['libur'] as $d) if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $d)) return $fail(400, 'Tanggal libur harus berformat YYYY-MM-DD.');
    if (count($o['libur']) > 100) return $fail(400, 'Tanggal libur harus berformat YYYY-MM-DD.');
    $edit(); $db['content']['site'] = $o; $db['ver']++; return $ok($o);
  }
  if ($p === 'admin/reset' && !$get) { $db['content'] = null; $db['ver']++; return $ok($none); }
  return $fail(404, 'Tidak ditemukan.');
}

/* ---------- permintaan ---------- */
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method !== 'GET' && $method !== 'POST') fail(405, 'Metode tidak didukung.');
$p = trim((string)($_GET['p'] ?? ''), '/');
$get = $method === 'GET';
$body = [];
if (!$get) {
  $raw = (string)file_get_contents('php://input');
  if (strlen($raw) > 65536) fail(413, 'Permintaan terlalu besar.');
  if ($raw !== '') { $b = json_decode($raw, true); if (!is_array($b)) fail(400, 'Format data salah.'); $body = $b; }
}
if (!is_dir(DATA)) @mkdir(DATA, 0755, true);
$lock = fopen(DATA . '/.lock', 'c');
if (!$lock) fail(500, 'Folder data tidak dapat ditulis. Periksa izin folder.');
flock($lock, LOCK_EX);
$now = (int)round(microtime(true) * 1000);
$ip = $_SERVER['REMOTE_ADDR'] ?? '?';

function limited(string $bucket, int $max, int $ms, string $ip, int $now): bool {
  $r = dread('rate') ?: []; $k = $bucket . md5($ip);
  foreach ($r as $kk => $h) if ($now - $h['t'] > 600000) unset($r[$kk]);
  if (empty($r[$k]) || $now - $r[$k]['t'] > $ms) $r[$k] = ['t' => $now, 'n' => 1]; else $r[$k]['n']++;
  dwrite('rate', $r); return $r[$k]['n'] > $max;
}
if (!$get && limited('w', 90, 60000, $ip, $now)) fail(429, 'Terlalu banyak permintaan. Coba lagi sebentar.');

if ($p === 'admin/login' && !$get) {
  if (limited('l', 8, 300000, $ip, $now)) fail(429, 'Terlalu banyak percobaan masuk. Coba lagi 5 menit lagi.');
  $adm = dread('admin');
  if (!$adm) fail(503, 'Kata sandi pustakawan belum diatur. Buka setup.php dari komputer server.');
  $name = clean($body['name'] ?? null, 40);
  if ($name === '' || !is_string($body['password'] ?? null) || !password_verify($body['password'], $adm['hash'])) fail(401, 'Nama atau kata sandi salah.');
  $ss = dread('sessions') ?: []; foreach ($ss as $t => $s) if ($s['exp'] < time()) unset($ss[$t]);
  $tok = rnd(32); $ss[$tok] = ['name' => $name, 'exp' => time() + 8 * 3600]; dwrite('sessions', $ss);
  out(200, ['name' => $name, 'token' => $tok]);
}
$admin = null; $tok = null;
if (preg_match('/^Bearer ([a-f0-9]{64})$/', header_val('Authorization'), $mm)) {
  $tok = $mm[1]; $ss = dread('sessions') ?: [];
  if (isset($ss[$tok]) && $ss[$tok]['exp'] > time()) $admin = $ss[$tok]['name'];
}
if ($p === 'admin/logout' && !$get) { if ($tok) { $ss = dread('sessions') ?: []; unset($ss[$tok]); dwrite('sessions', $ss); } out(200, new stdClass()); }

$db = dread('db') ?: [];
$before = json_encode($db, FLAGS);
if ($admin) $db['lastAdmin'] = $now;
$defaultsRaw = @file_get_contents(__DIR__ . '/defaults.json');
$D = $defaultsRaw ? json_decode($defaultsRaw, true) : null;
if (!is_array($D) || !isset($D['DEFAULT'], $D['pfSchema'], $D['pfSite'])) {
  fail(500, 'Berkas defaults.json tidak ditemukan atau format JSON tidak valid.');
}
$env = ['defaults' => $D['DEFAULT'], 'schema' => $D['pfSchema'], 'siteFields' => $D['pfSite'], 'now' => $now, 'force' => TEST_MODE,
        'adminOnline' => $now - (int)($db['lastAdmin'] ?? 0) < 15000];
[$code, $res] = core($db, ['method' => $method, 'path' => $p, 'body' => $body, 'key' => header_val('X-Key'), 'admin' => $admin], $env);
if (json_encode($db, FLAGS) !== $before) dwrite('db', $db);
out($code, $res);