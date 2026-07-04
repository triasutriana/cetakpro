<?php
session_start();
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
    exit;
}

$user_id = $_SESSION['user_id'];

try {
    // Ambil semua notifikasi dan cek apakah user sudah membaca
    $stmt = $pdo->prepare("
        SELECT n.*, 
               IF(unr.id IS NOT NULL, 1, 0) as is_read
        FROM notifications n
        LEFT JOIN user_notification_reads unr ON n.id = unr.notification_id AND unr.user_id = ?
        ORDER BY n.created_at DESC
        LIMIT 20
    ");
    $stmt->execute([$user_id]);
    $notifications = $stmt->fetchAll();

    // Hitung yang belum dibaca
    $stmtUnread = $pdo->prepare("
        SELECT COUNT(*) as unread_count
        FROM notifications n
        LEFT JOIN user_notification_reads unr ON n.id = unr.notification_id AND unr.user_id = ?
        WHERE unr.id IS NULL
    ");
    $stmtUnread->execute([$user_id]);
    $unread_count = $stmtUnread->fetchColumn();

    echo json_encode([
        'status' => 'success',
        'unread_count' => $unread_count,
        'notifications' => $notifications
    ]);

} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>
