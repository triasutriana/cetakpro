<?php
require_once __DIR__ . '/../auth/check_auth.php';
/**
 * GUDANG API TERSENTRALISASI
 * 
 * Tempat penyimpanan semua API Key agar aman dan rapih.
 * Cara panggil dari script lain:
 * $api_config = require '/path/to/api/api_keys.php';
 * $geminiKey = $api_config['gemini']['api_key'];
 */

return [
    
    // Konfigurasi Google Gemini (Generative Language)
    'gemini' => [
        'api_key' => 'YOUR_GEMINI_API_KEY_HERE',
        'api_url' => 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent'
    ],

    // Konfigurasi Photoroom (Contoh untuk masa depan)
    'photoroom' => [
        'api_key' => 'YOUR_PHOTOROOM_API_KEY_HERE',
        'api_url' => 'https://image-api.photoroom.com/v2/edit'
    ],

    // Tambahkan API lain di sini...

];
