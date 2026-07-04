<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generator Buku Tulis Custom</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&family=Playfair+Display:ital,wght@0,600;1,600&display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Patrick+Hand&display=swap" rel="stylesheet">
    <!-- FontAwesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- html2canvas & jsPDF CDN -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans relative overflow-x-hidden">
    
    <!-- Background Effects (Hidden on Print) -->
    <div class="fixed inset-0 pointer-events-none z-0 print-hidden">
        <div class="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-pink-500/10 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header (Hidden on Print) -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md print-hidden">
        <div class="max-w-7xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-blue-500/20 group-hover:border-blue-500/50 transition-all">
                    <i class="fa-solid fa-arrow-left text-sm group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm hidden md:inline">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-book-open text-blue-500 text-xl"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">BukuTulisPro</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow p-4 z-10 relative">
        <div class="max-w-7xl mx-auto">
            
            <div class="text-center mb-8 mt-4 print-hidden">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-cyan-500 mb-3">Generator Buku Tulis Custom</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Desain buku tulismu sesuai gayamu! Tambahkan nama, mata pelajaran, dan custom cover dengan mudah.</p>
            </div>

            <div class="flex flex-col lg:flex-row gap-8">
                <!-- Left Column: Form Input (Hidden on Print) -->
                <div class="lg:w-1/3 glass-panel rounded-3xl p-6 shadow-2xl border border-black/10 print-hidden h-fit sticky top-6">
                    <h3 class="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2"><i class="fa-solid fa-pen-nib text-blue-500"></i> Detail Desain</h3>
                    
                    <div class="space-y-4">
                        <div class="space-y-3">
                            <div>
                                <label class="block text-xs font-semibold text-slate-600 mb-1">Nama Lengkap (Ditampilkan di pojok kiri atas)</label>
                                <input type="text" id="inp-nama" value="" placeholder="Contoh: Shazfa Zahra Amanda" class="w-full bg-white border border-slate-200 focus:border-blue-500 rounded-xl px-4 py-2 text-sm text-slate-900 outline-none transition-colors">
                            </div>
                            <div>
                                <label class="block text-[10px] font-semibold text-slate-500 mb-1">Warna Teks Nama</label>
                                <input type="color" id="inp-text-color" value="#3b82f6" class="w-full h-8 rounded-lg cursor-pointer border-0 p-0 bg-transparent">
                            </div>
                        </div>


                        <div class="pt-4 border-t border-slate-100">
                            <label class="block text-xs font-semibold text-slate-600 mb-2">Pengaturan Halaman</label>
                            <div class="space-y-3">
                                <div>
                                    <label class="block text-[10px] font-semibold text-slate-500 mb-1">Ukuran Kertas</label>
                                    <select id="inp-paper-size" class="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none transition-colors">
                                        <option value="160x240">Kuarto (16 x 24 cm) - SD/SMP</option>
                                        <option value="175x250">B5 (17.5 x 25 cm) - SMP/SMA</option>
                                        <option value="148x210">A5 (14.8 x 21 cm) - Jurnal/Agenda</option>
                                        <option value="215x330">Folio/F4 (21.5 x 33 cm) - Buku Kas</option>
                                        <option value="210x297" selected>A4 (21 x 29.7 cm) - Binder/Tugas</option>
                                    </select>
                                </div>
                                <div class="grid grid-cols-2 gap-4 items-center">
                                    <div>
                                        <label class="block text-[10px] font-semibold text-slate-500 mb-1">Warna Garis</label>
                                        <input type="color" id="inp-line-color" value="#94a3b8" class="w-full h-8 rounded-lg cursor-pointer border-0 p-0 bg-transparent">
                                    </div>
                                    <div>
                                        <div class="flex justify-between items-center mb-1">
                                            <label class="text-[10px] font-semibold text-slate-500">Opacity (%)</label>
                                            <div class="text-[10px] text-slate-500 font-bold" id="val-line-opacity">100%</div>
                                        </div>
                                        <input type="range" id="inp-line-opacity" min="10" max="100" value="100" class="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500">
                                    </div>
                                    <div class="col-span-2">
                                        <div class="flex justify-between items-center mb-1">
                                            <label class="text-[10px] font-semibold text-slate-500">Ketebalan (px)</label>
                                            <div class="text-[10px] text-slate-500 font-bold" id="val-line-thickness">1px</div>
                                        </div>
                                        <input type="range" id="inp-line-thickness" min="1" max="5" value="1" class="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500">
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="pt-4 border-t border-slate-100">
                            <label class="block text-xs font-semibold text-slate-600 mb-2">Jarak Garis (Semakin kecil = semakin banyak baris)</label>
                            <input type="range" id="inp-line-height" min="15" max="40" value="22" class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500">
                            <div class="text-xs text-center text-slate-500 mt-1" id="val-line-height">22px</div>
                        </div>
                        
                        <div class="pt-4 border-t border-slate-100">
                            <details class="group">
                                <summary class="flex justify-between items-center text-xs font-bold text-slate-700 cursor-pointer list-none select-none">
                                    <span><i class="fa-solid fa-sliders text-blue-500 mr-1"></i> Pengaturan Lubang Binder</span>
                                    <span class="transition group-open:rotate-180"><i class="fa-solid fa-chevron-down"></i></span>
                                </summary>
                                <div class="space-y-3 mt-4">
                                    <div>
                                        <div class="flex justify-between items-center mb-1">
                                            <label class="text-[10px] font-semibold text-slate-500">Lebar (Width)</label>
                                            <div class="text-[10px] text-slate-500 font-bold" id="val-hole-width">25px</div>
                                        </div>
                                        <input type="range" id="inp-hole-width" min="5" max="35" value="25" class="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500">
                                    </div>
                                    <div>
                                        <div class="flex justify-between items-center mb-1">
                                            <label class="text-[10px] font-semibold text-slate-500">Tinggi (Height %)</label>
                                            <div class="text-[10px] text-slate-500 font-bold" id="val-hole-height">73%</div>
                                        </div>
                                        <input type="range" id="inp-hole-height" min="30" max="100" value="73" class="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500">
                                    </div>
                                    <div>
                                        <div class="flex justify-between items-center mb-1">
                                            <label class="text-[10px] font-semibold text-slate-500">Lengkungan (Rounded %)</label>
                                            <div class="text-[10px] text-slate-500 font-bold" id="val-hole-radius">24%</div>
                                        </div>
                                        <input type="range" id="inp-hole-radius" min="0" max="50" value="24" class="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500">
                                    </div>
                                </div>
                            </details>
                        </div>

                        <div class="pt-4 border-t border-slate-100">
                            <label class="block text-xs font-semibold text-slate-600 mb-2">Gambar / Logo (Pojok Kanan Bawah)</label>
                            <input type="file" id="inp-character-image" accept="image/png, image/jpeg, image/gif" class="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 mb-3">
                            <div class="space-y-3">
                                <div>
                                    <div class="flex justify-between items-center mb-1">
                                        <label class="text-[10px] font-semibold text-slate-500">Ukuran Gambar</label>
                                        <div class="text-[10px] text-slate-500 font-bold" id="val-img-size">100px</div>
                                    </div>
                                    <input type="range" id="inp-img-size" min="30" max="300" value="100" class="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500">
                                </div>
                                <div>
                                    <div class="flex justify-between items-center mb-1">
                                        <label class="text-[10px] font-semibold text-slate-500">Transparansi (Opacity %)</label>
                                        <div class="text-[10px] text-slate-500 font-bold" id="val-img-opacity">70%</div>
                                    </div>
                                    <input type="range" id="inp-img-opacity" min="10" max="100" value="70" class="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500">
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="space-y-3 mt-8">
                        <div class="grid grid-cols-2 gap-3">
                            <button id="btn-print" class="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm">
                                <i class="fa-solid fa-print"></i> Cetak A4
                            </button>
                            <button id="btn-download-pdf" class="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-bold py-3 px-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm">
                                <i class="fa-solid fa-file-pdf"></i> Unduh PDF
                            </button>
                        </div>
                        <p class="text-xs text-center text-slate-400 mt-2"><i class="fa-solid fa-circle-info mr-1"></i> Mode cetak akan otomatis menyesuaikan ukuran kertas A4.</p>
                    </div>
                </div>

                <!-- Right Column: Live Preview / Print Area -->
                <div class="lg:w-2/3 flex flex-col items-center gap-10 print-area-wrapper">
                    
                    <!-- Cover Page removed -->

                    <!-- Inner Page (Isi) Landscape 2 Columns Binder Style -->
                    <div class="relative w-full max-w-[800px] aspect-[1.414/1] bg-white shadow-2xl overflow-hidden print-page book-inner-page p-6" id="book-inner">
                        <!-- Fold Line (Center) -->
                        <div class="absolute top-0 bottom-0 left-1/2 w-px border-l-2 border-pink-300 border-dashed z-0 transform -translate-x-1/2"></div>
                        
                        <div class="flex h-full w-full gap-8 z-10 relative">
                            <!-- Left Page -->
                            <div class="w-1/2 h-full flex flex-col relative bg-white">
                                <!-- Header (No & Date) -->
                                <div class="absolute top-0 left-0 right-0 h-[45px] pt-3 pb-2 px-2 flex justify-between">
                                    <!-- Custom Name (Left) -->
                                    <div class="text-[16px] font-extrabold italic tracking-wider drop-shadow-sm pl-4 pt-1" id="out-nama-left"></div>
                                    <!-- No & Date (Right) -->
                                    <div class="flex flex-col justify-end items-end gap-1">
                                        <div class="text-[10px] font-bold text-slate-400 flex items-end w-[130px]">
                                            <span class="w-8">No.</span> <span class="flex-grow inline-block border-b border-slate-300 ml-1"></span>
                                        </div>
                                        <div class="text-[10px] font-bold text-slate-400 flex items-end w-[130px]">
                                            <span class="w-8">Date.</span> <span class="flex-grow inline-block border-b border-slate-300 ml-1"></span>
                                        </div>
                                    </div>
                                </div>
                                <!-- Dynamic Lines Container -->
                                <div id="page-content-left" class="absolute top-[45px] bottom-[20px] left-0 right-0 flex flex-col border-t border-b border-slate-400 overflow-hidden">
                                    <!-- JS will inject rows here -->
                                </div>
                                <!-- Footer -->
                                <div class="absolute bottom-0 left-0 right-0 h-[20px] pt-1 flex justify-between items-center px-1">
                                    <div class="text-[7px] text-slate-400 tracking-wide font-medium">Smile and the world smiles with you.</div>
                                </div>
                                <img id="illustration-img-left" src="" class="absolute bottom-6 right-[-24px] object-contain hidden z-20 pointer-events-none" style="width: 100px; opacity: 0.7;">
                            </div>

                            <!-- Right Page -->
                            <div class="w-1/2 h-full relative bg-white">
                                <!-- Header (No & Date) -->
                                <div class="absolute top-0 left-0 right-0 h-[45px] pt-3 pb-2 px-2 flex justify-between">
                                    <!-- Custom Name (Left) -->
                                    <div class="text-[16px] font-extrabold italic tracking-wider drop-shadow-sm pl-4 pt-1" id="out-nama-right"></div>
                                    <!-- No & Date (Right) -->
                                    <div class="flex flex-col justify-end items-end gap-1">
                                        <div class="text-[10px] font-bold text-slate-400 flex items-end w-[130px]">
                                            <span class="w-8">No.</span> <span class="flex-grow inline-block border-b border-slate-300 ml-1"></span>
                                        </div>
                                        <div class="text-[10px] font-bold text-slate-400 flex items-end w-[130px]">
                                            <span class="w-8">Date.</span> <span class="flex-grow inline-block border-b border-slate-300 ml-1"></span>
                                        </div>
                                    </div>
                                </div>
                                <!-- Dynamic Lines Container -->
                                <div id="page-content-right" class="absolute top-[45px] bottom-[20px] left-0 right-0 flex flex-col border-t border-b border-slate-400 overflow-hidden">
                                    <!-- JS will inject rows here -->
                                </div>
                                <!-- Footer -->
                                <div class="absolute bottom-0 left-0 right-0 h-[20px] pt-1 flex justify-between items-center px-1">
                                    <div class="text-[7px] text-slate-400 tracking-wide font-medium">Smile and the world smiles with you.</div>
                                </div>
                                <img id="illustration-img-right" src="" class="absolute bottom-6 right-[-24px] object-contain hidden z-20 pointer-events-none" style="width: 100px; opacity: 0.7;">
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
