<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Alat Cetak Foto Seri R - CetakPro</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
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
                            400: '#6ea1c9',
                            500: '#4889bd',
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
        <div class="flex items-center gap-4">
            <a href="../../dashboard" class="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                <i class="fa-solid fa-arrow-left text-lg text-slate-600"></i>
            </a>
            <div>
                <h2 class="font-bold text-xl text-navy-900 leading-tight">Cetak Foto (Seri R)</h2>
                <p class="text-sm text-slate-500">Auto-Nesting Media Checker untuk Pas Foto & Poster</p>
            </div>
        </div>
        <a href="../../dashboard" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm">
            <i class="fa-solid fa-house"></i>
            <span class="hidden sm:inline">Kembali ke Hub</span>
        </a>
    </nav>

    <!-- Main Content -->
    <div id="app" class="flex-1 py-8 w-full px-4 sm:px-6 lg:px-8 no-print">
        <div class="flex flex-col md:flex-row gap-6">
            
            <!-- KIRI: Pengaturan -->
            <div class="w-full md:w-3/12 flex flex-col gap-6">
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                    
                    <!-- Global Hidden File Input (di-trigger oleh area upload) -->
                    <input type="file" id="global-file-input" class="hidden" accept="image/*" multiple>

                    <!-- 0. Area Upload & Galeri -->
                    <div class="mb-6">
                        <label class="block text-sm font-bold text-navy-800 mb-3 flex items-center gap-2">
                            <i class="fa-solid fa-images text-gold-500"></i>
                            Galeri Foto
                        </label>
                        <div id="general-upload-zone" class="border-2 border-dashed border-slate-300 hover:border-gold-400 hover:bg-gold-50/50 bg-slate-50 rounded-xl p-4 text-center cursor-pointer transition-all group mb-3">
                            <i class="fa-solid fa-cloud-arrow-up text-slate-300 group-hover:text-gold-400 text-2xl mb-1 transition-colors"></i>
                            <div class="text-xs font-bold text-slate-600">Klik / Seret Foto ke Sini</div>
                        </div>
                        
                        <!-- Galeri Container -->
                        <div class="bg-slate-50 border border-slate-200 rounded-xl p-3">
                            <div id="photo-gallery" class="flex gap-2 overflow-x-auto pb-2 min-h-[80px]">
                                <!-- Thumbnail muncul di sini -->
                                <div class="text-xs text-slate-400 w-full flex items-center justify-center">Galeri masih kosong</div>
                            </div>
                            <button id="btn-auto-fill-gallery" class="mt-2 w-full py-2 bg-navy-50 hover:bg-navy-100 text-navy-700 font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 hidden">
                                <i class="fa-solid fa-wand-magic-sparkles"></i> Isi Otomatis ke Frame Kosong
                            </button>
                        </div>
                    </div>

                    <!-- 1. Pilihan Ukuran -->
                    <div class="mb-6">
                        <h3 class="text-sm font-bold text-navy-800 mb-3 flex items-center gap-2">
                            <i class="fa-solid fa-maximize text-gold-500"></i>
                            Ukuran Seri R
                        </h3>
                        <select id="select-size" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-gold-400 text-sm font-medium text-slate-700 outline-none">
                            <!-- Options disisipkan via JS -->
                        </select>
                        <div id="custom-size-settings" class="hidden mt-3 grid grid-cols-2 gap-3">
                            <div>
                                <label class="text-xs font-medium text-slate-500 block mb-1.5">Lebar Foto (cm)</label>
                                <input id="custom-size-w" type="number" min="1" step="0.1" value="10" class="w-full bg-white border border-slate-200 text-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold-400 focus:border-gold-400" />
                            </div>
                            <div>
                                <label class="text-xs font-medium text-slate-500 block mb-1.5">Tinggi Foto (cm)</label>
                                <input id="custom-size-h" type="number" min="1" step="0.1" value="15" class="w-full bg-white border border-slate-200 text-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold-400 focus:border-gold-400" />
                            </div>
                        </div>
                    </div>

                    <!-- 2. Pilihan Kertas -->
                    <div class="mb-6">
                        <h3 class="text-sm font-bold text-navy-800 mb-3 flex items-center gap-2">
                            <i class="fa-solid fa-copy text-gold-500"></i>
                            Ukuran Kertas (Media)
                        </h3>
                        <select id="select-paper" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-gold-400 text-sm font-medium text-slate-700 outline-none">
                            <!-- Options disisipkan via JS -->
                        </select>
                    </div>

                    <!-- 3. Kontrol Penyesuaian -->
                    <div class="mb-6 p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-4">
                        <!-- Orientasi -->
                        <div class="flex items-center justify-between">
                            <div>
                                <div class="text-xs font-bold text-navy-900 mb-0.5">Orientasi Kertas</div>
                                <div id="orientation-text" class="text-[11px] text-slate-500">Portrait (Memanjang)</div>
                            </div>
                            <button id="btn-toggle-orientation" class="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-navy-700 shadow-sm hover:bg-slate-50 transition-colors flex items-center gap-1.5">
                                <i class="fa-solid fa-rotate"></i> Tukar
                            </button>
                        </div>

                        <!-- Mode Skala Crop -->
                        <div>
                            <div class="text-xs font-bold text-navy-900 mb-2">Mode Skala (Crop)</div>
                            <div class="flex bg-white rounded-lg border border-slate-200 p-1">
                                <button id="btn-scale-fill" class="flex-1 py-1.5 text-xs font-bold rounded-md transition-all bg-navy-50 text-navy-700 shadow-sm">
                                    Fill (Penuh)
                                </button>
                                <button id="btn-scale-fit" class="flex-1 py-1.5 text-xs font-bold rounded-md transition-all text-slate-500 hover:text-slate-700">
                                    Fit (Berjarak)
                                </button>
                            </div>
                        </div>

                        <!-- Margin -->
                        <div>
                            <div class="text-xs font-bold text-navy-900 mb-2">Margin Kertas (cm)</div>
                            <input id="input-margin" type="number" min="0" step="0.1" value="0" class="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all font-medium text-sm text-slate-700 outline-none">
                        </div>
                    </div>

                    <!-- Tombol Cepat -->
                    <div class="mb-6 grid grid-cols-1 gap-3">
                        <button id="btn-clear-all" class="w-full py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5">
                            <i class="fa-solid fa-trash-can"></i> Bersihkan Semua Frame
                        </button>
                    </div>

                    <!-- Toolbar Frame (Muncul saat frame di-klik) -->
                    <div id="frame-toolbar" class="mb-6 hidden p-4 bg-gold-50 border border-gold-200 rounded-xl space-y-3">
                        <div class="text-xs font-bold text-gold-800 flex justify-between items-center">
                            <span>Edit Frame <span id="toolbar-frame-id">1</span></span>
                            <button id="btn-close-toolbar" class="text-gold-500 hover:text-gold-700"><i class="fa-solid fa-xmark"></i></button>
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <button id="btn-toolbar-rotate" class="py-2 bg-white border border-gold-200 hover:bg-gold-100 text-navy-700 font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5">
                                <i class="fa-solid fa-rotate-right"></i> Putar 90°
                            </button>
                            <button id="btn-toolbar-delete" class="py-2 bg-rose-50 border border-rose-100 hover:bg-rose-100 text-rose-600 font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5">
                                <i class="fa-solid fa-trash-can"></i> Hapus Foto
                            </button>
                        </div>
                    </div>



                    <!-- Tombol Utama -->
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <button id="btn-print" class="w-full bg-gold-500 hover:bg-gold-600 text-white font-bold py-3.5 px-3 rounded-xl shadow-lg shadow-gold-500/30 transition-all flex items-center justify-center gap-2 transform hover:-translate-y-0.5 group text-sm">
                            <i class="fa-solid fa-print group-hover:scale-110 transition-transform text-lg"></i>
                            Cetak
                        </button>
                        <button id="btn-download-jpg" class="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3.5 px-3 rounded-xl shadow-lg shadow-slate-800/30 transition-all flex items-center justify-center gap-2 transform hover:-translate-y-0.5 group text-sm">
                            <i class="fa-solid fa-image group-hover:scale-110 transition-transform text-lg"></i>
                            JPG
                        </button>
                        <button id="btn-download-pdf" class="w-full bg-navy-600 hover:bg-navy-700 text-white font-bold py-3.5 px-3 rounded-xl shadow-lg shadow-navy-600/30 transition-all flex items-center justify-center gap-2 transform hover:-translate-y-0.5 group text-sm">
                            <i class="fa-solid fa-file-pdf group-hover:scale-110 transition-transform text-lg"></i>
                            PDF
                        </button>
                    </div>
                </div>
            </div>

            <!-- KANAN: Area Upload & Live Preview -->
            <div class="w-full md:w-9/12 flex flex-col gap-6">
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                    
                    <!-- Header Preview -->
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3 p-4 border-b border-slate-100 bg-slate-50/50">
                        <div class="flex flex-wrap items-center gap-3">
                            <div class="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg shadow-sm text-xs font-medium text-slate-600 w-fit">
                                <span id="preview-badge-photo" class="font-bold text-navy-800">4R (10.2 x 15.2 cm)</span>
                                <span class="text-slate-300">|</span>
                                <span id="preview-badge-paper" class="text-gold-600"><i class="fa-solid fa-layer-group"></i> 1 Lbr muat 4 Frame</span>
                            </div>
                            
                            <!-- Pagination -->
                            <div class="flex items-center gap-3 px-3 py-1.5 bg-white border border-slate-200 rounded-lg shadow-sm text-xs font-bold text-navy-800">
                                <button id="btn-prev-page" class="text-slate-400 hover:text-navy-600 disabled:opacity-30 transition-colors"><i class="fa-solid fa-chevron-left"></i></button>
                                <span id="page-indicator">Hal 1/1</span>
                                <button id="btn-next-page" class="text-slate-400 hover:text-navy-600 disabled:opacity-30 transition-colors"><i class="fa-solid fa-chevron-right"></i></button>
                            </div>
                        </div>
                        
                        <button id="btn-add-page" class="py-1.5 px-4 bg-white hover:bg-gold-50 border border-gold-200 text-gold-700 font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm">
                            <i class="fa-solid fa-plus"></i> Tambah Kertas
                        </button>
                    </div>

                    <!-- Area Kertas & Konten -->
                    <div class="p-4 sm:p-6 flex-1 flex flex-col bg-slate-200 min-h-[500px] overflow-hidden relative">
                        <!-- Area Kertas (Canvas) -->
                        <div class="w-full h-full overflow-auto flex items-start justify-center pb-6">
                            <div id="pages-wrapper" class="flex gap-8 items-start justify-center px-4">
                                <!-- Kertas & Frame digenerate oleh JS -->
                            </div>
                        </div>
                        
                        <!-- Notice -->
                        <div class="mt-auto pt-4 flex justify-center">
                            <div class="text-[11px] text-slate-500 bg-white/90 shadow-sm border border-slate-200 px-4 py-2.5 rounded-xl text-center flex flex-wrap gap-4 max-w-lg justify-center relative z-10 backdrop-blur-sm">
                                <div><i class="fa-solid fa-hand-pointer text-gold-500 mb-1 block text-sm"></i> Klik frame untuk Edit/Upload</div>
                                <div><i class="fa-solid fa-arrow-pointer text-navy-500 mb-1 block text-sm"></i> Drag & drop foto ke frame</div>
                                <div><i class="fa-solid fa-arrows-up-down-left-right text-emerald-500 mb-1 block text-sm"></i> Geser/Scroll untuk paskan</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- ── HIDDEN PRINT AREA ────────────────────────────────────────────── -->
    <div id="print-area" class="hidden print-only absolute top-0 left-0 w-full h-full m-0 p-0">
        <!-- Akan diisi oleh JS -->
    </div>

    <script src="script.js?v=<?= time() ?>"></script>
</body>
</html>

