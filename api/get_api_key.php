<?php
define('IS_API', true);
require_once __DIR__ . '/../auth/check_auth.php';
// api/get_api_key.php
header('Content-Type: application/json');

require_once '../config/database.php';

// Check auth
if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $service = $_GET['service'] ?? '';
    if (empty($service)) {
        echo json_encode(['success' => false, 'message' => 'Service is required']);
        exit;
    }

    try {
        // Select one random active key or the one with least usage
        $stmt = $pdo->prepare("SELECT id, api_key FROM api_keys WHERE service_name = ? AND status = 'active' ORDER BY usage_count ASC LIMIT 1");
        $stmt->execute([$service]);
        $key = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($key) {
            // Update usage
            $update = $pdo->prepare("UPDATE api_keys SET usage_count = usage_count + 1 WHERE id = ?");
            $update->execute([$key['id']]);

            echo json_encode(['success' => true, 'key' => $key['api_key']]);
        } else {
            echo json_encode(['success' => false, 'message' => "Tidak ada API Key aktif untuk layanan {$service}. Hubungi admin."]);
        }
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Database error']);
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $action = $data['action'] ?? '';
    $service = $data['service'] ?? '';
    $exhausted_key = $data['key'] ?? '';

    if ($action === 'exhaust' && !empty($service) && !empty($exhausted_key)) {
        try {
            $stmt = $pdo->prepare("UPDATE api_keys SET status = 'exhausted' WHERE service_name = ? AND api_key = ?");
            $stmt->execute([$service, $exhausted_key]);
            
            // fetch new key
            $stmt = $pdo->prepare("SELECT id, api_key FROM api_keys WHERE service_name = ? AND status = 'active' ORDER BY usage_count ASC LIMIT 1");
            $stmt->execute([$service]);
            $newKey = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($newKey) {
                // Update usage
                $update = $pdo->prepare("UPDATE api_keys SET usage_count = usage_count + 1 WHERE id = ?");
                $update->execute([$newKey['id']]);
                
                echo json_encode(['success' => true, 'key' => $newKey['api_key'], 'message' => 'Key exhausted, returned new key.']);
            } else {
                echo json_encode(['success' => false, 'message' => "Semua API Key untuk {$service} telah habis."]);
            }
        } catch (PDOException $e) {
            echo json_encode(['success' => false, 'message' => 'Database error']);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'Invalid action or parameters']);
    }
}
?>
