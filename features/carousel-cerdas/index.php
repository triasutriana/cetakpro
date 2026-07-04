<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tools Crop - Presisi Tinggi</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- JSZip -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
    <!-- FileSaver -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js"></script>
    <!-- Lucide Icons -->
    <script src="https://unpkg.com/lucide@latest"></script>
    
    
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans relative overflow-x-hidden">

    <!-- Background Effects -->
    <div class="fixed inset-0 pointer-events-none z-0">
        <div class="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-600/20 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500/20 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md">
        <div class="max-w-6xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-orange-500/20 group-hover:border-orange-500/50 transition-all">
                    <i data-lucide="arrow-left" class="w-4 h-4 group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm hidden md:inline">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <div class="text-orange-500"><i data-lucide="layout-grid"></i></div>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">Carousel<span class="text-orange-500">Pro</span></h1>
            </div>
        </div>
    </header>

    <main class="flex-grow p-4 z-10 relative">
        <div class="max-w-6xl mx-auto">
            
            <div class="text-center mb-8 mt-4">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-600 mb-3">Tools Crop Presisi Tinggi</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Geser garis pemotong untuk membagi gambar menjadi carousel yang presisi secara otomatis. Tanpa penurunan kualitas.</p>
            </div>

            <div class="flex flex-col lg:flex-row gap-8">
            
                <!-- Left Column -->
                <div class="lg:w-1/3 glass-panel rounded-3xl p-6 shadow-2xl border border-black/10 h-fit space-y-6">
                    <div>
                        <h3 class="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2"><i data-lucide="settings" class="text-orange-400"></i> Pengaturan Grid</h3>
                        
                        <div class="space-y-4">
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-xs font-semibold text-slate-600 mb-1">Kolom</label>
                                    <input type="number" id="input-cols" min="1" max="10" value="4" 
                                        class="w-full bg-white/80 border border-black/10 focus:border-orange-500/50 rounded-xl px-4 py-2 text-sm text-slate-900 outline-none">
                                </div>
                                <div>
                                    <label class="block text-xs font-semibold text-slate-600 mb-1">Baris</label>
                                    <input type="number" id="input-rows" min="1" max="10" value="2" 
                                        class="w-full bg-white/80 border border-black/10 focus:border-orange-500/50 rounded-xl px-4 py-2 text-sm text-slate-900 outline-none">
                                </div>
                            </div>

                            <div class="pt-4 border-t border-black/5">
                                <label class="block text-xs font-semibold text-slate-600 mb-2">Peningkatan Kualitas</label>
                                <label class="flex items-center gap-3 p-3 bg-white/80 border border-black/10 rounded-xl cursor-pointer hover:bg-orange-50/50 hover:border-orange-300 transition-colors">
                                    <input type="checkbox" id="input-enhance" class="w-4 h-4 rounded border-black/20 text-orange-500 focus:ring-orange-500" checked>
                                    <div>
                                        <span class="block text-sm font-semibold text-slate-700">Resolusi Tinggi (2x)</span>
                                    </div>
                                </label>
                            </div>
                            
                            <div>
                                <label class="block text-xs font-semibold text-slate-600 mb-1">Format Output</label>
                                <select id="input-format" class="w-full bg-white/80 border border-black/10 focus:border-orange-500/50 rounded-xl px-4 py-2 text-sm text-slate-900 outline-none appearance-none">
                                    <option value="image/png">PNG (Kualitas Terbaik)</option>
                                    <option value="image/jpeg">JPEG (Ukuran Lebih Kecil)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div class="pt-4 space-y-3 border-t border-black/5">
                        <button id="btn-process" disabled class="w-full py-3.5 px-6 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-400 hover:to-amber-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95">
                            <i data-lucide="scissors" class="w-5 h-5"></i> Potong Gambar
                        </button>
                        
                        <button id="btn-download" style="display: none;" class="w-full py-3.5 px-6 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95">
                            <i data-lucide="download" class="w-5 h-5"></i> Download Semua (ZIP)
                        </button>
                    </div>

                </div>

                <!-- Right Column -->
                <div class="lg:w-2/3 flex flex-col gap-6">
                    
                    <div id="drop-zone" class="glass-panel rounded-3xl flex flex-col items-center justify-center p-12 cursor-pointer bg-white/50 border-2 border-dashed border-indigo-300 hover:bg-indigo-50 hover:border-indigo-500 transition-colors relative overflow-hidden group min-h-[300px]">
                        <input type="file" id="file-input" accept="image/*" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10">
                        <div class="text-center space-y-4 pointer-events-none relative z-0">
                            <div class="w-20 h-20 mx-auto bg-indigo-100 rounded-full flex items-center justify-center text-indigo-500 group-hover:scale-110 transition-transform">
                                <i data-lucide="image-plus" class="w-10 h-10"></i>
                            </div>
                            <div>
                                <p class="text-lg font-bold text-slate-700">Klik atau Seret Gambar ke Sini</p>
                                <p class="text-sm text-slate-500 mt-1">Mendukung PNG, JPG, JPEG.</p>
                            </div>
                        </div>
                    </div>

                    <div id="preview-section" class="hidden space-y-4 glass-panel rounded-3xl p-6 md:p-8 shadow-2xl border border-black/10">
                        <div class="flex justify-between items-start md:items-center flex-col md:flex-row gap-2 mb-4">
                            <div>
                                <h3 class="text-lg font-bold text-slate-900 flex items-center gap-2">
                                    <i data-lucide="eye" class="text-orange-500"></i> Pratinjau Potongan
                                </h3>
                                <p class="text-xs text-slate-500 mt-1 font-medium">
                                    <i data-lucide="info" class="w-3 h-3 inline"></i> Tip: Geser garis pemotong (biru) untuk menyesuaikan area presisi.
                                </p>
                            </div>
                            <span id="img-info" class="text-xs font-mono font-bold text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full whitespace-nowrap"></span>
                        </div>
                        
                        <div id="preview-container" class="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm flex items-center justify-center">
                            <canvas id="preview-canvas" class="max-w-full max-h-[60vh] object-contain"></canvas>
                            <div id="grid-overlay" class="grid-overlay"></div>
                        </div>
                    </div>

                    <section id="results-section" class="hidden space-y-4 glass-panel rounded-3xl p-6 md:p-8 shadow-2xl border border-black/10">
                        <h3 class="text-lg font-bold text-slate-900 border-b border-black/5 pb-3 flex items-center gap-2">
                            <i data-lucide="layout-grid" class="text-orange-500"></i> Hasil Potongan
                        </h3>
                        <div id="results-grid" class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4"></div>
                    </section>

                </div>

            </div>
        </div>
    </main>

    <!-- Modal Loading -->
    <div id="loading-modal" class="fixed inset-0 bg-white/80 backdrop-blur-sm hidden items-center justify-center z-50">
        <div class="bg-white p-8 rounded-3xl shadow-2xl text-center space-y-4 border border-black/10 min-w-[250px]">
            <div class="loader mx-auto border-t-orange-500"></div>
            <p class="text-lg font-bold text-slate-700" id="loading-text">Sedang Memproses...</p>
        </div>
    </div>

    
    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>

