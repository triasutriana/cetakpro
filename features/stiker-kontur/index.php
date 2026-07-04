<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pembuat Stiker Kontur</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        
        body {
            font-family: 'Inter', sans-serif;
            background-color: #f3f4f6;
        }

        /* Pola Papan Catur untuk Latar Belakang Transparan */
        .checkerboard {
            background-color: #e5e7eb;
            background-image: 
                linear-gradient(45deg, #d1d5db 25%, transparent 25%, transparent 75%, #d1d5db 75%, #d1d5db),
                linear-gradient(45deg, #d1d5db 25%, transparent 25%, transparent 75%, #d1d5db 75%, #d1d5db);
            background-size: 20px 20px;
            background-position: 0 0, 10px 10px;
        }

        /* Efek bayangan stiker agar terlihat realistis */
        .sticker-shadow {
            filter: drop-shadow(0 10px 15px rgba(0, 0, 0, 0.2));
            transition: transform 0.2s ease-in-out;
        }
        
        .sticker-shadow:hover {
            transform: scale(1.02);
        }

        /* Styling kustom untuk input range (slider) */
        input[type=range] {
            -webkit-appearance: none;
            width: 100%;
            background: transparent;
        }
        input[type=range]::-webkit-slider-thumb {
            -webkit-appearance: none;
            height: 18px;
            width: 18px;
            border-radius: 50%;
            background: #4f46e5;
            cursor: pointer;
            margin-top: -6px;
        }
        input[type=range]::-webkit-slider-runnable-track {
            width: 100%;
            height: 6px;
            cursor: pointer;
            background: #e5e7eb;
            border-radius: 4px;
        }

        /* Styling kustom untuk color picker */
        input[type="color"] {
            -webkit-appearance: none;
            border: none;
            width: 100%;
            height: 40px;
            border-radius: 0.5rem;
            cursor: pointer;
            padding: 0;
            overflow: hidden;
        }
        input[type="color"]::-webkit-color-swatch-wrapper {
            padding: 0;
        }
        input[type="color"]::-webkit-color-swatch {
            border: none;
            border-radius: 0.5rem;
            box-shadow: inset 0 0 0 1px rgba(0,0,0,0.1);
        }
    </style>
</head>
<body class="h-screen flex flex-col md:flex-row overflow-hidden text-gray-800">

    <!-- Panel Kontrol (Kiri) -->
    <aside class="w-full md:w-80 lg:w-96 bg-white flex flex-col h-auto md:h-full shadow-xl z-10 overflow-y-auto">
        <div class="p-6 border-b border-gray-100">
            <div class="flex items-center justify-between">
                <h1 class="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <i data-lucide="sticker" class="text-indigo-600"></i>
                    Stiker<span class="text-indigo-600">Gen</span>
                </h1>
                <a href="../../dashboard" class="text-gray-400 hover:text-gray-600 transition-colors" title="Kembali ke Dashboard">
                    <i data-lucide="x" class="w-6 h-6"></i>
                </a>
            </div>
            <p class="text-sm text-gray-500 mt-1">Buat kontur stiker otomatis dari gambar transparan.</p>
        </div>

        <div class="p-6 flex-1 flex flex-col gap-6">
            <!-- Unggah Gambar -->
            <div class="space-y-3">
                <label class="block text-sm font-semibold text-gray-700">1. Unggah Gambar (PNG/WebP)</label>
                <div id="dropzone" class="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center text-center hover:bg-gray-50 hover:border-indigo-400 transition-colors cursor-pointer group">
                    <i data-lucide="upload-cloud" class="w-8 h-8 text-gray-400 group-hover:text-indigo-500 mb-2"></i>
                    <p class="text-sm font-medium text-gray-600">Pilih file atau tarik ke sini</p>
                    <p class="text-xs text-gray-400 mt-1">Disarankan: Latar transparan</p>
                    <input type="file" id="fileInput" class="hidden" accept="image/png, image/webp, image/jpeg" />
                </div>
            </div>

            <!-- Kontrol Ketebalan -->
            <div class="space-y-3" id="controls" style="opacity: 0.5; pointer-events: none;">
                <label class="flex justify-between text-sm font-semibold text-gray-700">
                    <span>2. Lebar Kontur</span>
                    <span id="widthValue" class="text-indigo-600 font-bold">15px</span>
                </label>
                <input type="range" id="borderWidth" min="0" max="100" value="15" class="w-full" />
                
                <div class="pt-4 space-y-3">
                    <label class="block text-sm font-semibold text-gray-700">3. Warna Kontur</label>
                    <div class="flex items-center gap-3">
                        <input type="color" id="borderColor" value="#ffffff" class="w-full h-10" />
                    </div>
                </div>
            </div>
        </div>

        <div class="p-6 border-t border-gray-100 bg-gray-50">
            <button id="downloadBtn" disabled class="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors">
                <i data-lucide="download" class="w-5 h-5"></i>
                Unduh Stiker
            </button>
        </div>
    </aside>

    <!-- Area Pratinjau (Kanan) -->
    <main class="flex-1 checkerboard relative flex items-center justify-center p-4 md:p-12 overflow-hidden h-full min-h-[50vh]">
        
        <!-- Status Kosong -->
        <div id="emptyState" class="absolute inset-0 flex flex-col items-center justify-center text-gray-500 pointer-events-none z-0">
            <div class="bg-white/80 backdrop-blur px-6 py-4 rounded-2xl shadow-sm flex flex-col items-center border border-gray-200">
                <i data-lucide="image" class="w-12 h-12 text-gray-300 mb-3"></i>
                <p class="font-medium text-gray-600">Belum ada gambar</p>
                <p class="text-sm text-gray-400">Silakan unggah gambar di panel kiri.</p>
            </div>
        </div>

        <!-- Kanvas Hasil -->
        <div class="relative max-w-full max-h-full flex items-center justify-center z-10">
            <canvas id="resultCanvas" class="hidden max-w-full max-h-full object-contain sticker-shadow rounded-sm"></canvas>
        </div>

        <!-- Petunjuk Paste -->
        <div class="absolute bottom-4 right-4 bg-gray-900/60 backdrop-blur text-white text-xs px-3 py-1.5 rounded-full shadow-lg pointer-events-none">
            <span class="flex items-center gap-1.5"><i data-lucide="clipboard" class="w-3 h-3"></i> Bisa juga paste (Ctrl+V)</span>
        </div>
    </main>

    <script>
        // Inisialisasi Ikon Lucide
        lucide.createIcons();

        // Elemen DOM
        const dropzone = document.getElementById('dropzone');
        const fileInput = document.getElementById('fileInput');
        const canvas = document.getElementById('resultCanvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const emptyState = document.getElementById('emptyState');
        const controls = document.getElementById('controls');
        const downloadBtn = document.getElementById('downloadBtn');
        
        // Input Kontrol
        const borderWidthInput = document.getElementById('borderWidth');
        const widthValueDisplay = document.getElementById('widthValue');
        const borderColorInput = document.getElementById('borderColor');

        // State Aplikasi
        let currentImage = null;
        let renderTimeout = null;

        // --- Event Listeners ---

        // Klik Dropzone
        dropzone.addEventListener('click', () => fileInput.click());

        // File Input Berubah
        fileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                handleFile(e.target.files[0]);
            }
        });

        // Drag & Drop
        dropzone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropzone.classList.add('border-indigo-500', 'bg-indigo-50');
        });
        dropzone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            dropzone.classList.remove('border-indigo-500', 'bg-indigo-50');
        });
        dropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropzone.classList.remove('border-indigo-500', 'bg-indigo-50');
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleFile(e.dataTransfer.files[0]);
            }
        });

        // Paste dari Clipboard
        window.addEventListener('paste', (e) => {
            if (e.clipboardData && e.clipboardData.files && e.clipboardData.files.length > 0) {
                const file = e.clipboardData.files[0];
                if (file.type.startsWith('image/')) {
                    handleFile(file);
                }
            }
        });

        // Sliders & Colors (Debounced render)
        borderWidthInput.addEventListener('input', (e) => {
            widthValueDisplay.textContent = e.target.value + 'px';
            scheduleRender();
        });
        borderColorInput.addEventListener('input', scheduleRender);

        // Download Button
        downloadBtn.addEventListener('click', () => {
            if (!currentImage) return;
            const link = document.createElement('a');
            link.download = `stiker-${Date.now()}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        });


        // --- Core Logic ---

        function handleFile(file) {
            if (!file.type.startsWith('image/')) {
                alert('Tolong unggah file gambar yang valid.');
                return;
            }

            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    currentImage = img;
                    
                    // Update UI
                    emptyState.classList.add('hidden');
                    canvas.classList.remove('hidden');
                    controls.style.opacity = '1';
                    controls.style.pointerEvents = 'auto';
                    downloadBtn.disabled = false;
                    
                    // Render Stiker
                    renderSticker();
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        }

        function scheduleRender() {
            if (renderTimeout) cancelAnimationFrame(renderTimeout);
            renderTimeout = requestAnimationFrame(renderSticker);
        }

        function renderSticker() {
            if (!currentImage) return;

            const borderWidth = parseInt(borderWidthInput.value);
            const borderColor = borderColorInput.value;

            // 1. Siapkan dimensi kanvas utama dengan tambahan ruang untuk kontur
            canvas.width = currentImage.width + (borderWidth * 2);
            canvas.height = currentImage.height + (borderWidth * 2);
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (borderWidth === 0) {
                // Jika lebar 0, gambar saja tanpa kontur
                ctx.drawImage(currentImage, 0, 0);
                return;
            }

            // 2. Buat kanvas sementara (offscreen) untuk menggambar siluet/kontur
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = canvas.width;
            tempCanvas.height = canvas.height;
            const tempCtx = tempCanvas.getContext('2d', { willReadFrequently: true });

            // 3. Gambar gambar asli berulang kali dalam pola melingkar
            // Ini membuat "bayangan" tebal di sekitar gambar.
            // Semakin tebal kontur, semakin banyak langkah (steps) diperlukan agar mulus.
            const steps = Math.max(36, Math.ceil(borderWidth * 1.5)); 
            const angleStep = (Math.PI * 2) / steps;

            for (let i = 0; i < steps; i++) {
                const angle = i * angleStep;
                const x = borderWidth + borderWidth * Math.cos(angle);
                const y = borderWidth + borderWidth * Math.sin(angle);
                tempCtx.drawImage(currentImage, x, y);
            }

            // 4. Warnai seluruh siluet tebal tersebut dengan warna pilihan pengguna
            // 'source-in' mempertahankan bentuk alpha (transparansi), tapi mengganti warnanya
            tempCtx.globalCompositeOperation = 'source-in';
            tempCtx.fillStyle = borderColor;
            tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

            // 5. Hardening (Opsional tapi disarankan):
            // Proses gambar sementara untuk menghilangkan pinggiran semi-transparan 
            // yang diakibatkan oleh penumpukan alpha.
            const imgData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
            const data = imgData.data;
            for (let i = 3; i < data.length; i += 4) {
                // Jika pixel tidak sepenuhnya transparan, jadikan solid opacity (255)
                if (data[i] > 5) { 
                    data[i] = 255; 
                } else {
                    data[i] = 0;
                }
            }
            tempCtx.putImageData(imgData, 0, 0);

            // 6. Gambar hasil kontur padat ke kanvas utama
            ctx.drawImage(tempCanvas, 0, 0);

            // 7. Gambar ulang gambar asli di atas kontur (di tengah)
            ctx.globalCompositeOperation = 'source-over';
            ctx.drawImage(currentImage, borderWidth, borderWidth);
        }

    </script>
</body>
</html>

