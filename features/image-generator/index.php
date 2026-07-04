<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Image Generator</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="bg-gray-50 text-gray-900 font-sans min-h-screen flex flex-col">

    <div class="container mx-auto p-4 sm:p-6 md:p-8 max-w-6xl flex-grow">
        <header class="text-center mb-10">
            <h1 class="text-3xl sm:text-4xl font-extrabold text-blue-600 mb-2">AI Image Generator</h1>
            <p class="text-gray-600 text-sm sm:text-base">Hasilkan gambar menakjubkan secara instan menggunakan kecerdasan buatan.</p>
        </header>

        <main class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <!-- Bagian Kiri: Form Panel -->
            <div class="bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-gray-100">
                <div class="space-y-6">
                    <div>
                        <div class="flex justify-between items-start mb-2">
                            <div>
                                <label for="prompt-input" class="block text-sm font-semibold text-gray-700">Apa yang ingin Anda gambar?</label>
                                <span class="block text-xs text-blue-600 font-normal mt-0.5">(Harap gunakan Bahasa Inggris)</span>
                            </div>
                            <button type="button" id="translate-btn" class="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-md mt-1">
                                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"></path></svg>
                                Translate ke Inggris
                            </button>
                        </div>
                        <textarea id="prompt-input" rows="4" class="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow resize-none" placeholder="Contoh: A cute cat wearing sunglasses on a white sandy beach..."></textarea>
                    </div>
                    
                    <div>
                        <label for="ratio-select" class="block text-sm font-semibold text-gray-700 mb-2">Pilih Rasio Aspek (Ukuran)</label>
                        <select id="ratio-select" class="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow cursor-pointer">
                            <option value="SQUARE_HD">Persegi / Square (HD)</option>
                            <option value="LANDSCAPE_16_9">Lanskap / Landscape (16:9)</option>
                            <option value="PORTRAIT_16_9">Potret / Portrait (16:9)</option>
                            <option value="LANDSCAPE_4_3">Lanskap Klasik (4:3)</option>
                            <option value="PORTRAIT_4_3">Potret Klasik (4:3)</option>
                        </select>
                    </div>

                    <button id="generate-btn" class="w-full bg-blue-600 text-white font-bold py-3.5 px-4 rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 transition-all transform hover:-translate-y-0.5 mt-2 flex justify-center items-center gap-2 shadow-lg shadow-blue-500/30">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                        <span>Buat Gambar</span>
                    </button>
                </div>
            </div>

            <!-- Bagian Kanan: Display Area -->
            <div class="bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-gray-100 flex flex-col justify-center items-center min-h-[350px] relative">
                <div id="loader" class="loader mx-auto hidden mb-4"></div>
                <p id="loading-text" class="text-blue-600 font-medium hidden mb-4 animate-pulse text-center">AI sedang melukis gambar Anda...</p>
                
                <div id="message-box" class="text-gray-500 p-3 rounded-lg text-center hidden"></div>
                
                <div id="placeholder-text" class="text-gray-400 text-center">
                    <svg class="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    <p>Hasil gambar akan muncul di sini</p>
                </div>

                <div id="image-display" class="hidden flex flex-col items-center justify-center gap-4 w-full h-full">
                    <img id="generated-img" src="" alt="Hasil Generate" class="max-w-full max-h-[400px] rounded-xl shadow-md border border-gray-200 object-contain">
                    <a id="download-btn" href="#" download="ai_image.png" class="w-full inline-flex justify-center items-center gap-2 bg-green-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-green-700 transition shadow-lg shadow-green-500/30">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                        <span>Unduh Gambar (.PNG)</span>
                    </a>
                </div>
            </div>
        </main>
        
        <footer class="text-center mt-12 mb-4 text-sm text-gray-500">
            <p>&copy; 1ClickEcosystem - Powered by Photoroom API</p>
        </footer>
    </div>
    
    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>

