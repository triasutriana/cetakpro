<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Image to Prompt (AI)</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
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
        .custom-scroll::-webkit-scrollbar { width: 6px; }
        .custom-scroll::-webkit-scrollbar-track { background: transparent; }
        .custom-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        .dragover { border-color: #c026d3 !important; background-color: #fdf4ff !important; }
    </style>
</head>
<body class="bg-slate-50 text-slate-900 min-h-screen flex flex-col">
    <!-- Navbar -->
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600">
                <i class="fa-solid fa-image-portrait text-lg"></i>
            </div>
            <div>
                <h1 class="font-bold text-slate-900 leading-tight">Image to Prompt (AI)</h1>
                <p class="text-xs text-slate-500">Powered by Google Gemini Vision</p>
            </div>
        </div>
        <a href="../../dashboard" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm">
            <i class="fa-solid fa-house"></i>
            <span>Kembali ke Hub</span>
        </a>
    </nav>

    <!-- Main Content -->
    <main class="flex-1 w-full max-w-6xl mx-auto p-6 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        <!-- Left Panel: Upload -->
        <div class="w-full flex flex-col gap-4">
            <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col gap-3">
                <h3 class="font-bold text-slate-800">Custom Instructions (Opsional)</h3>
                <textarea id="custom-prompt" rows="2" class="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 block p-3 outline-none font-medium w-full resize-none" placeholder="Contoh: Describe this image as a highly detailed stable diffusion prompt..."></textarea>
            </div>

            <div class="w-full bg-white rounded-2xl shadow-sm border-2 border-dashed border-slate-200 p-8 text-center transition-all duration-300 relative flex flex-col items-center justify-center min-h-[400px]" id="drop-zone">
                
                <!-- Initial State -->
                <div id="upload-prompt" class="max-w-xs mx-auto pointer-events-none transition-opacity duration-300">
                    <div class="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-6 text-brand-500 shadow-inner transition-transform duration-300" id="drop-icon">
                        <i class="fa-solid fa-cloud-arrow-up text-3xl"></i>
                    </div>
                    <h2 class="text-xl font-bold text-slate-900 mb-2">Unggah Gambar</h2>
                    <p class="text-slate-500 text-sm mb-6">Tarik & lepas file JPG, PNG, atau WebP, atau klik tombol di bawah.</p>
                </div>
                
                <!-- Preview State -->
                <div id="image-preview-container" class="hidden absolute inset-0 p-4 flex-col gap-4 opacity-0 transition-opacity duration-300 bg-white rounded-2xl">
                    <div class="w-full flex-1 rounded-xl overflow-hidden relative group bg-slate-100 flex items-center justify-center border border-slate-200 min-h-[250px]">
                        <img id="image-preview" class="max-w-full max-h-full object-contain" src="" alt="Preview">
                        <div class="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm z-20">
                            <button id="btn-change-image" class="bg-white text-slate-800 px-4 py-2 rounded-lg font-bold shadow-lg hover:scale-105 transition-transform text-sm pointer-events-auto">
                                Ganti Gambar
                            </button>
                        </div>
                    </div>
                    <button type="button" id="btn-extract" onclick="generatePrompt()" class="w-full bg-brand-600 hover:bg-brand-500 text-white py-3.5 rounded-xl font-bold shadow-md shadow-brand-500/20 active:scale-95 transition-all text-base flex items-center justify-center gap-2">
                        <i class="fa-solid fa-wand-magic-sparkles"></i> Generate Prompt AI
                    </button>
                </div>

                <input type="file" id="file-input" class="hidden" accept="image/jpeg, image/png, image/webp" />
                <button id="btn-select-file" onclick="document.getElementById('file-input').click()" class="bg-brand-600 hover:bg-brand-500 text-white px-8 py-3.5 rounded-xl font-semibold transition-all shadow-md shadow-brand-500/20 active:scale-95 relative z-10">
                    Pilih File Gambar
                </button>
            </div>
        </div>

        <!-- Right Panel: Result -->
        <div class="w-full h-full flex flex-col min-h-[480px]">
            <div class="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden relative">
                
                <!-- Header -->
                <div class="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
                    <h3 class="font-bold text-slate-800 flex items-center gap-2">
                        <i class="fa-solid fa-align-left text-brand-500"></i> Hasil Prompt AI
                    </h3>
                    <div id="result-actions" class="flex gap-2 items-center" style="display: none;">
                        <span id="copy-toast" class="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded opacity-0 transition-opacity duration-300 hidden">Tersalin otomatis!</span>
                        <button id="btn-copy" class="text-slate-500 hover:text-brand-600 bg-white border border-slate-200 hover:border-brand-200 w-8 h-8 rounded-md flex items-center justify-center transition-colors hidden" title="Salin ke Clipboard">
                            <i class="fa-regular fa-copy"></i>
                        </button>
                    </div>
                </div>

                <!-- Content Area -->
                <div class="flex-1 relative bg-white">
                    
                    <!-- Empty State -->
                    <div id="empty-state" class="absolute inset-0 flex flex-col items-center justify-center text-slate-400 p-8 text-center transition-opacity duration-300">
                        <i class="fa-solid fa-robot text-4xl mb-3 opacity-50"></i>
                        <p class="text-sm">Teks prompt hasil imajinasi AI akan muncul di sini.<br/>Unggah gambar terlebih dahulu.</p>
                    </div>

                    <!-- Loading State -->
                    <div id="loading-state" class="hidden absolute inset-0 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm z-10 opacity-0 transition-opacity duration-300">
                        <div class="relative w-16 h-16 mb-4">
                            <div class="absolute inset-0 rounded-full border-4 border-brand-100"></div>
                            <div class="absolute inset-0 rounded-full border-4 border-brand-500 border-t-transparent animate-spin"></div>
                            <i class="fa-solid fa-eye absolute inset-0 flex items-center justify-center text-brand-500 animate-pulse text-xl"></i>
                        </div>
                        <h3 class="font-bold text-slate-800">AI Sedang Menganalisis...</h3>
                        <p class="text-slate-500 text-xs mt-1">Mengekstrak detail dan pencahayaan gambar.</p>
                    </div>

                    <!-- Text Area -->
                    <textarea id="result-text" class="hidden absolute inset-0 w-full h-full p-6 text-slate-700 leading-relaxed resize-none outline-none focus:ring-inset focus:ring-2 focus:ring-brand-500/20 custom-scroll bg-transparent" placeholder="Hasil prompt AI..."></textarea>
                </div>
            </div>
        </div>

    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>

