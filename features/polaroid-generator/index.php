<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generator Foto Polaroid - CetakPro</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;600&family=Pacifico&family=Permanent+Marker&display=swap" rel="stylesheet" id="polaroid-gfonts">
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
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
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
                    <i class="fa-solid fa-images text-blue-500"></i>
                    Generator Foto Polaroid
                </h1>
                <p class="text-xs text-slate-500 font-medium mt-0.5">Otomatis menghitung layout & generate PDF siap cetak</p>
            </div>
        </div>
        <div class="flex items-center gap-3">
            <button id="btn-info" class="flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors font-medium text-sm border border-blue-200">
                <i class="fa-solid fa-circle-info"></i>
                <span class="hidden sm:inline">Panduan Penggunaan</span>
            </button>
            <a href="../../dashboard" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm">
                <i class="fa-solid fa-house"></i>
                <span class="hidden sm:inline">Kembali ke Hub</span>
            </a>
        </div>
    </nav>

    <!-- Main Content -->
    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 pt-4 pb-8">
        
        <!-- Header -->
        <div class="text-center mb-4">
            <h1 class="text-2xl font-extrabold text-slate-800 mb-1 tracking-tight">
                Generator Foto Polaroid
            </h1>
            <p class="text-slate-500 max-w-xl mx-auto text-xs">
                Upload banyak foto sekaligus, atur caption per foto, pilih ukuran kertas &amp; style polaroid — sistem otomatis menghitung layout dan generate PDF siap cetak.
            </p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            <!-- LEFT PANEL (Controls) -->
            <div class="lg:col-span-5 xl:col-span-4 space-y-5">

                <!-- Drag & Drop Upload Zone -->
                <div
                    id="drop-zone"
                    class="border-2 border-dashed rounded-2xl p-4 flex flex-row items-center justify-center gap-4 cursor-pointer transition-all duration-200 bg-white border-slate-300 hover:border-blue-400 hover:bg-slate-50"
                >
                    <div id="drop-icon-bg" class="w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-slate-100 shrink-0">
                        <i id="drop-icon" class="fa-solid fa-cloud-arrow-up text-lg transition-all text-slate-400"></i>
                    </div>
                    <div class="text-left">
                        <p class="text-slate-700 font-semibold text-sm">Seret &amp; Lepas Foto ke Sini (atau klik)</p>
                        <p class="text-slate-400 text-[10px] mt-0.5">Mendukung multi-file JPG, PNG, WEBP</p>
                    </div>
                    <input id="file-input" type="file" accept="image/*" multiple class="hidden" />
                </div>

                <!-- Photo List Container -->
                <div id="photo-list-container" class="hidden space-y-2">
                    <div class="flex items-center justify-between px-1">
                        <span id="photo-count-label" class="text-xs font-bold text-slate-500 uppercase tracking-wider">
                            0 Foto Diunggah
                        </span>
                        <span id="sheet-capacity-label" class="text-xs text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                            0 muat/lembar
                        </span>
                    </div>

                    <div id="photos-wrapper" class="max-h-72 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                        <!-- Dimasukkan lewat JS -->
                    </div>
                </div>

                <!-- Polaroid Style -->
                <div class="bg-white border border-slate-200 shadow-sm rounded-2xl p-5">
                    <h3 class="text-sm font-bold text-slate-800 mb-4">Ukuran &amp; Style Polaroid</h3>
                    <select id="polaroid-style" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer">
                        <option value="instax-mini">Instax Mini (5.4 × 8.6 cm)</option>
                        <option value="potrait">Potrait (8.9 × 12.7 cm)</option>
                        <option value="landscape">Landscape (12.7 × 8.9 cm)</option>
                        <option value="square">Square (9 × 9 cm)</option>
                        <option value="photo-card" selected>Photo Card (6 × 9 cm)</option>
                        <option value="photo-mini">Photo Mini (5 × 7.5 cm)</option>
                        <option value="custom">Custom Ukuran Sendiri</option>
                    </select>

                    <div id="custom-polaroid-settings" class="hidden mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
                        <div>
                            <label class="text-xs font-medium text-slate-500 block mb-1.5">Lebar Kertas (cm)</label>
                            <input id="custom-pol-w" type="number" min="2" max="30" step="0.1" value="6" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label class="text-xs font-medium text-slate-500 block mb-1.5">Tinggi Kertas (cm)</label>
                            <input id="custom-pol-h" type="number" min="2" max="30" step="0.1" value="9" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label class="text-xs font-medium text-slate-500 block mb-1.5">Lebar Foto (cm)</label>
                            <input id="custom-ph-w" type="number" min="1" max="30" step="0.1" value="5" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label class="text-xs font-medium text-slate-500 block mb-1.5">Tinggi Foto (cm)</label>
                            <input id="custom-ph-h" type="number" min="1" max="30" step="0.1" value="6.5" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                    </div>
                </div>

                <!-- Caption Font -->
                <div class="bg-white border border-slate-200 shadow-sm rounded-2xl p-5">
                    <h3 class="text-sm font-bold text-slate-800 mb-3">Font Caption</h3>
                    <select id="caption-font" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer">
                        <option value="Caveat">Caveat – Tulisan Tangan</option>
                        <option value="Pacifico">Pacifico – Rounded</option>
                        <option value="Permanent Marker">Permanent Marker – Spidol</option>
                        <option value="sans-serif">Sans-Serif – Modern Bersih</option>
                    </select>
                    <!-- Preview font -->
                    <p id="font-preview" style="font-family: Caveat, sans-serif;" class="text-center text-slate-400 text-base mt-4 py-3 border-t border-slate-100 italic">
                        Contoh tulisan polaroid...
                    </p>
                </div>

                <!-- Paper Settings -->
                <div class="bg-white border border-slate-200 shadow-sm rounded-2xl p-5">
                    <h3 class="text-sm font-bold text-slate-800 mb-4">Pengaturan Kertas</h3>

                    <!-- Paper size dropdown -->
                    <label class="text-xs font-medium text-slate-500 block mb-1.5">Ukuran Kertas</label>
                    <select id="paper-size" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 mb-4 cursor-pointer">
                        <option value="3R">3R (8.9 × 12.7 cm)</option>
                        <option value="4R">4R (10.2 × 15.2 cm)</option>
                        <option value="A6">A6 (10.5 × 14.8 cm)</option>
                        <option value="A5">A5 (14.8 × 21.0 cm)</option>
                        <option value="a4" selected>A4 (21.0 × 29.7 cm)</option>
                        <option value="a3plus">A3+ (32.9 × 48.3 cm)</option>
                        <option value="custom">Custom Ukuran Sendiri</option>
                    </select>

                    <div id="custom-paper-settings" class="hidden mb-4 grid grid-cols-2 gap-3">
                        <div>
                            <label class="text-xs font-medium text-slate-500 block mb-1.5">Lebar (cm)</label>
                            <input id="custom-paper-w" type="number" min="5" max="100" step="0.1" value="21" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label class="text-xs font-medium text-slate-500 block mb-1.5">Tinggi (cm)</label>
                            <input id="custom-paper-h" type="number" min="5" max="100" step="0.1" value="29.7" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                    </div>

                    <!-- Margin input -->
                    <label class="text-xs font-medium text-slate-500 block mb-1.5">Margin Kertas (cm)</label>
                    <input id="paper-margin" type="number" min="0" max="5" step="0.5" value="1" class="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500" />

                    <!-- Estimation info box -->
                    <div class="mt-5 bg-blue-50 border border-blue-100 rounded-xl p-3.5 space-y-2">
                        <div class="flex items-center gap-2">
                            <i class="fa-solid fa-circle-info text-blue-500"></i>
                            <span class="text-xs font-bold text-blue-700">Estimasi Kebutuhan Kertas</span>
                        </div>
                        <div class="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs pl-6">
                            <span class="text-slate-500">Muat per Lembar:</span>
                            <span id="est-per-sheet" class="text-blue-700 font-bold">0 polaroid (0×0)</span>
                            <span class="text-slate-500">Jumlah Foto:</span>
                            <span id="est-total-photos" class="text-slate-700 font-semibold">0 foto</span>
                            <span class="text-slate-500">Total Lembar:</span>
                            <span id="est-total-sheets" class="font-bold text-slate-400">—</span>
                        </div>
                    </div>
                </div>

            </div>

            <!-- RIGHT PANEL: Canvas Preview + Generate Button -->
            <div class="lg:col-span-7 xl:col-span-8 flex flex-col gap-5 min-w-0">

                <!-- Canvas header -->
                <div class="flex items-center justify-between">
                    <div>
                        <h2 class="text-base font-bold text-slate-800">Live Preview Layout</h2>
                        <p id="canvas-subtitle" class="text-xs text-slate-500 mt-0.5">Menampilkan 0 dari 0 foto pada Halaman 1</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <div id="pagination-controls" class="hidden flex items-center gap-1">
                            <button id="btn-prev-page" class="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 flex items-center justify-center transition-colors">
                                <i class="fa-solid fa-chevron-left text-[10px]"></i>
                            </button>
                            <span id="page-indicator" class="text-xs font-bold text-slate-700 w-8 text-center">1/1</span>
                            <button id="btn-next-page" class="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 flex items-center justify-center transition-colors">
                                <i class="fa-solid fa-chevron-right text-[10px]"></i>
                            </button>
                        </div>
                        <div id="canvas-paper-label" class="text-xs font-medium text-slate-500 bg-white border border-slate-200 shadow-sm rounded-lg px-3 py-1.5">
                            A4 · Instax Mini
                        </div>
                    </div>
                </div>

                <!-- Canvas container -->
                <div class="bg-slate-100 border border-slate-200 rounded-2xl p-4 sm:p-8 flex items-start justify-center overflow-hidden relative shadow-inner">
                    <div class="w-full max-w-[500px]" style="filter: drop-shadow(0 12px 24px rgba(0,0,0,0.1));">
                        <canvas id="preview-canvas" class="bg-white rounded-sm w-full h-auto max-w-full"></canvas>
                    </div>
                </div>

                <!-- Legend -->
                <div class="flex flex-wrap items-center gap-4 text-xs text-slate-500 px-1">
                    <span class="flex items-center gap-1.5">
                        <span class="w-3 h-3 bg-white rounded-sm border border-slate-300 inline-block"></span>
                        Frame (Putih)
                    </span>
                    <span class="flex items-center gap-1.5">
                        <span class="w-3 h-3 bg-slate-200 rounded-sm inline-block"></span>
                        Slot kosong
                    </span>
                    <span class="flex items-center gap-1.5">
                        <span class="w-3 h-3 bg-blue-100 rounded-sm border border-blue-200 inline-block"></span>
                        Foto terisi
                    </span>
                </div>

                <!-- Generate Buttons -->
                <div class="grid grid-cols-3 gap-2">
                    <button
                        id="btn-print"
                        disabled
                        class="w-full flex items-center justify-center gap-2 font-bold py-3 px-2 rounded-xl transition-all duration-200 shadow-sm bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed text-xs"
                    >
                        <i id="btn-print-icon" class="fa-solid fa-print text-base"></i>
                        <div class="text-left">
                            <div id="btn-print-text">Print</div>
                            <div id="btn-print-subtext" class="text-[9px] font-normal opacity-80 mt-0.5">Langsung Cetak</div>
                        </div>
                    </button>

                    <button
                        id="btn-generate-pdf"
                        disabled
                        class="w-full flex items-center justify-center gap-2 font-bold py-3 px-2 rounded-xl transition-all duration-200 shadow-sm bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed text-xs"
                    >
                        <i id="btn-generate-pdf-icon" class="fa-solid fa-file-pdf text-base"></i>
                        <div class="text-left">
                            <div id="btn-generate-pdf-text">PDF</div>
                            <div id="btn-generate-pdf-subtext" class="text-[9px] font-normal opacity-80 mt-0.5">File Dokumen</div>
                        </div>
                    </button>
                    
                    <button
                        id="btn-generate-jpg"
                        disabled
                        class="w-full flex items-center justify-center gap-2 font-bold py-3 px-2 rounded-xl transition-all duration-200 shadow-sm bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed text-xs"
                    >
                        <i id="btn-generate-jpg-icon" class="fa-solid fa-image text-base"></i>
                        <div class="text-left">
                            <div id="btn-generate-jpg-text">JPG</div>
                            <div id="btn-generate-jpg-subtext" class="text-[9px] font-normal opacity-80 mt-0.5">File Gambar</div>
                        </div>
                    </button>
                </div>

            </div>
        </div>
    </main>

    <!-- CROP EDITOR MODAL -->
    <div id="crop-modal" class="fixed inset-0 z-[999] flex items-center justify-center p-4 hidden">
        <!-- Backdrop -->
        <div id="crop-modal-backdrop" class="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer transition-opacity opacity-0"></div>

        <!-- Modal Card -->
        <div class="relative z-10 bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden transition-transform transform scale-95 opacity-0" id="crop-modal-content">

            <!-- Modal Header -->
            <div class="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <div>
                    <h3 class="text-base font-bold text-slate-800">Atur Posisi Foto</h3>
                    <p class="text-xs text-slate-500 mt-0.5">Geser foto & sesuaikan zoom</p>
                </div>
                <button id="btn-close-modal" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>

            <!-- Crop Preview Area -->
            <div class="px-5 pt-5">
                <div
                    id="crop-area"
                    class="relative overflow-hidden rounded-2xl bg-slate-100 border-2 border-dashed border-blue-300 mx-auto cursor-grab"
                >
                    <!-- Foto yang bisa digeser -->
                    <img id="crop-img" class="pointer-events-none select-none absolute top-0 left-0" draggable="false" alt="" />
                    
                    <!-- Crosshair guide -->
                    <div class="absolute inset-0 pointer-events-none">
                        <div class="absolute top-1/2 left-0 right-0 h-px bg-white/40"></div>
                        <div class="absolute left-1/2 top-0 bottom-0 w-px bg-white/40"></div>
                        <!-- Sudut crop -->
                        <div class="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-blue-400 rounded-tl"></div>
                        <div class="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-blue-400 rounded-tr"></div>
                        <div class="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-blue-400 rounded-bl"></div>
                        <div class="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-blue-400 rounded-br"></div>
                    </div>
                </div>
                <p class="text-center text-xs text-slate-400 mt-2 mb-1">👆 Geser foto untuk mengatur posisi</p>
            </div>

            <!-- Zoom Slider -->
            <div class="px-5 pb-4 mt-2">
                <div class="flex items-center gap-3">
                    <span class="text-xs text-slate-500 font-medium w-10">Zoom</span>
                    <input
                        id="crop-zoom"
                        type="range"
                        min="1" max="3" step="0.05"
                        value="1"
                        class="flex-1 h-2 rounded-full accent-blue-500 cursor-pointer"
                    />
                    <span id="crop-zoom-label" class="text-xs text-slate-600 font-bold w-10 text-right">100%</span>
                </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex gap-3 px-5 pb-5">
                <button id="btn-cancel-modal" class="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors">
                    Batal
                </button>
                <button id="btn-apply-modal" class="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm shadow-blue-200">
                    <i class="fa-solid fa-check"></i>
                    Terapkan
                </button>
            </div>
        </div>
    </div>

    <!-- INFO MODAL -->
    <div id="info-modal" class="fixed inset-0 z-[999] flex items-center justify-center p-4 hidden">
        <!-- Backdrop -->
        <div id="info-modal-backdrop" class="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer transition-opacity opacity-0"></div>

        <!-- Modal Card -->
        <div class="relative z-10 bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden transition-transform transform scale-95 opacity-0 flex flex-col max-h-[90vh]" id="info-modal-content">

            <!-- Modal Header -->
            <div class="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                        <i class="fa-solid fa-book-open text-lg"></i>
                    </div>
                    <div>
                        <h3 class="text-lg font-bold text-slate-800">Panduan Penggunaan</h3>
                        <p class="text-xs text-slate-500">Cara mudah menggunakan Generator Polaroid</p>
                    </div>
                </div>
                <button id="btn-close-info" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors border border-slate-200">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>

            <!-- Modal Body -->
            <div class="px-6 py-5 overflow-y-auto space-y-6">
                
                <div class="flex gap-4">
                    <div class="w-8 h-8 rounded-full bg-blue-50 text-blue-600 font-bold flex items-center justify-center shrink-0">1</div>
                    <div>
                        <h4 class="font-bold text-slate-800 mb-1">Unggah Foto</h4>
                        <p class="text-sm text-slate-600 leading-relaxed">Pilih atau seret beberapa foto sekaligus ke area yang telah disediakan. Format yang didukung adalah JPG, PNG, dan WEBP.</p>
                    </div>
                </div>

                <div class="flex gap-4">
                    <div class="w-8 h-8 rounded-full bg-blue-50 text-blue-600 font-bold flex items-center justify-center shrink-0">2</div>
                    <div>
                        <h4 class="font-bold text-slate-800 mb-1">Atur Layout & Teks</h4>
                        <p class="text-sm text-slate-600 leading-relaxed">
                            - <strong>Caption:</strong> Tambahkan tulisan pada masing-masing foto (opsional).<br>
                            - <strong>Gaya & Font:</strong> Pilih ukuran polaroid yang diinginkan dan ubah jenis font untuk caption.<br>
                            - <strong>Crop Modal:</strong> Klik ikon crop (potong) pada foto untuk membuka modal pengaturan zoom & crop terpisah.<br>
                            - <strong>Edit In-Frame:</strong> Anda juga bisa langsung <em>scroll up/down</em> pada foto di kanvas untuk <em>zoom</em>, atau <em>klik & geser</em> (drag) foto di kanvas untuk mengatur posisinya langsung di dalam bingkai!
                        </p>
                    </div>
                </div>

                <div class="flex gap-4">
                    <div class="w-8 h-8 rounded-full bg-blue-50 text-blue-600 font-bold flex items-center justify-center shrink-0">3</div>
                    <div>
                        <h4 class="font-bold text-slate-800 mb-1">Pilih Kertas</h4>
                        <p class="text-sm text-slate-600 leading-relaxed">Pilih ukuran kertas yang akan digunakan untuk mencetak (misalnya A4, A3+, atau Custom). Sistem otomatis akan menyusun polaroid agar muat dalam satu halaman.</p>
                    </div>
                </div>

                <div class="flex gap-4">
                    <div class="w-8 h-8 rounded-full bg-blue-50 text-blue-600 font-bold flex items-center justify-center shrink-0">4</div>
                    <div>
                        <h4 class="font-bold text-slate-800 mb-1">Cetak & Unduh</h4>
                        <p class="text-sm text-slate-600 leading-relaxed">Setelah semuanya sesuai di halaman Live Preview, Anda bisa langsung mencetaknya dengan tombol <strong>Print</strong>, atau mengunduhnya dalam format <strong>PDF</strong> maupun gambar <strong>JPG</strong>.</p>
                    </div>
                </div>

            </div>

            <!-- Action Buttons -->
            <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button id="btn-understand-info" class="py-2.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center gap-2 transition-colors shadow-sm shadow-blue-200">
                    Saya Mengerti
                </button>
            </div>
        </div>
    </div>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>
