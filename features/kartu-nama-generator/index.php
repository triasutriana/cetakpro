<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kartu Nama Generator</title>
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
                    <i class="fa-solid fa-address-card text-gold-500"></i>
                    Kartu Nama Generator
                </h1>
                <p class="text-xs text-slate-500 font-medium mt-0.5">Layouting desain custom size drag & drop</p>
            </div>
        </div>
        <a href="../../dashboard" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm">
            <i class="fa-solid fa-house"></i>
            <span class="hidden sm:inline">Kembali ke Hub</span>
        </a>
    </nav>

    <!-- Main Content -->
    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 py-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            <!-- Left Column: Controls -->
            <div class="lg:col-span-6 space-y-6">
                
                <!-- Area Upload -->
                <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <h2 class="text-base font-bold text-slate-800 mb-4">1. Unggah Desain Kartu Nama</h2>
                    
                    <div 
                        id="upload-area"
                        class="border-2 border-dashed border-slate-200 rounded-xl p-4 sm:p-8 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer relative"
                    >
                        <input 
                            type="file" 
                            id="file-input"
                            accept="image/png, image/jpeg"
                            multiple
                            class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        >
                        <i class="fa-solid fa-cloud-arrow-up text-4xl text-slate-400 mb-3"></i>
                        <p class="text-sm font-semibold text-slate-700">Drag & Drop desain di sini</p>
                        <p class="text-xs text-slate-500 mt-1">atau klik untuk memilih file</p>
                    </div>
                    
                    <div id="preview-area" class="hidden flex-col gap-4 mt-4">
                        <div class="flex justify-between items-center">
                            <div>
                                <p class="text-sm font-bold text-slate-700">Galeri Desain</p>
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

                <!-- Custom Size -->
                <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <h2 class="text-base font-bold text-slate-800 mb-4">2. Ukuran Frame & Jumlah</h2>
                    
                    <div class="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <label class="block text-xs font-bold text-slate-500 mb-1">Lebar (cm)</label>
                            <input type="number" id="input-width" value="9.0" step="0.1" class="w-full rounded-xl border border-slate-200 p-2.5 shadow-sm outline-none focus:border-gold-400 font-bold text-sm">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-500 mb-1">Tinggi (cm)</label>
                            <input type="number" id="input-height" value="5.5" step="0.1" class="w-full rounded-xl border border-slate-200 p-2.5 shadow-sm outline-none focus:border-gold-400 font-bold text-sm">
                        </div>
                    </div>

                    <div class="flex items-center justify-between p-4 border border-slate-100 rounded-xl bg-slate-50 mb-4">
                        <span class="text-sm font-bold text-slate-700">Jumlah Frame</span>
                        <div class="flex items-center gap-3">
                            <button class="btn-count w-10 h-10 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold text-lg" data-delta="-1">-</button>
                            <span class="count-value w-8 text-center text-lg font-bold" id="frame-count">0</span>
                            <button class="btn-count w-10 h-10 rounded-lg bg-gold-400 text-navy-900 hover:bg-gold-500 flex items-center justify-center font-bold text-lg" data-delta="1">+</button>
                        </div>
                    </div>

                    <label class="flex items-center gap-2 cursor-pointer group">
                        <input type="checkbox" id="auto-rotate" checked class="w-4 h-4 text-gold-500 rounded focus:ring-gold-400">
                        <span class="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">Izinkan rotasi otomatis 90&deg; (Auto-Rotate) untuk hemat kertas</span>
                    </label>
                </div>

                <!-- Manual Counter & Kertas -->
                <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <div class="flex items-center justify-between mb-4">
                        <h2 class="text-base font-bold text-slate-800">3. Kertas & Jarak</h2>
                    </div>

                    <!-- Dropdown Kertas -->
                    <div>
                        <label class="block text-sm font-semibold text-slate-700 mb-2">Pilih Ukuran Kertas Cetak</label>
                        <select 
                            id="select-paper"
                            class="w-full rounded-xl border border-slate-200 p-2.5 shadow-sm outline-none focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20 text-sm font-medium"
                        >
                            <option value="PVC">PVC Sheet (20.0 x 30.0 cm)</option>
                            <option value="A5">A5 (14.8 x 21.0 cm)</option>
                            <option value="A4" selected>A4 (21.0 x 29.7 cm)</option>
                            <option value="A3">A3 (29.7 x 42.0 cm)</option>
                            <option value="A3+">A3+ (32.0 x 48.0 cm)</option>
                            <option value="custom">Custom Ukuran Sendiri</option>
                        </select>
                        <p class="text-[11px] text-slate-500 mt-2 font-medium">Sistem secara otomatis menyesuaikan grid dengan ukuran kertas.</p>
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
                    </div>
                    
                    <!-- Pengaturan Jarak (Gap) -->
                    <div class="mt-4 pt-4 border-t border-slate-100">
                        <div class="flex justify-between items-center mb-2">
                            <label class="block text-sm font-semibold text-slate-700">Jarak Potong (Gap)</label>
                            <span class="text-xs font-bold text-gold-600 bg-gold-50 px-2 py-0.5 rounded-md" id="gap-display">0 mm</span>
                        </div>
                        <input 
                            type="range" 
                            id="gap-input"
                            min="0" max="10" step="1" value="0"
                            class="w-full accent-gold-500"
                        >
                    </div>

                    <!-- Toggle Garis Potong -->
                    <label class="flex items-center gap-2 cursor-pointer group mt-4 pt-4 border-t border-slate-100">
                        <input type="checkbox" id="show-crop-marks" class="w-4 h-4 text-gold-500 rounded focus:ring-gold-400">
                        <span class="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">Tampilkan Garis Potong (Crop Marks)</span>
                    </label>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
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
                    <div class="bg-slate-100 rounded-3xl p-4 sm:p-6 shadow-inner border border-slate-200 min-h-[300px] sm:min-h-[500px] flex flex-col items-center justify-center relative overflow-hidden">
                        
                        <!-- Header Preview -->
                        <div class="absolute top-4 left-0 w-full text-center px-4 flex flex-col items-center gap-2 z-10 pointer-events-none">
                            <span class="inline-block bg-white px-3 py-1 rounded-full text-[10px] font-bold text-slate-600 shadow-sm border border-slate-200">
                                LIVE CANVAS PREVIEW &bull; KERTAS <span id="paper-display-label">A4</span>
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
                                    <p class="text-blue-800 font-bold text-sm">Drop desain ke kanvas</p>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

        </div>
    </main>
    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>

