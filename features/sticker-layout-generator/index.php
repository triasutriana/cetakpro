<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generator Layout Stiker - CetakPro</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                    },
                    colors: {
                        navy: {
                            50: '#f0f5f9',
                            100: '#e1ebf4',
                            200: '#c7dbe8',
                            300: '#9dbfdb',
                            600: '#347bb8',
                            700: '#2a6296',
                            800: '#1e293b',
                            900: '#0f172a',
                        },
                        gold: {
                            50: '#fefce8',
                            400: '#facc15',
                            500: '#eab308',
                            600: '#ca8a04',
                            700: '#a16207',
                        }
                    }
                }
            }
        }
    </script>
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="bg-slate-50 text-slate-900 min-h-screen flex flex-col">
    <!-- Navbar -->
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10 no-print">
        <div class="flex items-center gap-3">
            <a href="../../dashboard" class="p-2 -ml-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                <i class="fa-solid fa-arrow-left text-lg"></i>
            </a>
            <div>
                <h1 class="font-bold text-navy-800 leading-tight flex items-center gap-2">
                    Layout Stiker Otomatis
                </h1>
                <p class="text-xs text-slate-500 font-medium mt-0.5">Susun stiker ke ukuran cetak dengan cepat.</p>
            </div>
        </div>
        <a href="../../dashboard" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm">
            <i class="fa-solid fa-house"></i>
            <span class="hidden sm:inline">Kembali ke Hub</span>
        </a>
    </nav>

    <!-- Main Content -->
    <div id="app" class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 no-print">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            <!-- KIRI: PANEL PENGATURAN -->
            <div class="lg:col-span-5 flex flex-col gap-6">


                <div class="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 space-y-8">
                    
                    <!-- Area Upload Master -->
                    <section>
                        <h3 class="text-sm font-bold text-navy-800 mb-3 flex items-center gap-2">
                            <i class="fa-solid fa-image text-gold-500"></i>
                            Desain Master Stiker
                        </h3>
                        
                        <div id="drop-zone" class="w-full h-32 border-2 border-dashed border-navy-200 bg-navy-50 hover:bg-navy-100 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors">
                            <i class="fa-solid fa-cloud-arrow-up text-3xl text-navy-300"></i>
                            <div class="text-center">
                                <p class="text-sm font-bold text-navy-600">Klik atau Tarik Desain ke Sini</p>
                                <p class="text-xs text-slate-400 mt-0.5">Format PNG Transparan disarankan</p>
                            </div>
                            <input type="file" id="file-input" class="hidden" accept="image/*">
                        </div>

                        <div id="image-preview-container" class="relative w-full border border-slate-200 rounded-2xl p-4 bg-slate-50 flex items-center gap-4 hidden">
                            <div class="w-20 h-20 bg-white rounded-xl border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                                <img id="uploaded-image" src="" class="max-w-full max-h-full object-contain" />
                            </div>
                            <div class="flex-1">
                                <p class="text-sm font-bold text-slate-700">Gambar Dimuat</p>
                                <button id="btn-remove-image" class="text-xs font-bold text-rose-500 hover:text-rose-600 mt-1 flex items-center gap-1">
                                    <i class="fa-solid fa-xmark"></i> Ganti Gambar
                                </button>
                            </div>
                        </div>
                    </section>

                    <!-- Ukuran Asli Stiker -->
                    <section>
                        <div class="flex items-center justify-between mb-3">
                            <h3 class="text-sm font-bold text-navy-800 flex items-center gap-2">
                                <i class="fa-solid fa-scissors text-gold-500"></i>
                                Ukuran Potong (Die-cut/Kiss-cut)
                            </h3>
                            <button id="btn-lock-ratio" class="text-xs font-bold px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 bg-navy-100 text-navy-700" title="Kunci Proporsi (Aspect Ratio)">
                                <span id="lock-icon">🔒</span> <span id="lock-text">Terkunci</span>
                            </button>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-xs font-bold text-slate-500 mb-1.5">Lebar (cm)</label>
                                <input id="sticker-width" type="number" step="0.1" min="0.1" value="5" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all font-medium text-slate-700">
                            </div>
                            <div>
                                <label class="block text-xs font-bold text-slate-500 mb-1.5">Tinggi (cm)</label>
                                <input id="sticker-height" type="number" step="0.1" min="0.1" value="5" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all font-medium text-slate-700">
                            </div>
                        </div>
                    </section>

                    <!-- Pengaturan Kertas & Jarak -->
                    <section>
                        <h3 class="text-sm font-bold text-navy-800 mb-3 flex items-center gap-2">
                            <i class="fa-solid fa-sliders text-gold-500"></i>
                            Media Cetak & Margin
                        </h3>
                        
                        <div class="space-y-4">
                            <div>
                                <label class="block text-xs font-bold text-slate-500 mb-1.5">Pilih Kertas</label>
                                <select id="paper-size" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all font-medium text-slate-700">
                                    <option value="A3+">A3+ (32.9 x 48.3 cm)</option>
                                    <option value="A3">A3 Standar (29.7 x 42.0 cm)</option>
                                    <option value="A4">A4 (21.0 x 29.7 cm)</option>
                                    <option value="custom">Ukuran Custom / Sendiri</option>
                                </select>
                            </div>

                            <div id="custom-paper-container" class="hidden grid grid-cols-2 gap-4 mt-3">
                                <div>
                                    <label class="block text-xs font-bold text-slate-500 mb-1.5">Lebar Kertas (cm)</label>
                                    <input id="custom-paper-width" type="number" step="0.1" min="1" value="21.0" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all font-medium text-slate-700">
                                </div>
                                <div>
                                    <label class="block text-xs font-bold text-slate-500 mb-1.5">Tinggi Kertas (cm)</label>
                                    <input id="custom-paper-height" type="number" step="0.1" min="1" value="29.7" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all font-medium text-slate-700">
                                </div>
                            </div>

                            <div>
                                <label class="block text-xs font-bold text-slate-500 mb-2">Batas Tepi / Margin (cm)</label>
                                <div class="grid grid-cols-4 gap-2">
                                    <div class="text-center">
                                        <input id="margin-top" type="number" step="0.1" value="0" class="w-full px-2 py-2 text-center bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold">
                                        <span class="text-[10px] text-slate-400 uppercase mt-1 block">Atas</span>
                                    </div>
                                    <div class="text-center">
                                        <input id="margin-bottom" type="number" step="0.1" value="0" class="w-full px-2 py-2 text-center bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold">
                                        <span class="text-[10px] text-slate-400 uppercase mt-1 block">Bawah</span>
                                    </div>
                                    <div class="text-center">
                                        <input id="margin-left" type="number" step="0.1" value="0" class="w-full px-2 py-2 text-center bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold">
                                        <span class="text-[10px] text-slate-400 uppercase mt-1 block">Kiri</span>
                                    </div>
                                    <div class="text-center">
                                        <input id="margin-right" type="number" step="0.1" value="0" class="w-full px-2 py-2 text-center bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold">
                                        <span class="text-[10px] text-slate-400 uppercase mt-1 block">Kanan</span>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div class="flex items-center justify-between mb-1.5">
                                    <label class="block text-xs font-bold text-slate-500">Jarak Antar Stiker (Gap)</label>
                                    <span id="gap-label" class="text-xs font-black text-navy-600">0 mm</span>
                                </div>
                                <input id="gap-input" type="range" min="0" max="10" step="1" value="0" class="w-full accent-gold-500">
                            </div>
                        </div>
                    </section>

                    <!-- Tombol Action -->
                    <div class="pt-4 border-t border-slate-100">
                        <button id="btn-print" class="w-full px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 mb-2">
                            <i class="fa-solid fa-print text-lg"></i>
                            Print Langsung
                        </button>
                        <div class="grid grid-cols-2 gap-2">
                            <button id="btn-pdf" class="w-full px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2">
                                <i class="fa-solid fa-file-pdf"></i> PDF
                            </button>
                            <button id="btn-jpg" class="w-full px-4 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2">
                                <i class="fa-solid fa-file-image"></i> JPG
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- KANAN: LIVE PREVIEW KANVAS -->
            <div class="lg:col-span-7 flex flex-col relative">
                <div class="sticky top-8 w-full flex flex-col gap-4">
                    
                    <!-- Highlight Papan Info -->
                    <div class="bg-navy-800 rounded-2xl p-5 shadow-lg flex items-center justify-between text-white border border-navy-700">
                        <div>
                            <p class="text-xs text-navy-300 font-bold uppercase tracking-wider mb-0.5">Kalkulasi Auto-Nesting</p>
                            <p id="stats-cols-rows" class="text-sm font-medium">Susunan: 0 &times; 0 Baris</p>
                        </div>
                        <div class="text-right">
                            <p class="text-xs text-gold-400 font-bold uppercase tracking-wider mb-0.5">Estimasi Muat</p>
                            <p class="text-3xl font-black text-white"><span id="stats-total">0</span> <span class="text-base font-bold text-navy-300">Pcs</span></p>
                        </div>
                    </div>

                    <!-- Area Kertas -->
                    <div class="w-full bg-slate-200/50 rounded-3xl p-6 sm:p-10 flex items-center justify-center min-h-[500px]">
                        <!-- Kanvas Kertas Asli -->
                        <div id="preview-paper" class="bg-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] relative w-full max-w-[400px] transition-all duration-300 overflow-hidden" style="aspect-ratio: 1 / 1.414;">
                            <!-- Area Aman Cetak (Dalam Margin) -->
                            <div class="w-full h-full border border-rose-200 border-dashed relative">
                                
                                <!-- Grid Stiker -->
                                <div id="preview-grid" class="hidden" style="display: grid; width: 100%; height: 100%; justify-content: center; align-content: center;">
                                    <!-- Sel Grid akan disisipkan via JS -->
                                </div>
                                <div id="preview-error" class="absolute inset-0 flex items-center justify-center text-rose-300 text-xs font-bold text-center px-4 hidden">
                                    Ukurannya terlalu besar atau margin terlalu lebar!
                                </div>

                            </div>

                            <!-- Label Ukuran Kertas di pojok luar area aman -->
                            <div id="paper-label" class="absolute bottom-1 right-2 text-[8px] font-bold text-slate-300 uppercase tracking-widest">
                                A3+
                            </div>
                        </div>
                    </div>

                </div>
            </div>

        </div>
    </div>

    <!-- HIDDEN PRINT AREA -->
    <div id="print-area" class="hidden print-only absolute top-0 left-0 w-full h-full m-0 p-0 flex justify-center bg-white">
        <!-- Akan diisi oleh JS -->
    </div>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>

