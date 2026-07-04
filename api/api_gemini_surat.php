<?php
require_once __DIR__ . '/../auth/check_auth.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['perihal']) || !isset($input['catatan'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Input perihal dan catatan diperlukan.']);
    exit;
}

$perihal = $input['perihal'];
$catatan = $input['catatan'];

require_once __DIR__ . '/../config/database.php';

// Mengambil kunci API dari Gudang API (Database)
$stmt = $pdo->prepare("SELECT id, api_key FROM api_keys WHERE service_name = 'gemini' AND status = 'active' ORDER BY usage_count ASC LIMIT 1");
$stmt->execute();
$keyData = $stmt->fetch();

if (!$keyData) {
    // Fallback ke config default jika di DB kosong
    $api_config = require 'api_keys.php';
    $apiKey = $api_config['gemini']['api_key'];
} else {
    $apiKey = $keyData['api_key'];
    // Update usage count
    $pdo->prepare("UPDATE api_keys SET usage_count = usage_count + 1 WHERE id = ?")->execute([$keyData['id']]);
}

$apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

$systemPrompt = "Anda adalah Asisten Tata Usaha Ahli yang bertugas menyusun Redaksi Isi Surat Resmi Instansi/Perusahaan.
Tugas Anda adalah mengambil 'Perihal Surat' dan 'Catatan Mentah' yang diberikan pengguna, lalu merangkainya menjadi paragraf isi surat dinas yang sangat formal, baku, dan sesuai EYD.

Struktur yang WAJIB Anda gunakan (Berikan format HTML langsung tanpa tag pembuka ```html):
<p>Dengan hormat,</p>
<p>[Paragraf pembuka dan maksud/tujuan surat berdasarkan perihal dan catatan pengguna]</p>

Jika di dalam catatan terdapat informasi waktu dan tempat pelaksanaan, WAJIB susun menggunakan format tabel HTML rapi seperti ini (jangan pakai bullet/list):
<table style=\"margin-left: 0px; margin-bottom: 15px; border-collapse: collapse;\">
  <tr>
    <td style=\"width: 120px; padding: 2px 0;\">Hari/Tanggal</td>
    <td style=\"width: 15px; padding: 2px 0;\">:</td>
    <td style=\"padding: 2px 0;\">[Hari, Tanggal Bulan Tahun]</td>
  </tr>
  <tr>
    <td style=\"padding: 2px 0;\">Pukul</td>
    <td style=\"padding: 2px 0;\">:</td>
    <td style=\"padding: 2px 0;\">[Waktu] WIB s.d selesai</td>
  </tr>
  <tr>
    <td style=\"padding: 2px 0;\">Tempat</td>
    <td style=\"padding: 2px 0;\">:</td>
    <td style=\"padding: 2px 0;\"><em>[Nama Tempat]</em></td>
  </tr>
</table>
<p>[Paragraf penutup, contoh: Demikian surat undangan ini disampaikan, atas perhatian Bapak/Ibu kami ucapkan terima kasih.]</p>
ATURAN:
1. Hanya gunakan bahasa Indonesia yang sangat formal dan baku.
2. JANGAN tambahkan Kop Surat, Tanggal Surat, Nomor Surat, Tembusan, atau Tanda Tangan (karena sudah dibuat otomatis oleh sistem PDF kami). 
3. HANYA cetak mulai dari kata 'Dengan hormat,' sampai paragraf penutup.
4. Jika catatan tidak mengandung detail waktu/tempat, abaikan pembuatan tabel rincian dan buat menjadi paragraf pemberitahuan formal biasa.
5. Kembalikan langsung raw HTML saja, JANGAN pakai markdown ```html.";

$prompt = "Perihal Surat: $perihal\n\nCatatan Mentah Pengguna:\n$catatan";

$data = [
    'contents' => [
        [
            'parts' => [
                ['text' => $systemPrompt . "\n\n---\n\n" . $prompt]
            ]
        ]
    ]
];

$maxRetries = 3;
$retryCount = 0;
$httpCode = 0;

while ($retryCount < $maxRetries) {
    $ch = curl_init($apiUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'x-goog-api-key: ' . $apiKey
    ]);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);
    
    if ($httpCode === 503) {
        $retryCount++;
        sleep(2); // Tunggu 2 detik sebelum mencoba lagi
    } else {
        break; // Jika bukan 503 (berhasil atau error lain), keluar dari loop
    }
}

if ($httpCode === 200) {
    $cleanResponse = trim($response);
    $jsonStart = strpos($cleanResponse, '{');
    if ($jsonStart !== false) {
        $cleanResponse = substr($cleanResponse, $jsonStart);
    }
    
    $result = json_decode($cleanResponse, true);
    if (isset($result['candidates'][0]['content']['parts'][0]['text'])) {
        $generatedHtml = $result['candidates'][0]['content']['parts'][0]['text'];
        
        // Bersihkan jika AI masih ngeyel pakai markdown
        $generatedHtml = preg_replace('/```html\s*/', '', $generatedHtml);
        $generatedHtml = preg_replace('/```/', '', $generatedHtml);
        
        echo json_encode(['success' => true, 'data' => trim($generatedHtml)]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Format balasan AI tidak sesuai.', 'raw' => $response]);
    }
} else {
    http_response_code(500);
    $errorDetails = json_decode($response, true);
    $msg = isset($errorDetails['error']['message']) ? $errorDetails['error']['message'] : 'Gagal menghubungi Google AI.';
    if ($response === false) {
        $msg = "cURL Error: " . $error;
    }
    echo json_encode(['error' => 'API Error: ' . $msg, 'http_code' => $httpCode]);
}
?>
