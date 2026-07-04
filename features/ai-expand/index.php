<?php
require_once '../../auth/check_auth.php';
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Expand Gambar</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                    },
                    colors: {
                        brand: {
                            50: '#fdf4ff',
                            100: '#fae8ff',
                            500: '#d946ef',
                            600: '#c026d3',
                            900: '#701a75',
                        }
                    }
                }
            }
        }
    </script>
    <style>
        .pattern-checkerboard {
            background-color: #f8fafc;
            background-image: linear-gradient(45deg, #e2e8f0 25%, transparent 25%, transparent 75%, #e2e8f0 75%, #e2e8f0),
            linear-gradient(45deg, #e2e8f0 25%, transparent 25%, transparent 75%, #e2e8f0 75%, #e2e8f0);
            background-size: 20px 20px;
            background-position: 0 0, 10px 10px;
        }
        .dragover {
            border-color: #d946ef !important;
            background-color: rgba(217, 70, 239, 0.05) !important;
        }
        .loading-shimmer {
            animation: shimmer 2s infinite linear;
            background: linear-gradient(to right, #f1f5f9 4%, #e2e8f0 25%, #f1f5f9 36%);
            background-size: 1000px 100%;
        }
        @keyframes shimmer {
            0% { background-position: -1000px 0; }
            100% { background-position: 1000px 0; }
        }
    </style>
</head>
<body class="bg-slate-50 text-slate-800 min-h-screen flex flex-col">

    <!-- Navbar -->
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600">
                <i class="fa-solid fa-arrows-up-down-left-right text-lg"></i>
            </div>
            <div>
                <h1 class="font-bold text-slate-900 leading-tight">AI Expand Gambar</h1>
                <p class="text-xs text-slate-500">Powered by Photoroom Outpainting API</p>
            </div>
        </div>
        <a href="../../dashboard" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm">
            <i class="fa-solid fa-house"></i>
            <span class="hidden sm:inline">Kembali ke Dashboard</span>
        </a>
    </nav>

    <!-- Main Content -->
    <main class="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
            
            <!-- Left Column: Input -->
            <div class="flex flex-col gap-6">
                
                <!-- 1. Upload Box -->
                <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col">
                    <div class="flex items-center gap-3 mb-4">
                        <div class="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold">1</div>
                        <h2 class="font-bold text-slate-800 text-lg">Unggah Foto Utama</h2>
                    </div>
                    
                    <div id="drop-zone" class="border-2 border-dashed border-slate-300 rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer hover:border-brand-400 hover:bg-brand-50/30 flex-grow min-h-[300px]">
                        
                        <!-- Initial State -->
                        <div id="upload-ui" class="flex flex-col items-center pointer-events-none">
                            <div class="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center text-2xl mb-4 shadow-inner">
                                <i class="fa-solid fa-cloud-arrow-up"></i>
                            </div>
                            <p class="font-bold text-slate-700 mb-1">Tarik & Lepas foto ke sini</p>
                            <p class="text-sm text-slate-500 mb-4">Mendukung format JPG, PNG, atau WebP</p>
                            <span class="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-medium border border-slate-200">Atau klik untuk mencari file</span>
                        </div>
                        
                        <input type="file" id="file-input" class="hidden" accept="image/jpeg, image/png, image/webp">
                        
                        <!-- Preview State -->
                        <div id="preview-ui" class="hidden w-full h-full flex-col items-center justify-center relative">
                            <div class="relative w-full h-full max-h-[250px] flex items-center justify-center group rounded-xl overflow-hidden bg-slate-100">
                                <img id="image-preview" src="" alt="Preview" class="max-w-full max-h-full object-contain drop-shadow-md">
                                <!-- Hover Overlay to change image -->
                                <div class="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm z-10 rounded-xl">
                                    <button type="button" id="btn-change-image" class="bg-white text-slate-800 px-4 py-2 rounded-lg font-bold shadow-lg hover:scale-105 transition-transform text-sm pointer-events-auto">
                                        Ganti Gambar
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                <!-- 2. Settings -->
                <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                    <div class="flex items-center gap-3 mb-4">
                        <div class="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold">2</div>
                        <h2 class="font-bold text-slate-800 text-lg">Pilih Rasio Hasil Akhir</h2>
                    </div>
                    
                    <select id="output-size" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl focus:ring-brand-500 focus:border-brand-500 block p-3.5 outline-none font-medium transition-colors cursor-pointer">
                        <option value="1920x1080">Lanskap / Landscape (1920 x 1080)</option>
                        <option value="1080x1920">Potret / Portrait (1080 x 1920)</option>
                        <option value="1080x1080">Persegi / Square (1080 x 1080)</option>
                    </select>
                    
                    <button id="btn-generate" class="w-full mt-6 bg-brand-600 hover:bg-brand-500 text-white font-bold py-4 px-6 rounded-xl shadow-lg shadow-brand-500/30 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                        <i class="fa-solid fa-wand-magic-sparkles"></i> Perluas Gambar Sekarang
                    </button>
                </div>

            </div>

            <!-- Right Column: Result -->
            <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col h-[600px] lg:h-auto">
                <div class="flex items-center gap-3 mb-4 justify-between">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-sm">
                            <i class="fa-solid fa-image"></i>
                        </div>
                        <h2 class="font-bold text-slate-800 text-lg">Hasil AI Expand</h2>
                    </div>
                    
                    <button id="btn-download" class="hidden bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg font-medium text-sm transition-all shadow-md flex items-center gap-2">
                        <i class="fa-solid fa-download"></i> Unduh
                    </button>
                </div>

                <!-- Canvas -->
                <div class="bg-slate-100 rounded-2xl p-4 flex-grow flex flex-col items-center justify-center relative overflow-hidden pattern-checkerboard group">
                    
                    <!-- Empty State -->
                    <div id="result-empty" class="text-center">
                        <div class="w-20 h-20 bg-white rounded-full flex items-center justify-center text-slate-300 text-3xl mb-4 mx-auto shadow-sm">
                            <i class="fa-regular fa-image"></i>
                        </div>
                        <p class="text-slate-400 font-medium">Gambar yang diperluas akan<br>muncul di sini</p>
                    </div>

                    <!-- Loading State -->
                    <div id="result-loading" class="hidden absolute inset-0 bg-white/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center">
                        <div class="relative w-24 h-24 mb-4">
                            <div class="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                            <div class="absolute inset-0 border-4 border-brand-500 rounded-full border-t-transparent animate-spin"></div>
                            <div class="absolute inset-0 flex items-center justify-center text-brand-500">
                                <i class="fa-solid fa-robot text-2xl animate-pulse"></i>
                            </div>
                        </div>
                        <h3 class="font-bold text-slate-800 text-lg">Memperluas Gambar...</h3>
                        <p class="text-slate-500 text-sm mt-1">AI sedang melukis pemandangan di sekitar foto Anda.</p>
                    </div>

                    <!-- Result Image -->
                    <img id="result-image" src="" alt="AI Expand Result" class="hidden max-w-full max-h-[450px] object-scale-down z-10 drop-shadow-2xl transition-all hover:scale-105">
                    
                </div>
            </div>

        </div>
    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>

