<?php
session_start();
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
    exit;
}

$user_id = $_SESSION['user_id'];
$data = json_decode(file_get_contents('php://input'), true);
$notification_id = $data['notification_id'] ?? null;

if (!$notification_id) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid ID']);
    exit;
}

try {
    if ($notification_id === 'all') {
        // Tandai semua sebagai dibaca
        $stmt = $pdo->prepare("
            INSERT IGNORE INTO user_notification_reads (user_id, notification_id)
            SELECT ?, id FROM notifications
        ");
        $stmt->execute([$user_id]);
    } else {
        $stmt = $pdo->prepare("INSERT IGNORE INTO user_notification_reads (user_id, notification_id) VALUES (?, ?)");
        $stmt->execute([$user_id, $notification_id]);
    }

    echo json_encode(['status' => 'success']);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>
