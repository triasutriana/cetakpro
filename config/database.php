<?php
// config/database.php
$host = 'localhost'; // Hostinger biasanya menggunakan localhost
$db   = 'cetakpro';
$user = 'root'; // Username MySQL Laragon
$pass = ''; // Password kosong untuk Laragon default
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    // Tangani jika database belum ada (hanya untuk proses setup awal)
    if ($e->getCode() == 1049) {
        $pdo = new PDO("mysql:host=$host;charset=$charset", $user, $pass, $options);
    } else {
         throw new \PDOException($e->getMessage(), (int)$e->getCode());
    }
}
?>
