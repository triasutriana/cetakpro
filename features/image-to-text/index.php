<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Image to Text (OCR)</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                    },
                    colors: {
                        brand: {
                            50: '#f5f3ff',
                            100: '#ede9fe',
                            500: '#8b5cf6',
                            600: '#7c3aed',
                            900: '#4c1d95',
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
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600">
                <i class="fa-solid fa-file-signature text-lg"></i>
            </div>
            <div>
                <h1 class="font-bold text-slate-900 leading-tight">Image to Text (OCR)</h1>
                <p class="text-xs text-slate-500">Powered by OCR.Space API</p>
            </div>
        </div>
        <a href="../../web-6/index.html" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm">
            <i class="fa-solid fa-house"></i>
            <span>Kembali ke Hub</span>
        </a>
    </nav>

    <!-- Main Content -->
    <main class="flex-1 w-full max-w-6xl mx-auto p-6 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        <!-- Left Panel: Upload -->
        <div class="w-full flex flex-col gap-4">
            <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex items-center justify-between">
                <h3 class="font-bold text-slate-800">Pengaturan Bahasa</h3>
                <select id="language-select" class="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 block p-2.5 outline-none font-medium">
                    <option value="eng" selected>Inggris (Default)</option>
                    <option value="ind">Indonesia</option>
                    <option value="spa">Spanyol</option>
                    <option value="fre">Prancis</option>
                    <option value="ger">Jerman</option>
                    <option value="jpn">Jepang</option>
                    <option value="kor">Korea</option>
                </select>
            </div>

            <div class="w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center transition-all duration-300 relative flex flex-col items-center justify-center min-h-[400px]" id="drop-zone">
                
                <!-- Initial State -->
                <div id="upload-prompt" class="max-w-xs mx-auto pointer-events-none transition-opacity duration-300">
                    <div class="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-6 text-brand-500 shadow-inner transition-transform duration-300" id="drop-icon">
                        <i class="fa-solid fa-image text-3xl"></i>
                    </div>
                    <h2 class="text-xl font-bold text-slate-900 mb-2">Unggah Gambar</h2>
                    <p class="text-slate-500 text-sm mb-6">Tarik & lepas file JPG, PNG, atau WebP, atau klik tombol di bawah.</p>
                </div>
                
                <!-- Preview State -->
                <div id="image-preview-container" class="hidden absolute inset-0 p-4 flex-col gap-4 opacity-0 transition-opacity duration-300 bg-white">
                    <div class="w-full flex-1 rounded-xl overflow-hidden relative group bg-slate-100 flex items-center justify-center border border-slate-200 min-h-[250px]">
                        <img id="image-preview" class="max-w-full max-h-full object-contain" src="" alt="Preview">
                        <div class="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm z-20">
                            <button id="btn-change-image" class="bg-white text-slate-800 px-4 py-2 rounded-lg font-bold shadow-lg hover:scale-105 transition-transform text-sm pointer-events-auto">
                                Ganti Gambar
                            </button>
                        </div>
                    </div>
                    <button type="button" id="btn-extract" onclick="extractText()" class="w-full bg-brand-600 hover:bg-brand-500 text-white py-3.5 rounded-xl font-bold shadow-md shadow-brand-500/20 active:scale-95 transition-all text-base flex items-center justify-center gap-2">
                        <i class="fa-solid fa-wand-magic-sparkles"></i> Ekstrak Teks Sekarang
                    </button>
                </div>

                <input type="file" id="file-input" class="hidden" accept="image/jpeg, image/png, image/webp" />
                <button id="btn-select-file" onclick="document.getElementById('file-input').click()" class="bg-brand-600 hover:bg-brand-500 text-white px-8 py-3.5 rounded-xl font-semibold transition-all shadow-md shadow-brand-500/20 active:scale-95 relative z-10">
                    Pilih File Gambar
                </button>
            </div>
        </div>

        <!-- Right Panel: Result -->
        <div class="w-full h-full flex flex-col min-h-[480px]">
            <div class="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden relative">
                
                <!-- Header -->
                <div class="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
                    <h3 class="font-bold text-slate-800 flex items-center gap-2">
                        <i class="fa-solid fa-align-left text-brand-500"></i> Hasil Teks
                    </h3>
                    <div id="result-actions" class="flex gap-2 items-center" style="display: none;">
                        <span id="copy-toast" class="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded opacity-0 transition-opacity duration-300 hidden">Tersalin otomatis!</span>
                        <button id="btn-copy" class="text-slate-500 hover:text-brand-600 bg-white border border-slate-200 hover:border-brand-200 w-8 h-8 rounded-md flex items-center justify-center transition-colors hidden" title="Salin ke Clipboard">
                            <i class="fa-regular fa-copy"></i>
                        </button>
                    </div>
                </div>

                <!-- Content Area -->
                <div class="flex-1 relative bg-white">
                    
                    <!-- Empty State -->
                    <div id="empty-state" class="absolute inset-0 flex flex-col items-center justify-center text-slate-400 p-8 text-center transition-opacity duration-300">
                        <i class="fa-regular fa-file-lines text-4xl mb-3 opacity-50"></i>
                        <p class="text-sm">Teks hasil ekstraksi akan muncul di sini.<br/>Unggah gambar terlebih dahulu.</p>
                    </div>

                    <!-- Loading State -->
                    <div id="loading-state" class="hidden absolute inset-0 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm z-10 opacity-0 transition-opacity duration-300">
                        <i class="fa-solid fa-circle-notch fa-spin text-4xl text-brand-500 mb-4"></i>
                        <h3 class="font-bold text-slate-800">Sedang Mengekstraksi...</h3>
                        <p class="text-slate-500 text-xs mt-1">Sistem sedang membaca teks dari gambar.</p>
                    </div>

                    <!-- Text Area -->
                    <textarea id="result-text" class="hidden absolute inset-0 w-full h-full p-6 text-slate-700 leading-relaxed resize-none outline-none focus:ring-inset focus:ring-2 focus:ring-brand-500/20 custom-scroll bg-transparent" placeholder="Hasil ekstraksi teks..."></textarea>
                </div>
            </div>
        </div>

    </main>

    <script>
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const btnSelectFile = document.getElementById('btn-select-file');
const uploadPrompt = document.getElementById('upload-prompt');
const imagePreviewContainer = document.getElementById('image-preview-container');
const imagePreview = document.getElementById('image-preview');
const btnChangeImage = document.getElementById('btn-change-image');
const languageSelect = document.getElementById('language-select');

const emptyState = document.getElementById('empty-state');
const loadingState = document.getElementById('loading-state');
const resultText = document.getElementById('result-text');
const resultActions = document.getElementById('result-actions');
const btnCopy = document.getElementById('btn-copy');
const copyToast = document.getElementById('copy-toast');
const btnExtract = document.getElementById('btn-extract');

let currentFile = null;

// Drag events
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
        handleFile(e.dataTransfer.files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

btnChangeImage.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
});

async function handleFile(file) {
    if (!file.type.match('image/jpeg') && !file.type.match('image/png') && !file.type.match('image/webp')) {
        alert('Format file tidak didukung. Harap unggah JPG, PNG, atau WebP.');
        return;
    }
    
    // OCR.space free tier limit is 1024KB (1MB)
    if (file.size > 1024 * 1024) {
        alert('Ukuran gambar maksimal adalah 1MB untuk OCR. Silakan kompres gambar Anda terlebih dahulu.');
        return;
    }
    
    currentFile = file;

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
        imagePreview.src = e.target.result;
        uploadPrompt.classList.add('hidden');
        btnSelectFile.classList.add('hidden');
        
        imagePreviewContainer.classList.remove('hidden');
        imagePreviewContainer.classList.add('flex');
        // Trigger reflow for opacity transition
        void imagePreviewContainer.offsetWidth;
        imagePreviewContainer.classList.remove('opacity-0');
    };
    reader.readAsDataURL(file);

    resetResultState();
}

async function extractText() {
    if (!currentFile) {
        alert('Harap unggah gambar terlebih dahulu!');
        return;
    }
    
    // Prepare UI for extraction
    emptyState.classList.add('hidden');
    resultText.classList.add('hidden');
    resultActions.style.display = 'none';
    
    loadingState.classList.remove('hidden');
    loadingState.classList.remove('opacity-0');
    
    btnExtract.disabled = true;
    btnExtract.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Memproses...';

    const formData = new FormData();
    formData.append('image', currentFile);
    formData.append('language', languageSelect.value);

    try {
        const response = await fetch('extract.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (!response.ok || data.error) {
            throw new Error(data.error || 'Terjadi kesalahan saat mengekstraksi teks.');
        }

        if (data.IsErroredOnProcessing) {
            throw new Error(data.ErrorMessage ? data.ErrorMessage[0] : 'OCR Processing Error');
        }

        let parsedText = '';
        if (data.ParsedResults && data.ParsedResults.length > 0) {
            parsedText = data.ParsedResults[0].ParsedText;
        }

        if (!parsedText || parsedText.trim() === '') {
            parsedText = 'Teks tidak ditemukan dalam gambar ini.';
        }

        showResult(parsedText);
    } catch (err) {
        alert('Error: ' + err.message);
        resetResultState();
    } finally {
        btnExtract.disabled = false;
        btnExtract.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Ekstrak Teks Sekarang';
    }
}

function showResult(text) {
    loadingState.classList.add('hidden');
    emptyState.classList.add('hidden');
    
    resultText.value = text;
    resultText.classList.remove('hidden');
    
    resultActions.style.display = 'flex';
    btnCopy.classList.remove('hidden');
    
    // Auto copy
    copyToClipboard(text, true);
}

function resetResultState() {
    loadingState.classList.add('hidden');
    resultText.classList.add('hidden');
    resultActions.style.display = 'none';
    
    emptyState.classList.remove('hidden');
    emptyState.classList.remove('opacity-0');
}

function copyToClipboard(text, isAuto = false) {
    navigator.clipboard.writeText(text).then(() => {
        if (isAuto) {
            copyToast.textContent = 'Tersalin otomatis!';
        } else {
            copyToast.textContent = 'Disalin!';
        }
        
        copyToast.classList.remove('hidden');
        void copyToast.offsetWidth;
        copyToast.classList.remove('opacity-0');
        
        setTimeout(() => {
            copyToast.classList.add('opacity-0');
            setTimeout(() => {
                copyToast.classList.add('hidden');
            }, 300);
        }, 3000);
    }).catch(err => {
        console.error('Failed to copy text: ', err);
    });
}

btnCopy.addEventListener('click', () => {
    copyToClipboard(resultText.value, false);
});
    </script>
</body>
</html>

