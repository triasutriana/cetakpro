<?php
// auth/login_process.php
session_start();
require_once __DIR__ . '/../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if (empty($email) || empty($password)) {
        $_SESSION['error'] = 'Harap isi email dan password.';
        header('Location: ../index.php');
        exit;
    }

    $stmt = $pdo->prepare("SELECT id, password, role, status, plan, expired_at FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password'])) {
        
        // Cek Status Blokir
        if ($user['status'] === 'suspended') {
            $_SESSION['error'] = 'Akun Anda sedang ditangguhkan/diblokir. Hubungi admin.';
            header('Location: ../index.php');
            exit;
        }

        // Cek Masa Aktif (jika ada expired_at)
        if (!empty($user['expired_at'])) {
            $today = new DateTime();
            $expiry = new DateTime($user['expired_at']);
            if ($today > $expiry) {
                $_SESSION['error'] = 'Masa langganan Anda telah habis (Kedaluwarsa: '.date('d M Y', strtotime($user['expired_at'])).').';
                header('Location: ../index.php');
                exit;
            }
        }

        // Update Last Login
        $updateStmt = $pdo->prepare("UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?");
        $updateStmt->execute([$user['id']]);

        // Login sukses
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['role'] = $user['role'];
        $_SESSION['plan'] = $user['plan'] ?? 'basic'; // Default fallback
        $_SESSION['email'] = $email;

        if ($user['role'] === 'admin') {
            header('Location: ../admin/index.php');
        } else {
            header('Location: ../home.php');
        }
        exit;
    } else {
        $_SESSION['error'] = 'Email atau Password salah.';
        header('Location: ../index.php');
        exit;
    }
} else {
    header('Location: ../index.php');
    exit;
}
?>
