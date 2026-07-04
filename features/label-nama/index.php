<?php
require_once '../../auth/check_auth.php';
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Label Nama Pro - CetakPro</title>
    
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <script src="https://cdnjs.cloudflare.com/ajax/libs/fabric.js/5.3.1/fabric.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>

    <link rel="stylesheet" href="css/style.css">
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: { colors: { primary: '#f43f5e' } } // Rose/Pink theme for cute labels
            }
        }
    </script>
</head>
<body class="bg-slate-50 text-slate-800 h-screen flex flex-col overflow-hidden font-['Inter']">

    <!-- Top Navigation -->
    <header class="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0 z-20">
        <div class="flex items-center gap-3">
            <a href="../../dashboard" class="text-slate-500 hover:text-slate-800 w-8 h-8 flex items-center justify-center rounded hover:bg-slate-100">
                <i class="fa-solid fa-arrow-left"></i>
            </a>
            <div class="h-6 w-px bg-slate-200"></div>
            <div>
                <h1 class="font-bold text-sm leading-tight text-slate-800">Label Nama Pro</h1>
                <p class="text-[0.65rem] text-slate-500">Auto Generate & Print</p>
            </div>
        </div>
        
        <div class="flex items-center gap-3">
            <!-- Header buttons removed, moved to right sidebar -->
        </div>
    </header>

    <div class="flex-1 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden">
        
        <!-- Left Sidebar (Inputs & Character) -->
        <aside class="w-full md:w-80 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex flex-col shrink-0 md:overflow-y-auto shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10">
            
            <div class="p-4 border-b border-slate-100 flex flex-col max-h-[350px]">
                <div class="flex items-center justify-between mb-4 shrink-0">
                    <h2 class="text-sm font-bold text-slate-700"><i class="fa-solid fa-list mr-2 text-rose-500"></i>Data Label (Daftar)</h2>
                    <button id="btn-add-data" class="text-[10px] font-bold text-rose-500 bg-rose-50 hover:bg-rose-100 px-2 py-1.5 rounded transition-colors border border-rose-100 shadow-sm"><i class="fa-solid fa-plus mr-1"></i> Tambah</button>
                </div>
                
                <div id="data-list-container" class="flex flex-col gap-3 overflow-y-auto pr-1 flex-1 pb-2">
                    <!-- Data items will be rendered here by app.js -->
                </div>
            </div>

            <div class="p-4 border-b border-slate-100">
                <h2 class="text-sm font-bold text-slate-700 mb-3"><i class="fa-solid fa-palette mr-2 text-rose-500"></i>Tema Warna & Background</h2>
                <div class="flex gap-2 flex-wrap mb-3" id="theme-selector">
                    <button class="w-8 h-8 rounded-full bg-blue-100 border-2 border-blue-400 theme-btn" data-color="#dbeafe" data-border="#60a5fa"></button>
                    <button class="w-8 h-8 rounded-full bg-pink-100 border-2 border-pink-400 theme-btn" data-color="#fce7f3" data-border="#f472b6"></button>
                    <button class="w-8 h-8 rounded-full bg-orange-100 border-2 border-orange-400 theme-btn" data-color="#ffedd5" data-border="#fb923c"></button>
                    <button class="w-8 h-8 rounded-full bg-green-100 border-2 border-green-400 theme-btn" data-color="#dcfce3" data-border="#4ade80"></button>
                    <button class="w-8 h-8 rounded-full bg-purple-100 border-2 border-purple-400 theme-btn" data-color="#f3e8ff" data-border="#c084fc"></button>
                    <button class="w-8 h-8 rounded-full bg-yellow-100 border-2 border-yellow-400 theme-btn" data-color="#fef9c3" data-border="#facc15"></button>
                </div>
                
                <div class="grid grid-cols-2 gap-2 mt-2">
                    <div>
                        <label class="block text-[10px] text-slate-500 mb-1">Warna Background</label>
                        <input type="color" id="custom-color-bg" value="#ffffff" class="w-full h-8 rounded cursor-pointer border border-slate-200">
                    </div>
                    <div>
                        <label class="block text-[10px] text-slate-500 mb-1">Warna Garis</label>
                        <input type="color" id="custom-color-border" value="#94a3b8" class="w-full h-8 rounded cursor-pointer border border-slate-200">
                    </div>
                </div>
                
                <div class="mt-2 border-t border-slate-100 pt-3">
                    <button id="btn-upload-bg" class="w-full text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:border-rose-400 hover:text-rose-500 py-1.5 rounded transition-colors flex items-center justify-center gap-2">
                        <i class="fa-solid fa-image"></i> Upload Background Custom
                    </button>
                    <div id="bg-preview-container" class="hidden mt-2 relative rounded overflow-hidden border border-slate-200">
                        <img id="bg-preview" class="w-full h-12 object-cover">
                        <button id="btn-remove-bg" class="absolute top-1 right-1 bg-white text-red-500 rounded-full w-5 h-5 flex items-center justify-center shadow hover:bg-red-50"><i class="fa-solid fa-xmark text-[10px]"></i></button>
                    </div>
                    <div class="mt-3 flex-col gap-2 hidden" id="bg-options">
                        <div class="flex items-center gap-2 mb-2">
                            <input type="checkbox" id="hide-text-cb" class="rounded text-rose-500 focus:ring-rose-500">
                            <label for="hide-text-cb" class="text-[10px] text-slate-600 font-medium">Sembunyikan Teks & Kotak Putih</label>
                        </div>
                        
                        <div class="flex flex-col gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 shadow-inner">
                            <div>
                                <label class="block text-[10px] font-semibold text-slate-600 mb-1">Mode Ukuran</label>
                                <select id="bg-fit-mode" class="w-full text-[11px] border border-slate-200 rounded px-2 py-1.5 focus:border-rose-500 outline-none bg-white">
                                    <option value="cover">Penuhi Frame (Cover)</option>
                                    <option value="fit">Muat Semua (Fit)</option>
                                </select>
                            </div>
                            
                            <p class="text-[9px] text-slate-500 italic text-center mt-1">Gunakan mouse/jari untuk menggeser gambar di Canvas. <i>Scroll</i> mouse untuk Zoom-In/Out.</p>
                            
                            <button id="btn-reset-bg-pos" class="mt-1 w-full text-[10px] font-bold text-slate-500 hover:text-slate-700 bg-white border border-slate-200 rounded py-1 transition-colors">Reset Posisi & Zoom</button>
                        </div>
                    </div>
                    <input type="file" id="file-upload-bg" accept="image/png, image/jpeg, image/jpg" class="hidden">
                </div>
            </div>

            <div class="p-4 flex-1">
                <h2 class="text-sm font-bold text-slate-700 mb-1"><i class="fa-solid fa-image-portrait mr-2 text-rose-500"></i>Karakter / Foto</h2>
                <p class="text-[0.65rem] text-slate-500 mb-3">Upload gambar PNG transparan untuk ditempel di label.</p>
                
                <div class="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center cursor-pointer hover:border-rose-500 hover:bg-rose-50 transition-colors flex flex-col items-center justify-center relative group" id="btn-upload-char">
                    <div id="char-preview-container" class="hidden w-full aspect-square relative items-center justify-center">
                        <img id="char-preview" class="max-w-full max-h-full object-contain drop-shadow-md">
                        <button id="btn-remove-char" class="absolute top-0 right-0 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center shadow"><i class="fa-solid fa-xmark text-xs"></i></button>
                    </div>
                    <div id="char-upload-prompt">
                        <div class="w-10 h-10 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center mb-2 mx-auto">
                            <i class="fa-solid fa-upload"></i>
                        </div>
                        <p class="text-xs font-semibold text-slate-700">Pilih Karakter</p>
                    </div>
                    <input type="file" id="file-upload" accept="image/png, image/webp" class="hidden">
                </div>
            </div>
        </aside>

        <!-- Center Canvas -->
        <main class="w-full h-[500px] md:h-auto md:flex-1 shrink-0 bg-slate-200 relative overflow-hidden flex flex-col">
            <!-- Zoom Controls -->
            <div class="absolute bottom-6 right-6 z-20 flex items-center bg-white/90 backdrop-blur rounded-lg shadow-lg border border-slate-200">
                <button id="btn-zoom-out" class="w-10 h-10 flex items-center justify-center text-slate-600 hover:text-rose-500 transition-colors" title="Zoom Out"><i class="fa-solid fa-magnifying-glass-minus"></i></button>
                <div class="w-14 text-center text-xs font-bold text-slate-700 border-x border-slate-100 py-2" id="zoom-text">Fit</div>
                <button id="btn-zoom-in" class="w-10 h-10 flex items-center justify-center text-slate-600 hover:text-rose-500 transition-colors" title="Zoom In"><i class="fa-solid fa-magnifying-glass-plus"></i></button>
                <button id="btn-zoom-fit" class="w-10 h-10 flex items-center justify-center text-slate-600 hover:text-rose-500 transition-colors border-l border-slate-200" title="Fit to Screen"><i class="fa-solid fa-expand"></i></button>
            </div>
            
            <div id="scroll-container" class="flex-1 overflow-auto p-4 md:p-8 flex items-start justify-center">
                <div class="shadow-lg bg-white relative origin-top-left transition-transform duration-200" id="canvas-container">
                    <canvas id="main-canvas"></canvas>
                </div>
            </div>
        </main>
        
        <!-- Right Sidebar (Layout Settings) -->
        <aside class="w-full md:w-64 bg-white border-t md:border-t-0 md:border-l border-slate-200 flex flex-col shrink-0 p-4 z-10">
            <h2 class="text-sm font-bold text-slate-700 mb-4 uppercase text-xs">Pengaturan Kertas</h2>
            
            <div class="mb-4">
                <label class="block text-xs font-semibold text-slate-500 mb-1">Ukuran Kertas</label>
                <select id="paper-size" class="w-full text-sm border border-slate-200 rounded p-2">
                    <option value="A4" data-w="210" data-h="297">A4 (210 x 297 mm)</option>
                    <option value="F4" data-w="215" data-h="330">F4 (215 x 330 mm)</option>
                </select>
            </div>
            
            <div class="mb-4">
                <label class="block text-xs font-semibold text-slate-500 mb-1">Ukuran Label (P x L)</label>
                <div class="flex gap-2">
                    <input type="number" id="label-width" value="85" class="w-1/2 text-sm border border-slate-200 rounded p-2" title="Lebar (mm)">
                    <input type="number" id="label-height" value="45" class="w-1/2 text-sm border border-slate-200 rounded p-2" title="Tinggi (mm)">
                </div>
                <p class="text-[0.6rem] text-slate-400 mt-1">Dalam Milimeter (mm)</p>
            </div>
            
            <div class="mb-4">
                <label class="block text-xs font-semibold text-slate-500 mb-1">Jarak (Gap) Antar Label</label>
                <div class="flex items-center gap-2">
                    <input type="range" id="gap-input" min="0" max="10" step="1" value="3" class="w-full accent-rose-500">
                    <span id="gap-display" class="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded">3 mm</span>
                </div>
            </div>
            
            <div class="mb-4">
                <button id="btn-generate" class="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-2.5 px-4 rounded-lg shadow shadow-rose-200 transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-sm mb-3">
                    <i class="fa-solid fa-wand-magic-sparkles"></i> Generate Label
                </button>
                
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-center relative"><span class="bg-white px-2 relative z-10">Opsi Ekspor</span><span class="absolute left-0 top-1/2 w-full h-px bg-slate-100"></span></p>
                <div class="flex flex-col gap-2">
                    <button id="btn-print" class="w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold py-2 px-3 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 text-xs">
                        <i class="fa-solid fa-print"></i> Print Langsung
                    </button>
                    <div class="grid grid-cols-2 gap-2">
                        <button id="btn-export-pdf" class="w-full bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-semibold py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-2 text-xs" title="Download PDF">
                            <i class="fa-solid fa-file-pdf"></i> PDF
                        </button>
                        <button id="btn-export-jpg" class="w-full bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 font-semibold py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-2 text-xs" title="Download JPG">
                            <i class="fa-solid fa-file-image"></i> JPG
                        </button>
                    </div>
                </div>
            </div>
            
            <hr class="my-4 border-slate-100">
            
            <div class="text-center bg-rose-50 rounded-lg p-3 border border-rose-100">
                <p class="text-[0.65rem] font-bold text-rose-500 uppercase">Estimasi Hasil</p>
                <p class="text-2xl font-black text-rose-700 my-1" id="est-count">0</p>
                <p class="text-[0.65rem] font-bold text-rose-500 uppercase">Label per Lembar</p>
            </div>

        </aside>

    </div>

    <script src="js/app.js?v=<?= time() ?>"></script>
    <script src="js/canvas.js?v=<?= time() ?>"></script>
    <script src="js/label-engine.js?v=<?= time() ?>"></script>
</body>
</html>

