<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>StampGen Pro - Generator Stempel Produksi</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Arial+Black:wght@900&family=Impact&display=swap" rel="stylesheet">
    <!-- FontAwesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- html2canvas for High Res Export -->
    <script src="https://html2canvas.hertzen.com/dist/html2canvas.min.js"></script>
    <!-- jsPDF for vector PDF -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>

    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans relative overflow-x-hidden">
    
    <!-- Background Effects -->
    <div class="fixed inset-0 pointer-events-none z-0">
        <div class="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md">
        <div class="max-w-7xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-blue-500/20 group-hover:border-blue-500/50 transition-all">
                    <i class="fa-solid fa-arrow-left text-sm group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm hidden md:inline">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-stamp text-blue-500 text-xl"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">StampGen Pro</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow p-4 z-10 relative">
        <div class="max-w-7xl mx-auto">
            
            <div class="text-center mb-8 mt-2">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-2">Pembuat Master Stempel</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Rancang desain stempel presisi dengan kanvas vektor milimeter. Ekspor *Master Film* solid K-100 untuk proses afdruk stempel karet dan flash.</p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                <!-- Left Column: Controls -->
                <div class="lg:col-span-4 glass-panel rounded-3xl p-5 md:p-6 shadow-xl border border-black/10 flex flex-col h-fit max-h-[80vh] overflow-y-auto custom-scrollbar">
                    
                    <!-- Tabs -->
                    <div class="flex border-b border-black/10 mb-5 text-sm font-medium">
                        <button class="tab-btn active w-1/3 py-2 text-blue-600 border-b-2 border-blue-600" data-tab="tab-canvas">Dimensi</button>
                        <button class="tab-btn w-1/3 py-2 text-slate-500 hover:text-slate-700" data-tab="tab-text">Teks</button>
                        <button class="tab-btn w-1/3 py-2 text-slate-500 hover:text-slate-700" data-tab="tab-style">Gaya</button>
                    </div>

                    <div id="tab-canvas" class="tab-content block space-y-4">
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Bentuk Dasar</label>
                            <select id="s-shape" class="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500">
                                <option value="circle">Bulat (Lingkaran)</option>
                                <option value="oval">Oval (Elips)</option>
                                <option value="rect">Kotak (Persegi Panjang)</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Preset Ukuran (mm)</label>
                            <select id="s-preset" class="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500">
                                <option value="custom">Custom Ukuran...</option>
                                <option value="35x35" selected>Bulat Standar Ø 35 mm</option>
                                <option value="40x40">Bulat Besar Ø 40 mm</option>
                                <option value="17x17">Bulat Kecil Ø 17 mm</option>
                                <option value="51x32">Oval 51 x 32 mm</option>
                                <option value="55x22">Kotak 55 x 22 mm</option>
                            </select>
                        </div>
                        <div class="grid grid-cols-2 gap-3" id="custom-size-container">
                            <div>
                                <label class="block text-xs font-semibold text-slate-700 mb-1">Lebar (mm)</label>
                                <input type="number" id="s-width" value="35" class="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm">
                            </div>
                            <div>
                                <label class="block text-xs font-semibold text-slate-700 mb-1">Tinggi (mm)</label>
                                <input type="number" id="s-height" value="35" class="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm">
                            </div>
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Garis Tepi (Border)</label>
                            <select id="s-border" class="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm">
                                <option value="single">Single Line (1 Garis)</option>
                                <option value="double" selected>Double Line (Tebal & Tipis)</option>
                                <option value="none">Tanpa Garis</option>
                            </select>
                        </div>
                        <div class="pt-2 border-t border-slate-100">
                            <label class="block text-xs font-semibold text-slate-700 mb-2">Ketebalan Garis Utama (pt)</label>
                            <input type="range" id="s-strokewidth" min="0.5" max="5" step="0.5" value="1.5" class="w-full">
                            <div class="text-right text-xs text-slate-500 mt-1"><span id="lbl-stroke">1.5</span> pt</div>
                        </div>
                    </div>

                    <div id="tab-text" class="tab-content hidden space-y-4">
                        <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                            <label class="block text-xs font-semibold text-blue-800 mb-1">Teks Melingkar Atas</label>
                            <input type="text" id="t-top" value="PEMERINTAH KOTA" class="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-sm font-semibold mb-2" placeholder="Nama Instansi...">
                            <div class="grid grid-cols-2 gap-2">
                                <div>
                                    <label class="block text-[10px] text-slate-600 mb-1">Ukuran Font</label>
                                    <input type="range" id="t-top-size" min="5" max="30" value="12" class="w-full">
                                </div>
                                <div>
                                    <label class="block text-[10px] text-slate-600 mb-1">Radius (Lebar)</label>
                                    <input type="range" id="t-top-radius" min="-10" max="10" value="0" class="w-full">
                                </div>
                            </div>
                        </div>

                        <div class="bg-indigo-50/50 p-3 rounded-xl border border-indigo-100">
                            <label class="block text-xs font-semibold text-indigo-800 mb-1">Teks Melingkar Bawah</label>
                            <input type="text" id="t-bottom" value="DINAS PENDIDIKAN" class="w-full bg-white border border-indigo-200 rounded-lg px-3 py-2 text-sm font-semibold mb-2" placeholder="Departemen/Area...">
                            <div class="grid grid-cols-2 gap-2">
                                <div>
                                    <label class="block text-[10px] text-slate-600 mb-1">Ukuran Font</label>
                                    <input type="range" id="t-bottom-size" min="5" max="30" value="10" class="w-full">
                                </div>
                                <div>
                                    <label class="block text-[10px] text-slate-600 mb-1">Radius (Lebar)</label>
                                    <input type="range" id="t-bottom-radius" min="-10" max="10" value="0" class="w-full">
                                </div>
                            </div>
                        </div>

                        <div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
                            <label class="block text-xs font-semibold text-slate-800 mb-1">Teks Tengah (Horizontal)</label>
                            <input type="text" id="t-center" value="LEGAL" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold mb-2">
                            <div>
                                <label class="block text-[10px] text-slate-600 mb-1">Ukuran Font Tengah</label>
                                <input type="range" id="t-center-size" min="8" max="40" value="14" class="w-full">
                            </div>
                            <div class="mt-3 pt-3 border-t border-slate-200">
                                <label class="block text-xs font-semibold text-slate-800 mb-1">Atau Upload Logo Tengah (Opsional)</label>
                                <input type="file" id="f-logo" accept="image/png, image/jpeg, image/svg+xml" class="w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 mb-2">
                                <p class="text-[10px] text-slate-500 mb-2 mt-[-4px]">*Gunakan gambar berlatar transparan (PNG/SVG).</p>
                                <div class="grid grid-cols-2 gap-2">
                                    <div>
                                        <label class="block text-[10px] text-slate-600 mb-1">Ukuran Logo</label>
                                        <input type="range" id="t-logo-size" min="10" max="100" value="40" class="w-full">
                                    </div>
                                    <div>
                                        <label class="block text-[10px] text-slate-600 mb-1">Posisi Vertikal</label>
                                        <input type="range" id="t-logo-y" min="-50" max="50" value="0" class="w-full">
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div id="tab-style" class="tab-content hidden space-y-4">
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Jenis Huruf (Font)</label>
                            <select id="s-font" class="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm">
                                <option value="'Arial', sans-serif">Arial (Standar Stempel)</option>
                                <option value="'Arial Black', sans-serif">Arial Black (Sangat Tebal)</option>
                                <option value="'Impact', sans-serif">Impact (Rapat & Tegas)</option>
                                <option value="'Times New Roman', serif">Times New Roman (Klasik)</option>
                            </select>
                            <p class="text-[10px] text-slate-500 mt-1">Gunakan font tebal agar cetakan karet tidak mudah rontok.</p>
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Pemisah Teks (Divider)</label>
                            <select id="s-divider" class="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm">
                                <option value="★">Bintang (★)</option>
                                <option value="•">Titik Tebal (•)</option>
                                <option value="-">Strip (-)</option>
                                <option value="none" selected>Tanpa Pemisah</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Jarak Huruf (Letter Spacing)</label>
                            <input type="range" id="s-letterspacing" min="0" max="10" step="0.5" value="1" class="w-full">
                        </div>
                        <div class="pt-4 border-t border-slate-200">
                            <label class="block text-xs font-semibold text-slate-700 mb-2">Mode Tampilan / Warna</label>
                            <div class="grid grid-cols-2 gap-2">
                                <button id="mode-color" class="bg-indigo-100 text-indigo-700 border-2 border-indigo-500 font-bold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-2">
                                    <i class="fa-solid fa-palette"></i> Simulasi Tinta
                                </button>
                                <button id="mode-master" class="bg-slate-100 text-slate-700 border-2 border-transparent font-medium py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-2 hover:bg-slate-200">
                                    <i class="fa-solid fa-film"></i> Master Film
                                </button>
                            </div>
                            <div class="mt-2" id="color-picker-container">
                                <select id="s-ink-color" class="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm">
                                    <option value="#6b21a8">Ungu / Violet (Standar)</option>
                                    <option value="#1d4ed8">Biru</option>
                                    <option value="#b91c1c">Merah</option>
                                    <option value="#047857">Hijau</option>
                                    <option value="#0f172a">Hitam</option>
                                </select>
                            </div>
                        </div>
                    </div>

                </div>

                <!-- Right Column: Canvas & Download -->
                <div class="lg:col-span-8 flex flex-col gap-6">
                    
                    <!-- Preview Card -->
                    <div class="glass-panel rounded-3xl p-6 shadow-xl border border-black/10 flex-grow flex flex-col items-center justify-center relative overflow-hidden min-h-[400px] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxyZWN0IHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgZmlsbD0idHJhbnNwYXJlbnQiLz4KPHBhdGggZD0iTTAgNDBMNDAgMCIgc3Ryb2tlPSJyZ2JhKDAsMCwwLDAuMDMpIiBzdHJva2Utd2lkdGg9IjEiLz4KPC9zdmc+')]">
                        
                        <div class="w-full flex justify-between items-start absolute top-4 left-4 right-4 pointer-events-none z-10">
                            <div class="bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-mono text-slate-600 border border-slate-200 shadow-sm">
                                <i class="fa-solid fa-ruler-combined"></i> Real Size: <span id="lbl-realsize">35 x 35 mm</span>
                            </div>
                            <div id="badge-mode" class="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold border border-indigo-200 shadow-sm">
                                MODE SIMULASI
                            </div>
                        </div>

                        <!-- SVG Canvas -->
                        <div id="svg-container" class="bg-white shadow-md rounded transition-all hover:shadow-xl flex items-center justify-center" style="padding: 20px;">
                            <svg id="stamp-svg" xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
                                <!-- Definisi Path dan Filter -->
                                <defs>
                                    <path id="path-top" d="M 50,150 A 100,100 0 0,1 250,150" fill="none" />
                                    <path id="path-bottom" d="M 50,150 A 100,100 0 0,0 250,150" fill="none" />
                                    
                                    <!-- Filter untuk Mewarnai Logo Transparan (Monochrome Tint) -->
                                    <filter id="stamp-logo-filter">
                                        <feFlood id="logo-flood" flood-color="#6b21a8" result="flood" />
                                        <feComposite in="flood" in2="SourceAlpha" operator="in" />
                                    </filter>
                                </defs>
                                
                                <!-- Grup Utama -->
                                <g id="stamp-group" stroke="#6b21a8" fill="#6b21a8">
                                    <!-- Garis-garis dinamis akan dirender oleh Javascript di sini -->

                                    <!-- Teks Melingkar Atas -->
                                    <text font-family="'Arial', sans-serif" font-weight="bold" font-size="24" letter-spacing="2">
                                        <textPath href="#path-top" startOffset="50%" text-anchor="middle" id="svg-t-top">PEMERINTAH KOTA</textPath>
                                    </text>

                                    <!-- Teks Melingkar Bawah -->
                                    <text font-family="'Arial', sans-serif" font-weight="bold" font-size="20" letter-spacing="2">
                                        <textPath href="#path-bottom" startOffset="50%" text-anchor="middle" id="svg-t-bottom">DINAS PENDIDIKAN</textPath>
                                    </text>

                                    <!-- Bintang Kiri -->
                                    <text x="35" y="160" font-family="'Arial', sans-serif" font-size="30" text-anchor="middle" id="svg-div-left" class="hidden">★</text>
                                    <!-- Bintang Kanan -->
                                    <text x="265" y="160" font-family="'Arial', sans-serif" font-size="30" text-anchor="middle" id="svg-div-right" class="hidden">★</text>

                                    <!-- Teks Tengah -->
                                    <text x="150" y="158" font-family="'Arial', sans-serif" font-weight="bold" font-size="32" text-anchor="middle" id="svg-t-center">LEGAL</text>

                                    <!-- Logo Tengah (Sembunyi by default) -->
                                    <image id="svg-logo" x="130" y="130" width="40" height="40" href="" class="hidden" preserveAspectRatio="xMidYMid meet" filter="url(#stamp-logo-filter)" />
                                </g>
                            </svg>
                        </div>
                        
                        <p class="text-xs text-slate-400 mt-6 absolute bottom-4"><i class="fa-solid fa-info-circle"></i> Render SVG Vektor. Tidak akan pecah saat di-zoom.</p>

                    </div>

                    <!-- Action Buttons -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <button id="btn-export-png" class="bg-gradient-to-r from-slate-800 to-black hover:from-slate-700 hover:to-slate-900 text-white font-bold py-4 px-6 rounded-2xl shadow-lg transition-all hover:-translate-y-1 flex items-center justify-center gap-3">
                            <i class="fa-solid fa-image"></i> Unduh Master PNG (600 DPI)
                        </button>
                        <button id="btn-export-pdf" class="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-4 px-6 rounded-2xl shadow-lg transition-all hover:-translate-y-1 flex items-center justify-center gap-3">
                            <i class="fa-solid fa-file-pdf"></i> Unduh Vektor PDF (Murni)
                        </button>
                    </div>

                </div>
            </div>

        </div>
    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>

