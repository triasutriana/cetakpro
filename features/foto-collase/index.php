<?php
require_once '../../auth/check_auth.php';
$userPlan = $_SESSION['plan'] ?? 'basic';
$userRole = $_SESSION['role'] ?? 'user';
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Foto Collase Pro - CetakPro</title>
    
    <!-- Tailwind & Fonts -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- Fabric.js -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/fabric.js/5.3.1/fabric.min.js"></script>
    <!-- jsPDF -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>

    <!-- Custom CSS -->
    <link rel="stylesheet" href="css/style.css">

    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    colors: { primary: '#0ea5e9' }
                }
            }
        }
    </script>
</head>
<body class="bg-slate-50 text-slate-800 h-screen flex flex-col overflow-hidden font-['Inter'] selection:bg-primary selection:text-white">

    <!-- Top Navigation -->
    <header class="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0 z-20">
        <div class="flex items-center gap-3">
            <a href="../../dashboard" class="text-slate-500 hover:text-slate-800 transition-colors w-8 h-8 flex items-center justify-center rounded hover:bg-slate-100">
                <i class="fa-solid fa-arrow-left"></i>
            </a>
            <div class="h-6 w-px bg-slate-200"></div>
            <div>
                <h1 class="font-bold text-sm leading-tight text-slate-800">Foto Collase Pro</h1>
                <p class="text-[0.65rem] text-slate-500">Auto Layout & In-frame Editor</p>
            </div>
        </div>
        
        <div class="flex items-center gap-3">
            <button id="btn-undo" class="text-slate-400 hover:text-slate-700 w-8 h-8 rounded hover:bg-slate-100 disabled:opacity-30"><i class="fa-solid fa-rotate-left"></i></button>
            <button id="btn-redo" class="text-slate-400 hover:text-slate-700 w-8 h-8 rounded hover:bg-slate-100 disabled:opacity-30"><i class="fa-solid fa-rotate-right"></i></button>
            <div class="h-6 w-px bg-slate-200 mx-1"></div>
            <button id="btn-export-jpg" class="text-xs font-semibold px-3 py-1.5 bg-slate-800 text-white rounded hover:bg-slate-700 transition-colors shadow-sm"><i class="fa-solid fa-download mr-1.5"></i>JPG</button>
            <button id="btn-export-pdf" class="text-xs font-semibold px-3 py-1.5 bg-primary text-white rounded hover:bg-sky-600 transition-colors shadow-sm"><i class="fa-solid fa-print mr-1.5"></i>Print</button>
        </div>
    </header>

    <!-- Main Workspace -->
    <div class="flex-1 flex overflow-hidden">
        
        <!-- Left Sidebar (Templates & Upload) -->
        <aside class="w-72 bg-white border-r border-slate-200 flex flex-col shrink-0 z-10 relative shadow-[4px_0_24px_rgba(0,0,0,0.02)] overflow-y-auto">

            <!-- Panel Upload -->
            <div id="panel-upload" class="flex flex-col p-4 border-b border-slate-100 shrink-0">
                <div class="border-2 border-dashed border-slate-300 rounded-lg p-3 text-center cursor-pointer hover:border-primary hover:bg-sky-50 transition-colors mb-3 flex flex-col items-center justify-center" id="btn-upload-trigger">
                    <div class="w-8 h-8 bg-sky-100 text-primary rounded-full flex items-center justify-center mb-1.5">
                        <i class="fa-solid fa-arrow-up-from-bracket text-xs"></i>
                    </div>
                    <p class="text-xs font-semibold text-slate-700">Upload Foto</p>
                    <p class="text-[0.6rem] text-slate-500 mt-0.5">Drag & Drop / Klik</p>
                    <input type="file" id="file-upload" multiple accept="image/jpeg, image/png, image/webp" class="hidden">
                </div>

                <div class="flex justify-between items-center mb-3">
                    <h3 class="text-xs font-bold uppercase text-slate-400">Galeri Anda</h3>
                    <span class="text-[0.65rem] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full" id="upload-count">0 foto</span>
                </div>
                
                <div id="uploaded-images" class="grid grid-cols-3 gap-2 pb-2">
                    <!-- Thumbnails appended via JS -->
                </div>
            </div>

            <!-- Panel Template -->
            <div id="panel-template" class="flex flex-col p-4">
                <div class="mb-4">
                    <label class="block text-xs font-semibold text-slate-600 mb-2">Style Kolase</label>
                    <select id="template-category" class="w-full text-sm border border-slate-200 rounded-lg p-2 focus:border-primary focus:ring-1 focus:ring-primary outline-none mb-2">
                        <option value="grid">Basic Layouts</option>
                        <option value="polaroid">Polaroid Style</option>
                        <option value="shape">Shape Layouts</option>
                    </select>
                    
                    <label class="block text-xs font-semibold text-slate-600 mb-2 mt-3">Filter Jumlah Foto</label>
                    <select id="template-filter-count" class="w-full text-sm border border-slate-200 rounded-lg p-2 focus:border-primary focus:ring-1 focus:ring-primary outline-none">
                        <option value="all">Semua Jumlah</option>
                        <option value="1">1 Foto</option>
                        <option value="2">2 Foto</option>
                        <option value="3">3 Foto</option>
                        <option value="4">4 Foto</option>
                        <option value="6">6 Foto</option>
                        <option value="9">9 Foto</option>
                        <option value="12">12 Foto</option>
                    </select>
                </div>
                
                <div class="bg-indigo-50 border border-indigo-100 rounded-lg p-3 mb-4">
                    <label class="block text-xs font-bold text-indigo-900 mb-1">Custom Random Auto</label>
                    <p class="text-[0.6rem] text-indigo-600 mb-2 leading-tight">Sistem akan otomatis membelah kotak sesuai jumlah foto.</p>
                    <div class="flex gap-2">
                        <input type="number" id="input-random-count" min="2" max="100" placeholder="Jml Foto" class="w-20 text-sm border border-indigo-200 rounded p-1.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none">
                        <button id="btn-generate-random" class="flex-1 bg-indigo-600 text-white text-xs font-bold rounded shadow-sm hover:bg-indigo-700">Generate</button>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3" id="template-list">
                    <!-- Templates appended via JS -->
                </div>
            </div>
        </aside>

        <!-- Center Canvas Area -->
        <main class="flex-1 bg-slate-100 flex flex-col relative overflow-hidden" id="canvas-wrapper">
            
            <!-- Toolbar Canvas -->
            <div class="absolute top-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur rounded-full shadow-sm border border-slate-200 px-4 py-2 flex gap-3 z-10 text-slate-600">
                <button class="hover:text-primary transition-colors text-sm" id="btn-zoom-in" title="Zoom In"><i class="fa-solid fa-magnifying-glass-plus"></i></button>
                <div class="w-px h-4 bg-slate-300 self-center"></div>
                <button class="hover:text-primary transition-colors text-sm" id="btn-zoom-out" title="Zoom Out"><i class="fa-solid fa-magnifying-glass-minus"></i></button>
                <div class="w-px h-4 bg-slate-300 self-center"></div>
                <button class="hover:text-primary transition-colors text-sm" id="btn-fit-screen" title="Fit to Screen"><i class="fa-solid fa-expand"></i></button>
            </div>

            <div class="flex-1 overflow-auto flex items-center justify-center p-8" id="scroll-container">
                <div class="shadow-[0_8px_30px_rgb(0,0,0,0.12)] relative" id="canvas-container">
                    <canvas id="main-canvas"></canvas>
                </div>
            </div>
        </main>

        <!-- Right Sidebar (Properties) -->
        <aside class="w-64 bg-white border-l border-slate-200 flex flex-col shrink-0 overflow-y-auto shadow-[-4px_0_24px_rgba(0,0,0,0.02)] z-10">
            
            <!-- Document / Layout Properties -->
            <div id="props-document" class="p-4 flex flex-col gap-6">
                <!-- Ukuran Kertas -->
                <div>
                    <label class="block text-xs font-bold text-slate-500 mb-2 uppercase">Ukuran Kertas</label>
                    <select id="paper-size" class="w-full text-sm border border-slate-200 rounded-lg p-2 focus:border-primary focus:ring-1 focus:ring-primary outline-none mb-2 bg-slate-50">
                        <option value="A4" data-w="210" data-h="297">A4 (210 x 297 mm)</option>
                        <option value="A5" data-w="148" data-h="210">A5 (148 x 210 mm)</option>
                        <option value="A3" data-w="297" data-h="420">A3 (297 x 420 mm)</option>
                        <option value="Letter" data-w="215.9" data-h="279.4">Letter (8.5 x 11 in)</option>
                        <option value="4R" data-w="102" data-h="152">4R (102 x 152 mm)</option>
                        <option value="10R" data-w="254" data-h="305">10R (254 x 305 mm)</option>
                    </select>
                    <div class="flex gap-2">
                        <button id="btn-portrait" class="flex-1 py-1.5 text-xs font-medium rounded border border-slate-200 bg-white shadow-sm text-slate-700">Portrait</button>
                        <button id="btn-landscape" class="flex-1 py-1.5 text-xs font-medium rounded border border-transparent hover:bg-slate-100 text-slate-500">Landscape</button>
                    </div>
                </div>

                <!-- Canvas Background -->
                <div>
                    <label class="block text-xs font-bold text-slate-500 mb-2 uppercase">Background Canvas</label>
                    <div class="flex items-center gap-2">
                        <input type="color" id="canvas-bg-color" value="#ffffff" class="w-8 h-8 rounded cursor-pointer border-0 p-0">
                        <span class="text-xs text-slate-500">Warna Kertas</span>
                    </div>
                </div>

                <hr class="border-slate-100">

                <!-- Spacing & Margin (For Grids) -->
                <div>
                    <label class="block text-xs font-bold text-slate-500 mb-3 uppercase">Pengaturan Tata Letak</label>
                    <div id="props-grid" class="flex flex-col gap-4">
                        <div>
                            <label class="flex justify-between text-xs mb-1 text-slate-600 font-medium"><span>Spacing (Gap)</span> <span id="val-gap" class="text-primary font-bold">0 mm</span></label>
                            <input type="range" id="slider-gap" min="0" max="50" value="0" class="w-full accent-primary h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer">
                        </div>
                        <div>
                            <label class="flex justify-between text-xs mb-1 text-slate-600 font-medium"><span>Margin Kertas</span> <span id="val-margin" class="text-primary font-bold">0 mm</span></label>
                            <input type="range" id="slider-margin" min="0" max="50" value="0" class="w-full accent-primary h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer">
                        </div>
                        <div>
                            <label class="flex justify-between text-xs mb-1 text-slate-600 font-medium"><span>Radius Sudut</span> <span id="val-radius" class="text-primary font-bold">0</span></label>
                            <input type="range" id="slider-radius" min="0" max="100" value="0" class="w-full accent-primary h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer">
                        </div>
                    </div>
                </div>
            </div>

            <!-- In-Frame Edit Properties (Shown when double clicking an image) -->
            <div id="props-inframe" class="p-4 flex flex-col gap-5 hidden bg-indigo-50 border-t border-indigo-100 h-full">
                <div class="flex items-center justify-between mb-2">
                    <h2 class="font-bold text-sm text-indigo-900"><i class="fa-solid fa-crop-simple mr-2"></i>Edit Foto</h2>
                    <button id="btn-inframe-done" class="text-xs font-bold bg-indigo-600 text-white px-3 py-1.5 rounded shadow-sm hover:bg-indigo-700">Selesai</button>
                </div>
                
                <p class="text-[0.65rem] text-indigo-600 mb-2 leading-relaxed">Geser foto pada kanvas secara langsung untuk menyesuaikan posisi (Pan).</p>

                <div>
                    <label class="flex justify-between text-xs mb-1 text-indigo-900 font-medium"><span>Zoom Foto</span> <span id="val-zoom">100%</span></label>
                    <input type="range" id="slider-zoom" min="10" max="300" value="100" class="w-full accent-indigo-600 h-1.5 bg-indigo-200 rounded-lg appearance-none cursor-pointer">
                </div>
                <div>
                    <label class="flex justify-between text-xs mb-1 text-indigo-900 font-medium"><span>Rotasi</span> <span id="val-rotate">0°</span></label>
                    <input type="range" id="slider-rotate" min="-180" max="180" value="0" class="w-full accent-indigo-600 h-1.5 bg-indigo-200 rounded-lg appearance-none cursor-pointer">
                </div>
                
                <div id="container-caption" class="hidden">
                    <label class="block text-xs font-bold text-indigo-900 mb-1">Caption Polaroid</label>
                    <input type="text" id="input-caption" placeholder="Tulis caption..." maxlength="40" class="w-full text-sm border border-indigo-200 rounded p-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" style="font-family: 'Caveat', cursive; font-size: 16px;">
                </div>
                
                <div class="flex gap-2 mt-2">
                    <button id="btn-flip-h" class="flex-1 py-2 bg-white rounded border border-indigo-200 text-indigo-700 hover:bg-indigo-100 text-sm"><i class="fa-solid fa-arrows-left-right"></i></button>
                    <button id="btn-flip-v" class="flex-1 py-2 bg-white rounded border border-indigo-200 text-indigo-700 hover:bg-indigo-100 text-sm"><i class="fa-solid fa-arrows-up-down"></i></button>
                    <button id="btn-remove-photo" class="flex-1 py-2 bg-white rounded border border-red-200 text-red-600 hover:bg-red-50 text-sm"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>

        </aside>
    </div>

    <script src="js/app.js"></script>
    <script src="js/canvas.js"></script>
    <script src="js/upload.js"></script>
    <script src="js/templates.js"></script>
    <script src="js/inframe-edit.js"></script>
</body>
</html>

