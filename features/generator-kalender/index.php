<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generator Kalender Profesional - CetakPro</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <!-- FontAwesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <!-- Fabric.js -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/fabric.js/5.3.1/fabric.min.js"></script>
    <!-- jsPDF -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <!-- Custom Config -->
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    fontFamily: { sans: ['Inter', 'sans-serif'] },
                    colors: { primary: '#2563eb' }
                }
            }
        }
    </script>
    <link rel="stylesheet" href="css/style.css?v=<?= time() ?>">
</head>
<body class="bg-slate-50 text-slate-900 min-h-screen flex flex-col font-sans selection:bg-blue-500 selection:text-white">

    <!-- Navbar -->
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div class="flex items-center gap-3">
            <a href="../../dashboard" class="p-2 -ml-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                <i class="fa-solid fa-arrow-left text-lg"></i>
            </a>
            <div>
                <h1 class="font-bold text-slate-900 leading-tight flex items-center gap-2">
                    <i class="fa-regular fa-calendar-days text-blue-500"></i>
                    Generator Kalender
                </h1>
                <p class="text-xs text-slate-500 font-medium mt-0.5">Auto-layout Masehi, Hijriah & Libur Nasional</p>
            </div>
        </div>
        <div class="flex items-center gap-3">
            <a href="../../dashboard" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm">
                <i class="fa-solid fa-house"></i>
                <span class="hidden sm:inline">Kembali ke Hub</span>
            </a>
        </div>
    </nav>

    <!-- Main Content -->
    <main class="flex-1 max-w-[90rem] w-full mx-auto p-4 sm:p-6 lg:p-8 pt-4 pb-8">
        
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            
            <!-- LEFT PANEL (Controls) -->
            <div class="lg:col-span-4 xl:col-span-3 space-y-5">
                
                <!-- Galeri Foto (Drag & Drop) dipindah ke atas -->
                <div class="bg-white border border-slate-200 shadow-sm rounded-2xl p-5">
                    <div class="flex justify-between items-center mb-3">
                        <h3 class="text-sm font-bold text-slate-800">Galeri Foto</h3>
                        <span id="gallery-count" class="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full text-[10px] font-semibold">0 Foto</span>
                    </div>
                    <p class="text-xs text-slate-500 mb-4">Seret & lepas foto dari sini ke dalam bingkai kalender.</p>

                    <div id="drop-zone-gallery" class="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors mb-4 relative overflow-hidden bg-slate-50">
                        <i class="fa-solid fa-cloud-arrow-up text-2xl text-slate-400 mb-2"></i>
                        <p class="text-xs font-bold text-slate-700">Pilih Foto Komputer</p>
                        <input type="file" id="file-upload" multiple accept="image/*" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer">
                    </div>
                    
                    <div id="gallery-list" class="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto scrollbar-thin pr-1">
                        <!-- Image Thumbnails Injected Here -->
                    </div>
                </div>
                
                <!-- Desain Area Foto & Kolase -->
                <div class="bg-blue-50/50 border border-blue-100 shadow-sm rounded-2xl p-5">
                    <h3 class="text-sm font-bold text-blue-900 mb-1">Desain Area Foto (Kolase)</h3>
                    <p class="text-[10px] text-blue-600 mb-4 leading-relaxed">Pecah kotak foto raksasa menjadi susunan bingkai otomatis. Klik tombol di bawah untuk mengacak kombinasinya.</p>
                    
                    <div class="flex gap-2">
                        <button id="btn-random-collage" class="flex-1 py-2.5 bg-white border border-blue-200 text-blue-700 rounded-xl text-xs font-bold shadow-sm hover:bg-blue-50 transition-colors flex items-center justify-center gap-2">
                            <i class="fa-solid fa-dice text-blue-500 text-lg"></i> Acak Kolase
                        </button>
                        <button id="btn-reset-collage" class="px-4 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-bold shadow-sm hover:bg-slate-50 transition-colors" title="Kembalikan Layout Asli">
                            <i class="fa-solid fa-rotate-left text-base"></i>
                        </button>
                    </div>
                </div>
                
                <!-- Format Kalender -->
                <div class="bg-white border border-slate-200 shadow-sm rounded-2xl p-5">
                    <h3 class="text-sm font-bold text-slate-800 mb-4">Pengaturan Dasar</h3>
                    
                    <div class="space-y-4">
                        <div>
                            <label class="block text-xs font-medium text-slate-500 mb-1.5">Pilih Tahun</label>
                            <select id="select-year" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer">
                                <option value="2026">2026</option>
                                <option value="2027" selected>2027</option>
                                <option value="2028">2028</option>
                                <option value="2029">2029</option>
                            </select>
                        </div>
                        
                        <div>
                            <label class="block text-xs font-medium text-slate-500 mb-1.5">Template Kalender</label>
                            <select id="select-template" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer">
                                <option value="wall-1">1 Lembar (Full 12 Bulan)</option>
                                <option value="wall-2">2 Lembar (6 Bulan / Halaman)</option>
                                <option value="wall-6">6 Lembar (2 Bulan / Halaman)</option>
                                <option value="wall-12">12 Lembar (1 Bulan / Halaman)</option>
                                <option value="desk-landscape">Meja Landscape (13 Lembar + Cover)</option>
                            </select>
                        </div>
                        
                        <div>
                            <label class="block text-xs font-medium text-slate-500 mb-1.5">Jarak Antar Bulan (Gap)</label>
                            <div class="flex items-center gap-3">
                                <input type="range" id="slider-gap" min="0" max="20" value="5" class="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600">
                                <span id="gap-value" class="text-xs font-bold text-slate-600 w-8 text-right">5%</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Background Kalender -->
                <div class="bg-white border border-slate-200 shadow-sm rounded-2xl p-5">
                    <h3 class="text-sm font-bold text-slate-800 mb-4">Background Kalender</h3>
                    
                    <select id="bg-type" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer mb-3">
                        <option value="solid">Warna Solid</option>
                        <option value="gradient">Warna Gradasi</option>
                        <option value="image">Gambar Background</option>
                    </select>

                    <div id="bg-options-solid" class="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 mb-3">
                        <span class="text-xs font-medium text-slate-600">Pilih Warna Dasar</span>
                        <input type="color" id="bg-solid-color" value="#ffffff" class="w-8 h-8 rounded cursor-pointer border border-slate-200 shadow-sm p-0">
                    </div>

                    <div id="bg-options-gradient" class="hidden flex-col gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 mb-3">
                        <div class="flex items-center justify-between">
                            <span class="text-xs font-medium text-slate-600">Warna Awal</span>
                            <input type="color" id="bg-grad-start" value="#ffffff" class="w-8 h-8 rounded cursor-pointer border border-slate-200 shadow-sm p-0">
                        </div>
                        <div class="flex items-center justify-between">
                            <span class="text-xs font-medium text-slate-600">Warna Akhir</span>
                            <input type="color" id="bg-grad-end" value="#e0e0e0" class="w-8 h-8 rounded cursor-pointer border border-slate-200 shadow-sm p-0">
                        </div>
                        <select id="bg-grad-dir" class="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 cursor-pointer">
                            <option value="vertical">Vertikal (Atas ke Bawah)</option>
                            <option value="horizontal">Horizontal (Kiri ke Kanan)</option>
                        </select>
                    </div>

                    <div id="bg-options-image" class="hidden mb-3">
                        <input type="file" id="bg-image-upload" accept="image/*" class="w-full text-[11px] text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-[11px] file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer border border-slate-100 rounded-xl p-1 bg-slate-50">
                    </div>

                    <div class="mt-4 pt-4 border-t border-slate-100">
                        <label class="block text-xs font-medium text-slate-500 mb-1.5">Tingkat Transparansi</label>
                        <div class="flex items-center gap-3">
                            <input type="range" id="bg-opacity" min="0" max="100" value="100" class="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600">
                            <span id="bg-opacity-val" class="text-xs font-bold text-slate-600 w-8 text-right">100%</span>
                        </div>
                    </div>
                </div>

                <!-- (Desain Area Foto dipindah ke atas) -->
                <!-- (Galeri Foto dipindah ke atas) -->
                <!-- Custom Libur / Event -->
                <div class="bg-white border border-slate-200 shadow-sm rounded-2xl p-5">
                    <h3 class="text-sm font-bold text-slate-800 mb-1 flex items-center gap-2">
                        <i class="fa-solid fa-calendar-plus text-amber-500"></i>
                        Custom Libur / Event
                    </h3>
                    <p class="text-xs text-slate-500 mb-4 leading-relaxed">Atur hari spesial sendiri di luar kalender nasional.</p>
                    
                    <div id="custom-events-list" class="flex flex-col gap-2 mb-4">
                        <!-- Injected by JS -->
                    </div>

                    <button id="btn-add-event" class="w-full py-2 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl text-xs font-bold shadow-sm hover:bg-amber-100 transition-colors">
                        + Tambah Libur Khusus
                    </button>
                </div>
                <!-- Tools Desain (Tambahan & Aksi) -->
                <div class="bg-white border border-slate-200 shadow-sm rounded-2xl p-5">
                    <h3 class="text-sm font-bold text-slate-800 mb-4">Tambahan Objek</h3>
                    
                    <div class="flex flex-col gap-3">
                        <button id="btn-add-text" class="w-full py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold shadow-sm hover:bg-slate-100 transition-colors flex items-center justify-center gap-2">
                            <i class="fa-solid fa-t text-slate-500"></i> Tambah Kotak Teks
                        </button>
                        <button id="btn-add-logo" class="w-full py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold shadow-sm hover:bg-slate-100 transition-colors flex items-center justify-center gap-2">
                            <i class="fa-solid fa-image text-slate-500"></i> Tambah Logo Instansi
                        </button>
                    </div>

                    <div class="mt-4 pt-4 border-t border-slate-100">
                        <label class="block text-xs font-medium text-slate-500 mb-2">Aksi Kanvas</label>
                        <div class="flex items-center justify-between gap-2">
                            <button id="btn-undo" class="flex-1 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-bold shadow-sm hover:bg-slate-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed" title="Undo (Ctrl+Z)" disabled>
                                <i class="fa-solid fa-rotate-left mr-1"></i> Undo
                            </button>
                            <button id="btn-redo" class="flex-1 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-bold shadow-sm hover:bg-slate-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed" title="Redo (Ctrl+Y)" disabled>
                                <i class="fa-solid fa-rotate-right mr-1"></i> Redo
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- RIGHT PANEL (Canvas Preview & Actions) -->
            <div class="lg:col-span-8 xl:col-span-9 flex flex-col gap-5 min-w-0">
                
                <!-- Canvas Header & Pagination -->
                <div class="flex items-center justify-between flex-wrap gap-3 shrink-0">
                    <div>
                        <h2 class="text-base font-bold text-slate-800">Live Preview Layout</h2>
                        <p class="text-xs text-slate-500 mt-0.5">Edit foto secara interaktif</p>
                    </div>
                    
                    <!-- Zoom & Page Controls -->
                    <div class="flex items-center gap-2">
                        <!-- Zoom -->
                        <div class="flex items-center gap-1 bg-white border border-slate-200 rounded-xl px-1 py-1 shadow-sm">
                            <button id="btn-zoom-out" class="w-8 h-8 rounded-lg text-slate-500 hover:bg-slate-100 flex items-center justify-center transition-colors"><i class="fa-solid fa-minus text-xs"></i></button>
                            <span id="zoom-level" class="text-[11px] font-bold text-slate-600 w-10 text-center">100%</span>
                            <button id="btn-zoom-in" class="w-8 h-8 rounded-lg text-slate-500 hover:bg-slate-100 flex items-center justify-center transition-colors"><i class="fa-solid fa-plus text-xs"></i></button>
                        </div>
                        
                        <!-- Pagination -->
                        <div id="pagination-controls" class="flex items-center gap-1 bg-white border border-slate-200 rounded-xl px-1 py-1 shadow-sm">
                            <button id="btn-prev-page" class="w-8 h-8 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-50 flex items-center justify-center transition-colors">
                                <i class="fa-solid fa-chevron-left text-xs"></i>
                            </button>
                            <span id="page-indicator" class="text-[11px] font-bold text-slate-700 w-16 text-center">Hal <span id="current-page-txt">1</span>/<span id="total-page-txt">1</span></span>
                            <button id="btn-next-page" class="w-8 h-8 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-50 flex items-center justify-center transition-colors">
                                <i class="fa-solid fa-chevron-right text-xs"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Canvas Area -->
                <div class="bg-slate-100 border border-slate-200 rounded-2xl p-4 sm:p-8 flex items-start justify-center relative shadow-inner min-h-[600px]" id="canvas-scroll-container">
                    
                    <!-- Loading Overlay (absolute within relative container) -->
                    <div id="loading-overlay" class="absolute inset-0 bg-slate-100/80 backdrop-blur-sm z-50 flex items-center justify-center hidden rounded-2xl">
                        <div class="bg-white p-6 rounded-2xl shadow-xl flex flex-col items-center border border-slate-100">
                            <i class="fa-solid fa-circle-notch fa-spin text-3xl text-blue-600 mb-3"></i>
                            <p class="text-sm font-bold text-slate-800" id="loading-text">Menyiapkan data kalender...</p>
                            <p class="text-xs text-slate-500 mt-1 text-center">Mohon tunggu sebentar</p>
                        </div>
                    </div>

                    <div class="shadow-[0_12px_40px_rgba(0,0,0,0.12)] bg-white relative transition-transform origin-top" id="canvas-container">
                        <canvas id="main-canvas"></canvas>
                    </div>
                </div>
                
                <!-- (Tools Desain dipindah ke panel kiri) -->

                <!-- Generate Buttons Grid -->
                <div class="grid grid-cols-2 gap-4 mt-2 shrink-0">
                    <button id="btn-generate-preview" class="w-full flex items-center justify-center gap-3 font-bold py-4 px-4 rounded-2xl transition-all duration-200 shadow-sm bg-slate-800 text-white hover:bg-slate-900 shadow-slate-300">
                        <i class="fa-solid fa-wand-magic-sparkles text-amber-400 text-lg"></i>
                        <div class="text-left">
                            <div class="text-sm">Render Kalender</div>
                            <div class="text-[10px] font-normal opacity-80 mt-0.5">Terapkan Tanggal Libur</div>
                        </div>
                    </button>

                    <button id="btn-export" class="w-full flex items-center justify-center gap-3 font-bold py-4 px-4 rounded-2xl transition-all duration-200 shadow-sm bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200">
                        <i class="fa-solid fa-download text-lg"></i>
                        <div class="text-left">
                            <div class="text-sm">Export PDF Siap Cetak</div>
                            <div class="text-[10px] font-normal opacity-80 mt-0.5">Unduh Dokumen Final</div>
                        </div>
                    </button>
                </div>

            </div>
        </div>
    </main>

    <script src="js/utils.js?v=<?= time() ?>"></script>
    <script src="js/api.js?v=<?= time() ?>"></script>
    <script src="js/calendar-engine.js?v=<?= time() ?>"></script>
    <script src="js/template-manager.js?v=<?= time() ?>"></script>
    <script src="js/app.js?v=<?= time() ?>"></script>
</body>
</html>
