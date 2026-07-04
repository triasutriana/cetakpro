<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pas Foto Generator</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <!-- jsPDF Library -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <!-- JSZip Library -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                    },
                    colors: {
                        navy: {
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
    <style>
        @media print {
            body > *:not(#print-area) {
                display: none !important;
            }
        }
    </style>
</head>
<body class="bg-slate-50 text-slate-900 min-h-screen flex flex-col">
    <!-- Navbar -->
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div class="flex items-center gap-3">
            <a href="../../dashboard" class="p-2 -ml-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                <i class="fa-solid fa-arrow-left text-lg"></i>
            </a>
            <div>
                <h1 class="font-bold text-slate-900 leading-tight flex items-center gap-2">
                    <i class="fa-solid fa-border-all text-gold-500"></i>
                    Pas Foto Generator
                </h1>
                <p class="text-xs text-slate-500 font-medium mt-0.5">Generator cetak pas foto otomatis hemat kertas</p>
            </div>
        </div>
        <div class="flex items-center gap-2">
            <button id="btn-show-tips" class="flex items-center gap-2 px-4 py-2 bg-gold-50 hover:bg-gold-100 text-gold-700 rounded-lg transition-colors font-bold text-sm border border-gold-200">
                <i class="fa-solid fa-lightbulb"></i>
                <span class="hidden sm:inline">Tips Penggunaan</span>
            </button>
            <a href="../../dashboard" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm border border-slate-200">
                <i class="fa-solid fa-house"></i>
                <span class="hidden sm:inline">Kembali ke Hub</span>
            </a>
        </div>
    </nav>

    <!-- Main Content -->
    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 py-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            <!-- Left Column: Controls -->
            <div class="lg:col-span-6 space-y-6">
                
                <!-- Area Upload -->
                <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <h2 class="text-base font-bold text-slate-800 mb-4">1. Unggah Foto Pelanggan</h2>
                    
                    <div 
                        id="upload-area"
                        class="border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer relative"
                    >
                        <input 
                            type="file" 
                            id="file-input"
                            accept="image/png, image/jpeg"
                            multiple
                            class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        >
                        <i class="fa-solid fa-cloud-arrow-up text-4xl text-slate-400 mb-3"></i>
                        <p class="text-sm font-semibold text-slate-700">Drag & Drop foto pelanggan di sini</p>
                        <p class="text-xs text-slate-500 mt-1">atau klik untuk memilih file</p>
                    </div>
                    
                    <div id="preview-area" class="hidden flex-col gap-4 mt-4">
                        <div class="flex justify-between items-center">
                            <div>
                                <p class="text-sm font-bold text-slate-700">Daftar Wajah Pelanggan</p>
                                <p class="text-[11px] text-slate-500 mt-1">Drag ke frame atau klik Isi ke Frame.</p>
                            </div>
                            <button id="btn-auto-fill" class="text-xs font-bold bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm shrink-0">
                                <i class="fa-solid fa-wand-magic-sparkles"></i> Isi ke Frame
                            </button>
                        </div>
                        <div id="photo-list" class="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
                            <!-- Thumbnails akan dimuat dari JS -->
                        </div>
                    </div>
                </div>

                <!-- Pilih Jenis Ukuran -->
                <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <h2 class="text-base font-bold text-slate-800 mb-4">2. Pilih Jenis Ukuran</h2>
                    <select id="size-category-select" class="w-full text-sm font-semibold p-2 rounded-xl border border-slate-200 outline-none focus:border-gold-400 bg-slate-50 text-slate-700">
                        <option value="lab">Ukuran Pas Foto Lab (Standard)</option>
                        <option value="print">Ukuran Pas Foto Percetakan (Pas cm)</option>
                    </select>
                </div>

                <!-- Pilihan Paket -->
                <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <div class="flex items-center justify-between mb-4">
                        <h2 class="text-base font-bold text-slate-800">3. Pilihan Paket Cepat</h2>
                        <button id="btn-custom-pkg" class="text-xs font-bold text-gold-600 bg-gold-50 hover:bg-gold-100 px-3 py-1.5 rounded-lg transition-colors">
                            <i class="fa-solid fa-plus"></i> Paket Custom
                        </button>
                    </div>

                    <!-- Custom Pkg Form -->
                    <div id="custom-pkg-form" class="hidden mb-4 p-4 border border-slate-200 rounded-xl bg-slate-50">
                        <h3 class="text-xs font-bold text-slate-700 mb-2">Buat Paket Custom Baru</h3>
                        <div class="grid grid-cols-3 gap-3 mb-3">
                            <div>
                                <label class="block text-[10px] font-bold text-slate-500 mb-1">Jml 2x3</label>
                                <input type="number" id="pkg-2x3" value="0" min="0" class="w-full text-sm p-2 rounded-lg border border-slate-200 outline-none focus:border-gold-400">
                            </div>
                            <div>
                                <label class="block text-[10px] font-bold text-slate-500 mb-1">Jml 3x4</label>
                                <input type="number" id="pkg-3x4" value="0" min="0" class="w-full text-sm p-2 rounded-lg border border-slate-200 outline-none focus:border-gold-400">
                            </div>
                            <div>
                                <label class="block text-[10px] font-bold text-slate-500 mb-1">Jml 4x6</label>
                                <input type="number" id="pkg-4x6" value="0" min="0" class="w-full text-sm p-2 rounded-lg border border-slate-200 outline-none focus:border-gold-400">
                            </div>
                        </div>
                        <div class="flex gap-2">
                            <input type="text" id="pkg-label" placeholder="Nama Paket (opsional)" class="flex-1 text-sm p-2 rounded-lg border border-slate-200 outline-none focus:border-gold-400">
                            <button id="btn-save-pkg" class="bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-4 rounded-lg transition-colors">
                                Simpan
                            </button>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 sm:grid-cols-3 gap-3" id="quick-packages-container">
                        <!-- Dimasukkan lewat JS -->
                    </div>
                </div>

                <!-- Manual Counter & Kertas -->
                <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <div class="flex items-center justify-between mb-4">
                        <h2 class="text-base font-bold text-slate-800">4. Tambah Frame Manual & Kertas</h2>
                    </div>

                    <!-- Counters -->
                    <div class="mb-6">
                        
                        <div id="category-lab" class="space-y-3">
                            <!-- 2x3 -->
                            <div class="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50">
                                <span class="text-sm font-bold text-slate-700">Ukuran 2x3</span>
                                <div class="flex items-center gap-3">
                                    <button class="btn-count w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold" data-size="2x3" data-delta="-1">-</button>
                                    <span class="count-value w-6 text-center text-sm font-bold" data-size="2x3">0</span>
                                    <button class="btn-count w-8 h-8 rounded-lg bg-gold-400 text-navy-900 hover:bg-gold-500 flex items-center justify-center font-bold" data-size="2x3" data-delta="1">+</button>
                                </div>
                            </div>
                            <!-- 3x4 -->
                            <div class="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50">
                                <span class="text-sm font-bold text-slate-700">Ukuran 3x4</span>
                                <div class="flex items-center gap-3">
                                    <button class="btn-count w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold" data-size="3x4" data-delta="-1">-</button>
                                    <span class="count-value w-6 text-center text-sm font-bold" data-size="3x4">0</span>
                                    <button class="btn-count w-8 h-8 rounded-lg bg-gold-400 text-navy-900 hover:bg-gold-500 flex items-center justify-center font-bold" data-size="3x4" data-delta="1">+</button>
                                </div>
                            </div>
                            <!-- 4x6 -->
                            <div class="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50">
                                <span class="text-sm font-bold text-slate-700">Ukuran 4x6</span>
                                <div class="flex items-center gap-3">
                                    <button class="btn-count w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold" data-size="4x6" data-delta="-1">-</button>
                                    <span class="count-value w-6 text-center text-sm font-bold" data-size="4x6">0</span>
                                    <button class="btn-count w-8 h-8 rounded-lg bg-gold-400 text-navy-900 hover:bg-gold-500 flex items-center justify-center font-bold" data-size="4x6" data-delta="1">+</button>
                                </div>
                            </div>
                        </div>

                        <div id="category-print" class="space-y-3 hidden">
                            <!-- 2x3 cm -->
                            <div class="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50">
                                <span class="text-sm font-bold text-slate-700">Ukuran 2x3 cm</span>
                                <div class="flex items-center gap-3">
                                    <button class="btn-count w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold" data-size="2x3_print" data-delta="-1">-</button>
                                    <span class="count-value w-6 text-center text-sm font-bold" data-size="2x3_print">0</span>
                                    <button class="btn-count w-8 h-8 rounded-lg bg-gold-400 text-navy-900 hover:bg-gold-500 flex items-center justify-center font-bold" data-size="2x3_print" data-delta="1">+</button>
                                </div>
                            </div>
                            <!-- 3x4 cm -->
                            <div class="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50">
                                <span class="text-sm font-bold text-slate-700">Ukuran 3x4 cm</span>
                                <div class="flex items-center gap-3">
                                    <button class="btn-count w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold" data-size="3x4_print" data-delta="-1">-</button>
                                    <span class="count-value w-6 text-center text-sm font-bold" data-size="3x4_print">0</span>
                                    <button class="btn-count w-8 h-8 rounded-lg bg-gold-400 text-navy-900 hover:bg-gold-500 flex items-center justify-center font-bold" data-size="3x4_print" data-delta="1">+</button>
                                </div>
                            </div>
                            <!-- 4x6 cm -->
                            <div class="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50">
                                <span class="text-sm font-bold text-slate-700">Ukuran 4x6 cm</span>
                                <div class="flex items-center gap-3">
                                    <button class="btn-count w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold" data-size="4x6_print" data-delta="-1">-</button>
                                    <span class="count-value w-6 text-center text-sm font-bold" data-size="4x6_print">0</span>
                                    <button class="btn-count w-8 h-8 rounded-lg bg-gold-400 text-navy-900 hover:bg-gold-500 flex items-center justify-center font-bold" data-size="4x6_print" data-delta="1">+</button>
                                </div>
                            </div>
                        </div>

                        <!-- Custom Photo Size -->
                        <div class="flex flex-col gap-2 p-3 border border-slate-100 rounded-xl bg-slate-50 mt-3">
                            <div class="flex items-center justify-between">
                                <span class="text-sm font-bold text-slate-700">Ukuran Custom</span>
                                <div class="flex items-center gap-3">
                                    <button class="btn-count w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold" data-size="custom" data-delta="-1">-</button>
                                    <span class="count-value w-6 text-center text-sm font-bold" data-size="custom">0</span>
                                    <button class="btn-count w-8 h-8 rounded-lg bg-gold-400 text-navy-900 hover:bg-gold-500 flex items-center justify-center font-bold" data-size="custom" data-delta="1">+</button>
                                </div>
                            </div>
                            <div class="grid grid-cols-2 gap-2 mt-1">
                                <div>
                                    <label class="text-[10px] font-medium text-slate-500 block mb-1">Lebar (cm)</label>
                                    <input id="custom-photo-w" type="number" min="1" step="0.1" value="5" class="w-full bg-white border border-slate-200 text-slate-700 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-400">
                                </div>
                                <div>
                                    <label class="text-[10px] font-medium text-slate-500 block mb-1">Tinggi (cm)</label>
                                    <input id="custom-photo-h" type="number" min="1" step="0.1" value="5" class="w-full bg-white border border-slate-200 text-slate-700 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-400">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Dropdown Kertas -->
                    <div>
                        <label class="block text-sm font-semibold text-slate-700 mb-2">Pilih Ukuran Kertas</label>
                        <select 
                            id="select-paper"
                            class="w-full rounded-xl border border-slate-200 p-2.5 shadow-sm outline-none focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20 text-sm font-medium"
                        >
                            <option value="3R">3R (8.9 x 12.7 cm)</option>
                            <option value="4R">4R (10.2 x 15.2 cm)</option>
                            <option value="A6">A6 (10.5 x 14.8 cm)</option>
                            <option value="A5">A5 (14.8 x 21.0 cm)</option>
                            <option value="A4" selected>A4 (21.0 x 29.7 cm)</option>
                            <option value="custom">Custom Ukuran Sendiri</option>
                        </select>
                        <p class="text-[11px] text-slate-500 mt-2 font-medium">Sistem secara cerdas melakukan <strong>Auto-Fit</strong> agar hemat kertas.</p>
                        <div class="mt-3">
                            <label class="block text-[11px] font-bold text-slate-700 mb-1">Orientasi Kertas</label>
                            <select 
                                id="select-orientation"
                                class="w-full rounded-lg border border-slate-200 p-2 shadow-sm outline-none focus:border-gold-400 text-xs font-medium bg-slate-50"
                            >
                                <option value="portrait" selected>Potrait (Berdiri)</option>
                                <option value="landscape">Landscape (Mendatar)</option>
                            </select>
                        </div>
                        <div class="mt-3">
                            <p class="text-[10px] text-slate-500 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                                <i class="fa-solid fa-circle-info text-blue-500 mr-1"></i> 
                                <strong>Info Cetak:</strong> Jika Anda mencetak sendiri via Printer, pastikan Anda menambahkan ukuran kertas ini secara manual di <strong>Printer Properties (User Defined)</strong>. Jika Anda mencetak di Studio/Lab Foto, cukup <strong>Unduh PDF</strong>-nya saja.
                            </p>
                        </div>
                    </div>

                    <div id="custom-paper-settings" class="hidden mt-4 grid grid-cols-2 gap-3">
                        <div>
                            <label class="text-xs font-medium text-slate-500 block mb-1.5">Lebar Kertas (cm)</label>
                            <input id="custom-paper-w" type="number" min="5" max="100" step="0.1" value="21" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold-400 focus:border-gold-400" />
                        </div>
                        <div>
                            <label class="text-xs font-medium text-slate-500 block mb-1.5">Tinggi Kertas (cm)</label>
                            <input id="custom-paper-h" type="number" min="5" max="100" step="0.1" value="29.7" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold-400 focus:border-gold-400" />
                        </div>
                        <div class="col-span-2 mt-1">
                            <p class="text-[10px] text-slate-500 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                                <i class="fa-solid fa-circle-info text-blue-500 mr-1"></i> 
                                <strong>Info Cetak Custom:</strong> Pastikan Anda juga sudah mendaftarkan ukuran kertas custom ini di pengaturan <strong>Printer Properties</strong> komputer (Windows) Anda agar printer merespon ukuran ini dengan benar saat mencetak.
                            </p>
                        </div>
                    </div>
                    
                    <!-- Pengaturan Jarak (Gap) -->
                    <div class="mt-4 pt-4 border-t border-slate-100">
                        <div class="flex justify-between items-center mb-2">
                            <label class="block text-sm font-semibold text-slate-700">Jarak Potong (Gap)</label>
                            <span class="text-xs font-bold text-gold-600 bg-gold-50 px-2 py-0.5 rounded-md" id="gap-display">2 mm</span>
                        </div>
                        <input 
                            type="range" 
                            id="gap-input"
                            min="0" max="10" step="1" value="2"
                            class="w-full accent-gold-500"
                        >
                    </div>
                </div>

                <div class="flex gap-4">
                    <button 
                        id="btn-print"
                        disabled
                        class="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-4 rounded-xl font-bold text-sm transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <i class="fa-solid fa-print"></i> Cetak
                    </button>

                    <button 
                        id="btn-download-jpg"
                        disabled
                        class="flex-1 flex items-center justify-center gap-2 bg-navy-800 hover:bg-navy-900 text-white px-4 py-4 rounded-xl font-bold text-sm transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <i class="fa-solid fa-download"></i> Unduh JPG
                    </button>

                    <button 
                        id="btn-download-pdf"
                        disabled
                        class="flex-1 flex items-center justify-center gap-2 bg-gold-400 hover:bg-gold-500 text-navy-900 px-4 py-4 rounded-xl font-bold text-sm transition-all shadow-lg hover:shadow-gold-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <i class="fa-solid fa-file-pdf"></i> Unduh PDF
                    </button>
                </div>
                
            </div>

            <!-- Right Column: Live Preview -->
            <div class="lg:col-span-6 flex flex-col items-center justify-start">
                <div class="sticky top-24 w-full">
                    <div class="bg-slate-100 rounded-3xl p-6 shadow-inner border border-slate-200 min-h-[500px] flex flex-col items-center justify-center relative overflow-hidden">
                        
                        <!-- Header Preview -->
                        <div class="absolute top-4 left-0 w-full text-center px-4 z-10 pointer-events-none flex flex-col items-center gap-2">
                            <span class="inline-block bg-white px-3 py-1 rounded-full text-[10px] font-bold text-slate-600 shadow-sm border border-slate-200">
                                LIVE CANVAS &bull; KERTAS <span id="paper-display-label">4R</span>
                            </span>
                            
                            <div id="pagination-controls" class="hidden pointer-events-auto flex items-center gap-1 bg-white border border-slate-200 rounded-full px-2 py-1 shadow-sm">
                                <button id="btn-prev-page" class="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-50 flex items-center justify-center transition-colors">
                                    <i class="fa-solid fa-chevron-left text-[10px]"></i>
                                </button>
                                <span id="page-indicator" class="text-[10px] font-bold text-slate-700 w-8 text-center">1/1</span>
                                <button id="btn-next-page" class="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-50 flex items-center justify-center transition-colors">
                                    <i class="fa-solid fa-chevron-right text-[10px]"></i>
                                </button>
                            </div>
                        </div>

                        <!-- Warning -->
                        <div id="warning-message" class="hidden absolute top-14 left-4 right-4 bg-red-100 text-red-700 text-xs font-bold p-3 rounded-lg flex gap-2 items-center z-10 shadow-sm">
                            <i class="fa-solid fa-triangle-exclamation w-4 h-4 shrink-0 mt-0.5"></i>
                            <span id="warning-text"></span>
                        </div>

                        <!-- Wrapper untuk efek kertas shadow & drag drop -->
                        <div id="canvas-dropzone" class="mt-8 relative w-full max-w-full flex justify-center group border-4 border-transparent transition-colors rounded-xl">
                            <canvas 
                                id="preview-canvas"
                                class="bg-white shadow-[0_0_30px_rgba(0,0,0,0.1)] transition-all duration-300 max-w-full max-h-[600px] object-contain"
                            ></canvas>
                            
                            <!-- Drop overlay info -->
                            <div id="canvas-drop-overlay" class="absolute inset-0 bg-blue-500/10 backdrop-blur-sm rounded-xl border-2 border-dashed border-blue-500 hidden items-center justify-center pointer-events-none">
                                <div class="bg-white p-4 rounded-xl shadow-lg text-center">
                                    <i class="fa-solid fa-download text-blue-500 text-3xl mb-2"></i>
                                    <p class="text-blue-800 font-bold text-sm">Drop foto ke kanvas</p>
                                </div>
                            </div>
                        </div>



                    </div>
                </div>
            </div>

        </div>
    </main>

    <!-- HIDDEN PRINT AREA -->
    <div id="print-area" class="hidden print-only absolute top-0 left-0 w-full h-full m-0 p-0 flex justify-center bg-white">
        <!-- Akan diisi oleh JS -->
    </div>

    <!-- TIPS MODAL -->
    <div id="tips-modal" class="fixed inset-0 z-50 hidden items-center justify-center">
        <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" id="tips-modal-backdrop"></div>
        <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 mx-4 transform transition-all">
            <div class="flex items-center justify-between mb-4 pb-4 border-b border-slate-100">
                <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <i class="fa-solid fa-lightbulb text-gold-500"></i> Tips Penggunaan
                </h3>
                <button id="btn-close-tips" class="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors">
                    <i class="fa-solid fa-times"></i>
                </button>
            </div>
            <div class="space-y-4 text-sm text-slate-600">
                <p>Fitur <strong>Live Canvas</strong> di sebelah kanan bersifat interaktif. Anda bisa langsung memanipulasi foto di dalam kanvas tersebut sebelum dicetak.</p>
                <div class="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                    <div class="flex gap-3 items-start">
                        <i class="fa-solid fa-hand-pointer text-slate-400 mt-1"></i>
                        <div>
                            <strong class="text-slate-800 block">Geser (Drag & Drop)</strong>
                            <p class="text-xs">Klik dan tahan pada pas foto untuk menggeser posisinya (ke atas/bawah/samping) agar wajah pas di tengah.</p>
                        </div>
                    </div>
                    <div class="flex gap-3 items-start">
                        <i class="fa-solid fa-magnifying-glass text-slate-400 mt-1"></i>
                        <div>
                            <strong class="text-slate-800 block">Scroll Mouse (Zoom)</strong>
                            <p class="text-xs">Gunakan scroll pada mouse (scroll atas/bawah) untuk memperbesar atau memperkecil foto di dalam bingkainya.</p>
                        </div>
                    </div>
                    <div class="flex gap-3 items-start">
                        <i class="fa-solid fa-rotate-right text-slate-400 mt-1"></i>
                        <div>
                            <strong class="text-slate-800 block">Klik Ganda (Double Click)</strong>
                            <p class="text-xs">Klik dua kali secara cepat pada foto untuk memutarnya sebanyak 90 derajat (berguna jika foto aslinya miring/landscape).</p>
                        </div>
                    </div>
                </div>
                <p class="text-xs text-slate-500 mt-4 leading-relaxed"><i class="fa-solid fa-circle-info text-blue-500"></i> Jika Anda ingin menghapus foto dari bingkai, Anda bisa mengklik tombol 'X' (silang) pada gambar di daftar wajah sebelah kiri.</p>
            </div>
            <div class="mt-6 pt-4 border-t border-slate-100 flex justify-end">
                <button id="btn-understand-tips" class="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-sm transition-colors">
                    Saya Mengerti
                </button>
            </div>
        </div>
    </div>

    <script>
        // Simple Modal Logic
        const btnShowTips = document.getElementById('btn-show-tips');
        const btnCloseTips = document.getElementById('btn-close-tips');
        const btnUnderstandTips = document.getElementById('btn-understand-tips');
        const tipsModal = document.getElementById('tips-modal');
        const tipsBackdrop = document.getElementById('tips-modal-backdrop');

        function toggleTipsModal() {
            if(tipsModal.classList.contains('hidden')) {
                tipsModal.classList.remove('hidden');
                tipsModal.classList.add('flex');
            } else {
                tipsModal.classList.add('hidden');
                tipsModal.classList.remove('flex');
            }
        }

        if(btnShowTips) btnShowTips.addEventListener('click', toggleTipsModal);
        if(btnCloseTips) btnCloseTips.addEventListener('click', toggleTipsModal);
        if(btnUnderstandTips) btnUnderstandTips.addEventListener('click', toggleTipsModal);
        if(tipsBackdrop) tipsBackdrop.addEventListener('click', toggleTipsModal);
    </script>

    <script src="script.js?v=<?= time() ?>"></script>
</body>
</html>

