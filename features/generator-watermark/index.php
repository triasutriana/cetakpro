<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pembuat Watermark Karya (Gambar & Video)</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <!-- Tambahkan JSZip untuk fitur kemas ZIP Batch Image -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
    
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="bg-gray-100 font-sans text-gray-800 antialiased min-h-screen flex flex-col relative md:h-screen md:overflow-hidden">

    <!-- Processing Overlay for Video -->
    <div id="processing-overlay" class="fixed inset-0 bg-black/90 z-50 hidden flex-col items-center justify-center text-slate-900 backdrop-blur-sm">
        <i class="fas fa-spinner fa-spin text-6xl mb-6 text-blue-500"></i>
        <h2 class="text-3xl font-bold mb-3">Memproses Video...</h2>
        <p class="text-gray-300 mb-6 text-center max-w-md">Harap jangan tutup halaman ini. Perekaman berjalan secara real-time sesuai dengan durasi asli video Anda.</p>
        <div class="w-80 bg-gray-800 h-3 rounded-full overflow-hidden border border-gray-700 shadow-inner">
            <div id="progress-bar" class="bg-blue-500 h-full w-0 transition-all duration-300"></div>
        </div>
        <p id="progress-text" class="text-sm text-gray-400 mt-2">0%</p>
    </div>

    <!-- Header -->
    <header class="bg-white shadow-sm z-10 px-6 py-4 flex justify-between items-center shrink-0">
        <div class="flex items-center gap-3">
            <div class="bg-blue-600 text-white p-2 rounded-lg">
                <i class="fas fa-stamp text-xl"></i>
            </div>
            <h1 class="text-xl font-bold text-gray-800">Watermark<span class="text-blue-600">Pro</span></h1>
        </div>
        <button id="btn-download" class="hidden sm:flex bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium transition-colors items-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
            <i class="fas fa-download"></i> Unduh Hasil
        </button>
    </header>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col md:flex-row md:overflow-hidden">
        
        <!-- Sidebar Controls -->
        <aside class="w-full md:w-80 lg:w-96 bg-white border-b md:border-b-0 md:border-r border-gray-200 p-4 md:p-6 flex flex-col gap-6 md:overflow-y-auto shrink-0 z-0">
            
            <!-- Upload Section -->
            <div class="space-y-2">
                <label class="block text-sm font-semibold text-gray-700">Gambar / Video Asli</label>
                <div class="relative border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer" id="upload-container">
                    <input type="file" id="image-upload" accept="image/*,video/mp4,video/webm,video/ogg" multiple class="absolute inset-0 w-full h-full opacity-0 cursor-pointer">
                    <div class="flex justify-center gap-2 mb-2 text-gray-400 text-3xl">
                        <i class="fas fa-images"></i>
                        <i class="fas fa-video"></i>
                    </div>
                    <p class="text-sm text-gray-600" id="upload-text">Klik atau seret gambar (bisa banyak) / video ke sini</p>
                </div>
            </div>

            <div class="h-px bg-gray-200 w-full"></div>

            <!-- Watermark Settings -->
            <div class="space-y-5" id="settings-panel" style="opacity: 0.5; pointer-events: none;">
                
                <!-- Mode Toggle -->
                <div class="flex bg-gray-200 p-1 rounded-lg">
                    <button id="btn-mode-text" class="flex-1 py-1.5 px-3 text-sm font-semibold rounded-md bg-white shadow-sm text-gray-800 transition-all">Teks</button>
                    <button id="btn-mode-logo" class="flex-1 py-1.5 px-3 text-sm font-semibold rounded-md text-gray-500 hover:text-gray-700 transition-all">Logo</button>
                </div>

                <!-- Logo Upload (Hidden by default) -->
                <div id="logo-settings" class="hidden space-y-2">
                    <label class="block text-sm font-semibold text-gray-700">Unggah Logo Watermark</label>
                    <input type="file" id="logo-upload" accept="image/png, image/jpeg, image/webp" class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer border border-gray-300 rounded-lg p-1">
                    <div id="logo-preview-container" class="hidden mt-2 border border-gray-200 rounded p-2 text-center bg-gray-50">
                        <img id="logo-preview-img" class="max-h-16 mx-auto object-contain">
                    </div>
                </div>

                <!-- Text Specific Settings -->
                <div id="text-settings" class="space-y-5">
                    <!-- Text Input -->
                    <div class="space-y-2">
                        <label class="block text-sm font-semibold text-gray-700">Teks Watermark</label>
                        <input type="text" id="wm-text" value="Â© Hak Cipta Saya" class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all">
                    </div>

                    <!-- Font Selection -->
                    <div class="space-y-2">
                        <label class="block text-sm font-semibold text-gray-700">Jenis Font</label>
                        <select id="wm-font" class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none">
                            <option value="Arial">Arial</option>
                            <option value="Times New Roman">Times New Roman</option>
                            <option value="Courier New">Courier New</option>
                            <option value="Impact">Impact</option>
                            <option value="Verdana">Verdana</option>
                        </select>
                    </div>
                </div>

                <!-- Position Selection -->
                <div class="space-y-2">
                    <label class="block text-sm font-semibold text-gray-700">Posisi</label>
                    <div class="grid grid-cols-2 gap-2">
                        <select id="wm-position" class="col-span-2 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none">
                            <option value="center">Tengah (Center)</option>
                            <option value="bottom-right">Kanan Bawah</option>
                            <option value="bottom-left">Kiri Bawah</option>
                            <option value="top-right">Kanan Atas</option>
                            <option value="top-left">Kiri Atas</option>
                            <option value="tiled">Berulang (Pola Penuh)</option>
                        </select>
                    </div>
                </div>

                <!-- Sliders Grid -->
                <div class="space-y-4">
                    <!-- Size -->
                    <div class="space-y-1">
                        <div class="flex justify-between">
                            <label class="text-sm font-semibold text-gray-700">Ukuran</label>
                            <span id="val-size" class="text-xs text-gray-500">40</span>
                        </div>
                        <input type="range" id="wm-size" min="10" max="300" value="40" class="w-full">
                    </div>

                    <!-- Opacity -->
                    <div class="space-y-1">
                        <div class="flex justify-between">
                            <label class="text-sm font-semibold text-gray-700">Transparansi</label>
                            <span id="val-opacity" class="text-xs text-gray-500">50%</span>
                        </div>
                        <input type="range" id="wm-opacity" min="0.05" max="1" step="0.05" value="0.5" class="w-full">
                    </div>
                    
                    <!-- Rotation -->
                    <div class="space-y-1" id="rotation-container">
                        <div class="flex justify-between">
                            <label class="text-sm font-semibold text-gray-700">Kemiringan (Rotasi)</label>
                            <span id="val-rotation" class="text-xs text-gray-500">-30Â°</span>
                        </div>
                        <input type="range" id="wm-rotation" min="-90" max="90" value="-30" class="w-full">
                    </div>
                </div>

                <!-- Color -->
                <div id="color-settings" class="space-y-2">
                    <label class="block text-sm font-semibold text-gray-700">Warna Teks</label>
                    <div class="flex items-center gap-3">
                        <input type="color" id="wm-color" value="#ffffff" class="h-10 w-full rounded cursor-pointer border border-gray-300 p-1">
                        
                        <label class="flex items-center gap-2 text-sm text-gray-700 cursor-pointer shrink-0">
                            <input type="checkbox" id="wm-shadow" checked class="rounded text-blue-600 focus:ring-blue-500 w-4 h-4">
                            Efek Bayangan
                        </label>
                    </div>
                </div>

            </div>
            
            <!-- Mobile Download Button -->
            <button id="btn-download-mobile" class="mt-auto sm:hidden w-full bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed" disabled>
                <i class="fas fa-download"></i> Unduh Hasil
            </button>
        </aside>

        <!-- Preview Area -->
        <section class="flex-1 bg-gray-100 md:bg-gray-200 relative flex items-center justify-center p-4 md:p-8 min-h-[400px] md:min-h-0 md:overflow-auto">
            
            <!-- Empty State -->
            <div id="empty-state" class="text-center text-gray-400 absolute">
                <i class="fas fa-photo-video text-6xl mb-4 opacity-50"></i>
                <p class="text-lg">Silakan unggah gambar atau video terlebih dahulu</p>
            </div>

            <!-- Canvas Container -->
            <div id="canvas-container" class="relative hidden w-full max-w-full shadow-2xl rounded-sm overflow-hidden bg-white flex-col">
                <canvas id="preview-canvas" class="block w-full h-auto" style="max-height: calc(100vh - 170px); object-fit: contain;"></canvas>
                
                <!-- Batch Navigation (Hidden by default) -->
                <div id="batch-controls" class="hidden w-full bg-gray-800 text-slate-900 p-3 flex justify-between items-center shrink-0">
                    <button id="btn-prev" class="px-4 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"><i class="fas fa-chevron-left"></i></button>
                    <span id="batch-info" class="text-sm font-medium tracking-wide">Gambar 1 dari X</span>
                    <button id="btn-next" class="px-4 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"><i class="fas fa-chevron-right"></i></button>
                </div>
            </div>

        </section>

    </main>

    
    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>

