<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Layout Cetak Nota</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <!-- jsPDF Library -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <!-- html2canvas -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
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
                    <i class="fa-solid fa-file-invoice text-blue-500"></i>
                    Layout Cetak Nota
                </h1>
                <p class="text-xs text-slate-500 font-medium mt-0.5">Generator layout nota/bon/faktur siap cetak</p>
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
            <div class="lg:col-span-5 space-y-6">
                
                <!-- Area Upload -->
                <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <h2 class="text-base font-bold text-slate-800 mb-4">1. Unggah Desain Nota</h2>
                    
                    <div 
                        id="upload-area"
                        class="border-2 border-dashed border-slate-200 rounded-xl p-4 sm:p-8 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer relative"
                    >
                        <input 
                            type="file" 
                            id="file-input"
                            accept="image/png, image/jpeg"
                            class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        >
                        <i class="fa-solid fa-cloud-arrow-up text-4xl text-slate-400 mb-3"></i>
                        <p class="text-sm font-semibold text-slate-700">Drag & Drop desain nota di sini</p>
                        <p class="text-xs text-slate-500 mt-1">atau klik untuk memilih file JPG/PNG</p>
                    </div>
                    
                    <div id="preview-area" class="hidden flex-col gap-4 mt-4">
                        <div class="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <div class="flex items-center gap-3">
                                <img id="thumbnail-img" class="w-12 h-12 object-cover rounded shadow-sm">
                                <div>
                                    <p class="text-sm font-bold text-slate-700">Desain Nota Aktif</p>
                                    <p class="text-[11px] text-slate-500 mt-1">Klik tombol ganti untuk merubah</p>
                                </div>
                            </div>
                            <button id="btn-change-image" class="text-xs font-bold bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg transition-colors shadow-sm">
                                Ganti
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Custom Size -->
                <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <h2 class="text-base font-bold text-slate-800 mb-4">2. Spesifikasi Tata Letak</h2>
                    
                    <div>
                        <label class="block text-sm font-semibold text-slate-700 mb-2">Pilih Ukuran Potong Folio</label>
                        <select 
                            id="select-layout"
                            class="w-full rounded-xl border border-slate-200 p-2.5 shadow-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 text-sm font-medium bg-slate-50 focus:bg-white"
                        >
                            <option value="1">1 Folio (21x32 cm)</option>
                            <option value="1/2H" selected>1/2 Folio Horizontal (21x16 cm)</option>
                            <option value="1/2V">1/2 Folio Vertikal (10.5x32 cm)</option>
                            <option value="1/3H">1/3 Folio Horizontal (21x10.6 cm)</option>
                            <option value="1/3V">1/3 Folio Vertikal (10.5x21 cm)</option>
                            <option value="1/4A">1/4 Folio Vertikal (10.5x16 cm)</option>
                            <option value="1/4B">1/4 Folio Horizontal (21x8 cm)</option>
                            <option value="1/6">1/6 Folio Persegi (10.5x10.6 cm)</option>
                            <option value="1/8">1/8 Folio (10.5x8 cm)</option>
                            <option value="1/10">1/10 Folio (10.5x6.4 cm)</option>
                        </select>
                        <p class="text-[11px] text-slate-500 mt-2 font-medium">Ukuran dasar kertas yang digunakan adalah Folio (F4) 21 x 32 cm.</p>
                    </div>

                    <div class="mt-4 pt-4 border-t border-slate-100">
                        <div class="flex justify-between items-center mb-2">
                            <label class="block text-sm font-semibold text-slate-700">Skala Desain (Zoom/Pan dicanvas)</label>
                        </div>
                        <p class="text-[11px] text-slate-500 mb-3 font-medium">Drag gambar di kanvas untuk menggeser. Gunakan slider ini untuk memperbesar/memperkecil agar pas dengan garis batas.</p>
                        <input 
                            type="range" 
                            id="scale-input"
                            min="0.5" max="2" step="0.05" value="1"
                            class="w-full accent-blue-500"
                        >
                    </div>

                    <label class="flex items-center gap-2 cursor-pointer group mt-4 pt-4 border-t border-slate-100">
                        <input type="checkbox" id="show-crop-marks" checked class="w-4 h-4 text-blue-500 rounded focus:ring-blue-400">
                        <span class="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">Tampilkan Garis Panduan / Potong</span>
                    </label>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
                    <button 
                        id="btn-print"
                        disabled
                        class="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-3 rounded-xl font-bold text-sm transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <i class="fa-solid fa-print"></i> Cetak
                    </button>

                    <button 
                        id="btn-download-jpg"
                        disabled
                        class="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-xl font-bold text-sm transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <i class="fa-solid fa-image"></i> Simpan JPG
                    </button>

                    <button 
                        id="btn-download-pdf"
                        disabled
                        class="flex-1 flex items-center justify-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-4 py-3 rounded-xl font-bold text-sm transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <i class="fa-solid fa-file-pdf"></i> Simpan PDF
                    </button>
                </div>
                
            </div>

            <!-- Right Column: Live Preview -->
            <div class="lg:col-span-7 flex flex-col items-center justify-start">
                <div class="sticky top-24 w-full">
                    <div class="bg-slate-100 rounded-3xl p-4 sm:p-6 shadow-inner border border-slate-200 min-h-[400px] flex flex-col items-center justify-center relative overflow-hidden">
                        
                        <!-- Header Preview -->
                        <div class="absolute top-4 left-0 w-full text-center px-4 z-10 pointer-events-none">
                            <span class="inline-block bg-white px-3 py-1 rounded-full text-[10px] font-bold text-slate-600 shadow-sm border border-slate-200">
                                LIVE CANVAS PREVIEW &bull; KERTAS FOLIO (21x32 cm)
                            </span>
                        </div>

                        <!-- Canvas Wrapper -->
                        <div id="canvas-wrapper" class="mt-8 relative flex justify-center w-full max-w-full">
                            <canvas 
                                id="preview-canvas"
                                class="bg-white shadow-[0_0_30px_rgba(0,0,0,0.1)] max-w-full object-contain cursor-grab active:cursor-grabbing"
                            ></canvas>
                        </div>
                        
                    </div>
                </div>
            </div>

        </div>
    </main>
    <!-- Hidden Print Area -->
    <div id="print-area" class="hidden"></div>
    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>
