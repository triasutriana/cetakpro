<?php
// database/setup.php
require_once __DIR__ . '/../config/database.php';

try {
    // Buat database jika belum ada
    $pdo->exec("CREATE DATABASE IF NOT EXISTS oneclick_db");
    $pdo->exec("USE oneclick_db");

    // Buat tabel users
    $sql = "CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'user') DEFAULT 'user',
        status ENUM('active', 'suspended') DEFAULT 'active',
        plan ENUM('basic', 'premium') DEFAULT 'basic',
        expired_at DATE NULL DEFAULT NULL,
        notes TEXT NULL DEFAULT NULL,
        last_login TIMESTAMP NULL DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )";
    $pdo->exec($sql);

    // ALTER TABLE untuk menambahkan kolom jika tabel sudah ada dari setup sebelumnya
    $alterQueries = [
        "ALTER TABLE users ADD COLUMN status ENUM('active', 'suspended') DEFAULT 'active'",
        "ALTER TABLE users ADD COLUMN plan ENUM('basic', 'premium') DEFAULT 'basic'",
        "ALTER TABLE users ADD COLUMN custom_tools TEXT NULL DEFAULT NULL",
        "ALTER TABLE users ADD COLUMN expired_at DATE NULL DEFAULT NULL",
        "ALTER TABLE users ADD COLUMN notes TEXT NULL DEFAULT NULL",
        "ALTER TABLE users ADD COLUMN last_login TIMESTAMP NULL DEFAULT NULL"
    ];

    foreach ($alterQueries as $query) {
        try {
            $pdo->exec($query);
        } catch(PDOException $e) {
            // Abaikan error jika kolom sudah ada
        }
    }

    echo "Tabel 'users' berhasil di-update dengan fitur SaaS lanjutan.<br>";

    // Cek apakah admin sudah ada
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM users WHERE email = 'admin@1click.com'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $passwordHash = password_hash('admin123', PASSWORD_DEFAULT);
        $insert = $pdo->prepare("INSERT INTO users (email, password, role) VALUES (?, ?, ?)");
        $insert->execute(['admin@1click.com', $passwordHash, 'admin']);
        echo "Akun Admin default berhasil dibuat (Email: admin@1click.com | Password: admin123).<br>";
    } else {
        echo "Akun Admin sudah ada.<br>";
    }

    // Cek tabel validasi sesi untuk mencegah 1 akun dipakai rame-rame (optional)
    
    echo "<br><b>Setup Selesai!</b> Silakan buka <a href='../index'>Halaman Login</a>.";
} catch (PDOException $e) {
    die("Error Setup Database: " . $e->getMessage());
}
?>
