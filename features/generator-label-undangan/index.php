<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generator Label Undangan - CetakPro</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                        serif: ['Times New Roman', 'serif'],
                        mono: ['Courier New', 'monospace'],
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
    <!-- SheetJS for parsing excel -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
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
                    <i class="fa-solid fa-file-excel text-gold-500"></i>
                    Label Undangan
                </h1>
                <p class="text-xs text-slate-500 font-medium mt-0.5">Generator otomatis cetak label nama Tom & Jerry</p>
            </div>
        </div>
        <div class="flex items-center gap-2">
            <button id="btn-open-guide" class="flex items-center gap-2 px-4 py-2 bg-sky-100 hover:bg-sky-200 text-sky-700 rounded-lg transition-colors font-semibold text-sm shadow-sm">
                <i class="fa-solid fa-circle-info"></i>
                <span class="hidden sm:inline">Panduan</span>
            </button>
            <a href="../../dashboard" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm">
                <i class="fa-solid fa-house"></i>
                <span class="hidden sm:inline">Kembali ke Hub</span>
            </a>
        </div>
    </nav>

    <!-- Main Content -->
    <div id="app" class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 no-print">
        
        <!-- (Panduan dipindah ke Popup) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            <!-- Left Column: Controls -->
            <div class="lg:col-span-4 space-y-6">
                
                <!-- 1. Area Upload -->
                <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <h2 class="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <span class="w-6 h-6 rounded-full bg-navy-100 text-navy-700 flex items-center justify-center text-xs">1</span>
                        Data Tamu (Excel/CSV)
                    </h2>
                    
                    <div id="upload-zone" class="border-2 border-dashed border-navy-200 rounded-xl p-4 flex flex-col items-center justify-center bg-navy-50 hover:bg-navy-100 transition-colors cursor-pointer relative">
                        <input type="file" id="excel-upload" accept=".xlsx, .xls, .csv" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer">
                        <div class="flex items-center gap-3 mb-2">
                            <i class="fa-solid fa-cloud-arrow-up text-2xl text-navy-400"></i>
                            <div class="text-left">
                                <p class="text-sm font-semibold text-slate-700">Tarik & Lepas file di sini</p>
                                <p class="text-[10px] text-slate-500">atau klik untuk memilih file Excel/CSV</p>
                            </div>
                        </div>
                        
                        <div class="mt-2 pt-3 border-t border-navy-100 w-full flex flex-col items-center gap-1.5 relative z-10">
                            <p class="text-[9px] text-navy-600 font-medium bg-navy-100 py-1 px-2 rounded text-center inline-block">
                                Format: Nama (Kolom A) & Keterangan (Kolom B)
                            </p>
                            <button id="btn-download-template" class="text-[10px] font-bold text-gold-600 hover:text-gold-700 underline px-2 py-0.5 rounded-lg transition-colors cursor-pointer relative z-20">
                                Download Template (.csv)
                            </button>
                        </div>
                    </div>

                    <div id="file-info" class="flex items-center justify-between p-4 border border-green-200 rounded-xl bg-green-50 mt-4 hidden">
                        <div class="flex items-center gap-3 overflow-hidden">
                            <div class="w-10 h-10 rounded-lg bg-green-100 text-green-600 flex items-center justify-center shrink-0">
                                <i class="fa-solid fa-file-lines text-lg"></i>
                            </div>
                            <div class="min-w-0">
                                <p id="file-name" class="text-sm font-bold text-slate-700 truncate">Nama File</p>
                                <p id="file-count" class="text-xs text-green-600 font-medium mt-0.5">0 Data Tamu Ditemukan</p>
                            </div>
                        </div>
                        <button id="btn-remove-file" class="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0">
                            <i class="fa-solid fa-xmark text-lg"></i>
                        </button>
                    </div>
                </div>

                <!-- 2. Konfigurasi Label & Tipografi -->
                <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <h2 class="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <span class="w-6 h-6 rounded-full bg-navy-100 text-navy-700 flex items-center justify-center text-xs">2</span>
                        Konfigurasi Label
                    </h2>

                    <div class="mb-5">
                        <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Tipe Stiker Tom & Jerry</label>
                        <div class="grid grid-cols-2 gap-3" id="label-type-buttons">
                            <!-- Tombol disisipkan via JS -->
                        </div>
                    </div>

                    <div class="space-y-4 pt-4 border-t border-slate-100">
                        <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                            <i class="fa-solid fa-font text-gold-500"></i> Tipografi Teks
                        </label>
                        
                        <select id="select-font" class="w-full rounded-xl border-slate-200 shadow-sm focus:border-gold-400 text-sm p-2 bg-slate-50 border">
                            <option value="'Inter', sans-serif">Sans Serif (Arial/Inter)</option>
                            <option value="'Times New Roman', serif">Serif (Times New Roman)</option>
                            <option value="'Courier New', monospace">Monospace (Courier)</option>
                        </select>

                        <div class="flex items-center gap-4">
                            <div class="flex-1">
                                <label class="block text-[11px] font-semibold text-slate-600 mb-1">Ukuran Font (pt)</label>
                                <input id="input-font-size" type="number" value="12" class="w-full rounded-xl border-slate-200 shadow-sm focus:border-gold-400 text-sm py-2 px-3 border bg-slate-50" min="8" max="24">
                            </div>
                            <div class="flex items-center gap-2 pt-4">
                                <button id="btn-bold" class="w-9 h-9 rounded-lg border font-serif font-bold transition-colors bg-navy-800 border-navy-800 text-white">B</button>
                                <button id="btn-italic" class="w-9 h-9 rounded-lg border font-serif italic transition-colors bg-white text-slate-600">I</button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 3. Kalibrasi Margin -->
                <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <h2 class="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <span class="w-6 h-6 rounded-full bg-navy-100 text-navy-700 flex items-center justify-center text-xs">3</span>
                        Kalibrasi Margin (mm)
                    </h2>
                    <p class="text-xs text-slate-500 mb-4 leading-relaxed">Sistem sudah mengunci ukuran kertas 100% akurat. Anda hanya perlu menggeser margin ini JIKA kertas di printer Anda miring sedikit.</p>

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Top Margin (mm)</label>
                            <input id="input-margin-top" type="number" value="0" class="w-full rounded-xl border-slate-200 text-sm py-2 px-3 border bg-slate-50" step="1">
                        </div>
                        <div>
                            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Left Margin (mm)</label>
                            <input id="input-margin-left" type="number" value="0" class="w-full rounded-xl border-slate-200 text-sm py-2 px-3 border bg-slate-50" step="1">
                        </div>
                    </div>
                </div>

                <!-- Tombol Action -->
                <div class="pt-4 border-t border-slate-100">
                    <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-center relative"><span class="bg-white px-2 relative z-10">Opsi Cetak & Ekspor</span><span class="absolute left-0 top-1/2 w-full h-px bg-slate-100"></span></p>
                    <button id="btn-print" class="w-full flex items-center justify-center gap-2 bg-navy-800 hover:bg-navy-900 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-lg mb-2">
                        <i class="fa-solid fa-print"></i>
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

            <!-- Right Column: Live Preview -->
            <div class="lg:col-span-8 flex flex-col items-center justify-start relative">
                <div class="sticky top-8 w-full">
                    <div class="bg-slate-200/50 rounded-3xl p-6 shadow-inner min-h-[500px] max-h-[85vh] flex flex-col items-center justify-start overflow-auto custom-scrollbar">
                        
                        <div class="w-full text-center mb-6 shrink-0">
                            <span id="preview-badge" class="inline-block bg-white px-3 py-1 rounded-full text-[10px] font-bold text-slate-600 shadow-sm border border-slate-200 uppercase tracking-wide">
                                Live Preview: T&J 103 • Menampilkan 1 Lembar
                            </span>
                        </div>

                        <div id="preview-sheets-container" class="space-y-6 w-full flex flex-col items-center pb-8">
                            <!-- Sheets disisipkan via JS -->
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- HIDDEN PRINT AREA -->
    <div id="print-area" class="hidden print-only bg-white">
        <!-- Akan diisi oleh JS -->
    </div>

    <!-- Modal Panduan -->
    <div id="guide-modal" class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden transform scale-95 opacity-0 transition-all duration-200" id="guide-modal-content">
            <div class="bg-sky-50 px-6 py-4 border-b border-sky-100 flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 bg-sky-200 text-sky-700 rounded-full flex items-center justify-center">
                        <i class="fa-solid fa-circle-info"></i>
                    </div>
                    <h3 class="text-sky-800 font-bold text-base">PANDUAN PENGGUNAAN & MENCETAK</h3>
                </div>
                <button id="btn-close-guide" class="text-slate-400 hover:text-slate-600 hover:bg-white rounded-lg w-8 h-8 flex items-center justify-center transition-colors">
                    <i class="fa-solid fa-xmark text-lg"></i>
                </button>
            </div>
            <div class="p-6">
                <ul class="text-[13px] text-slate-700 list-decimal list-inside space-y-3 leading-relaxed font-medium">
                    <li>Klik tombol <strong class="text-gold-600">Download Template Sample</strong> di kotak nomor 1 untuk mendapatkan format Excel yang benar.</li>
                    <li>Pada kotak dialog Print browser Anda, pastikan opsi <strong class="text-slate-900">Scale (Skala)</strong> diatur ke <strong class="text-slate-900">Default / 100% / Actual Size</strong>. JANGAN pilih "Fit to Page" karena akan menyusutkan stiker.</li>
                    <li>Hapus centang pada opsi <strong class="text-slate-900">Headers and Footers</strong> agar URL website dan nomor halaman tidak ikut tercetak.</li>
                    <li>Pastikan <strong class="text-slate-900">Paper Size (Ukuran Kertas)</strong> di pengaturan printer sudah benar (biasanya A4 atau kustom sesuai label).</li>
                    <li>Gunakan opsi <strong class="text-slate-900">Kalibrasi Margin</strong> (Kotak nomor 3) <strong class="text-rose-500">HANYA JIKA</strong> tarikan kertas printer Anda agak miring dan meleset beberapa milimeter.</li>
                </ul>
                <div class="mt-8">
                    <button id="btn-understand-guide" class="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-sky-600/20 transition-colors">
                        Saya Mengerti
                    </button>
                </div>
            </div>
        </div>
    </div>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>

