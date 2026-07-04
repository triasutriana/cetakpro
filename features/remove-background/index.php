<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Background Remover</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
    <!-- FontAwesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- Cropper.js CSS -->
    <link href="https://cdnjs.cloudflare.com/ajax/libs/cropperjs/1.5.13/cropper.min.css" rel="stylesheet">
    
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans relative overflow-x-hidden">
    
    <!-- Background Effects -->
    <div class="fixed inset-0 pointer-events-none z-0">
        <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-pink-500/10 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md">
        <div class="max-w-6xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-pink-500/20 group-hover:border-pink-500/50 transition-all">
                    <i class="fa-solid fa-arrow-left text-sm group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm hidden md:inline">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-wand-magic-sparkles text-pink-500 text-xl"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">AIRemover</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow p-4 z-10 relative">
        <div class="max-w-4xl mx-auto">
            
            <div class="text-center mb-10 mt-4">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600 mb-3">Hapus Latar Belakang AI</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Sihir AI untuk menghapus latar belakang foto Anda dalam hitungan detik. Sempurna untuk pas foto, produk toko online, atau stiker.</p>
            </div>

            <div class="glass-panel rounded-3xl p-6 md:p-8 shadow-2xl border border-black/10 flex flex-col md:flex-row gap-8">
                
                <!-- Left: Upload Area -->
                <div class="w-full md:w-1/2 flex flex-col">
                    <h3 class="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2"><i class="fa-solid fa-upload text-pink-500"></i> Unggah Foto</h3>
                    
                    <div id="drop-zone" class="border-2 border-dashed border-slate-300 hover:border-pink-400 bg-white/50 rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer min-h-[300px] flex-grow group">
                        
                        <!-- Default Upload UI -->
                        <div id="upload-ui" class="flex flex-col items-center">
                            <div class="w-16 h-16 bg-pink-100 text-pink-500 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <i class="fa-solid fa-image text-2xl"></i>
                            </div>
                            <p class="font-bold text-slate-700 mb-1">Klik atau Tarik Foto Kesini</p>
                            <p class="text-xs text-slate-500">Mendukung JPG, PNG, WEBP (Maks 10MB)</p>
                            <button class="mt-6 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 px-6 rounded-lg text-sm shadow-md transition-colors">Pilih File</button>
                        </div>

                        <!-- Preview Input Image -->
                        <div id="preview-input-container" class="hidden w-full h-full flex-col items-center justify-center relative">
                            <div class="w-full h-[300px] bg-slate-100/50 rounded-xl overflow-hidden">
                                <img id="preview-input-img" src="" alt="Preview" class="block max-w-full">
                            </div>
                            <button id="btn-reset" class="absolute top-2 right-2 z-10 bg-white/90 hover:bg-red-50 text-red-500 p-2 rounded-lg shadow-sm backdrop-blur transition-colors">
                                <i class="fa-solid fa-xmark"></i>
                            </button>
                        </div>
                        
                        <input type="file" id="file-input" accept="image/jpeg, image/png, image/webp" class="hidden">
                    </div>
                </div>

                <!-- Right: Result Area -->
                <div class="w-full md:w-1/2 flex flex-col">
                    <h3 class="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2"><i class="fa-solid fa-wand-magic-sparkles text-purple-500"></i> Hasil AI</h3>
                    
                    <div class="bg-slate-100 rounded-2xl p-2 flex-grow flex flex-col items-center justify-center min-h-[300px] border border-black/5 relative overflow-hidden pattern-checkerboard">
                        
                        <!-- Initial State -->
                        <div id="result-placeholder" class="text-center text-slate-400 p-6 z-10 bg-white/80 backdrop-blur-sm rounded-xl">
                            <i class="fa-solid fa-ghost text-4xl mb-3 opacity-50"></i>
                            <p class="text-sm font-medium">Gambar transparan akan muncul di sini.</p>
                        </div>

                        <!-- Loading State -->
                        <div id="result-loading" class="hidden absolute inset-0 z-20 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center">
                            <div class="w-12 h-12 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin mb-4"></div>
                            <p class="font-bold text-slate-700 animate-pulse">Menghapus latar belakang...</p>
                            <p class="text-xs text-slate-500 mt-1">Ini memerlukan waktu beberapa detik.</p>
                        </div>

                        <!-- Result Image -->
                        <img id="result-img" src="" alt="Result" class="hidden max-w-full max-h-[250px] object-contain z-10 drop-shadow-2xl transition-all hover:scale-105">
                    </div>

                    <!-- Action Button -->
                    <button id="btn-process" class="w-full mt-4 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                        <i class="fa-solid fa-bolt"></i> Mulai Hapus Latar
                    </button>

                    <!-- Background Color Controls -->
                    <div id="bg-color-container" class="hidden w-full mt-4 bg-white border border-slate-200 p-3 rounded-xl shadow-sm flex items-center justify-between transition-all">
                        <span class="text-sm font-medium text-slate-700">Warna Latar:</span>
                        <div class="flex items-center gap-2">
                            <button id="btn-bg-transparent" class="w-8 h-8 rounded-full border-2 border-pink-500 relative overflow-hidden" title="Transparan">
                                <div class="absolute inset-0" style="background-image: linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%); background-size: 8px 8px; background-position: 0 0, 0 4px, 4px -4px, -4px 0px;"></div>
                            </button>
                            <button class="btn-preset-bg w-8 h-8 rounded-full border border-slate-300" style="background-color: #ffffff;" data-color="#ffffff" title="Putih"></button>
                            <button class="btn-preset-bg w-8 h-8 rounded-full border border-slate-300" style="background-color: #000000;" data-color="#000000" title="Hitam"></button>
                            <button class="btn-preset-bg w-8 h-8 rounded-full border border-slate-300" style="background-color: #3b82f6;" data-color="#3b82f6" title="Biru"></button>
                            <div class="relative w-8 h-8 rounded-full border border-slate-300 overflow-hidden flex items-center justify-center bg-gradient-to-br from-red-500 via-green-500 to-blue-500">
                                <input type="color" id="bg-color-picker" value="#ff0000" class="absolute inset-[-10px] w-[50px] h-[50px] cursor-pointer border-0 p-0 opacity-0" title="Pilih Warna Lain">
                            </div>
                        </div>
                    </div>

                    <button id="btn-download" class="hidden w-full mt-4 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all items-center justify-center gap-2">
                        <i class="fa-solid fa-download"></i> Simpan Gambar
                    </button>
                </div>

            </div>
        </div>
    </main>

    <!-- Cropper.js JS -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/cropperjs/1.5.13/cropper.min.js"></script>
    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>


