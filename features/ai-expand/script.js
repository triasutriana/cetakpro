// script.js
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const uploadUI = document.getElementById('upload-ui');
const previewUI = document.getElementById('preview-ui');
const imagePreview = document.getElementById('image-preview');
const btnChangeImage = document.getElementById('btn-change-image');

const outputSize = document.getElementById('output-size');
const btnGenerate = document.getElementById('btn-generate');

const resultEmpty = document.getElementById('result-empty');
const resultLoading = document.getElementById('result-loading');
const resultImage = document.getElementById('result-image');
const btnDownload = document.getElementById('btn-download');

let currentFile = null;

// Drag & Drop Handlers
dropZone.addEventListener('click', (e) => {
    if (e.target === btnChangeImage || e.target.closest('#btn-change-image')) return;
    fileInput.click();
});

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

function handleFile(file) {
    if (!file.type.match('image/jpeg') && !file.type.match('image/png') && !file.type.match('image/webp')) {
        alert('Harap unggah file berformat gambar (JPG/PNG/WEBP).');
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        alert('Ukuran gambar terlalu besar. Maksimal 10MB.');
        return;
    }

    currentFile = file;

    // Show Preview
    const reader = new FileReader();
    reader.onload = (e) => {
        imagePreview.src = e.target.result;
        uploadUI.classList.add('hidden');
        previewUI.classList.remove('hidden');
        previewUI.classList.add('flex');
        
        resetResult();
    };
    reader.readAsDataURL(file);
}

function resetResult() {
    resultImage.classList.add('hidden');
    resultImage.src = '';
    btnDownload.classList.add('hidden');
    btnDownload.classList.remove('flex');
    resultEmpty.classList.remove('hidden');
}

// Generate API
btnGenerate.addEventListener('click', async () => {
    if (!currentFile) {
        alert("Silakan unggah gambar utama terlebih dahulu.");
        return;
    }

    // UI Loading state
    btnGenerate.disabled = true;
    btnGenerate.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Sedang Memproses...';
    
    resultEmpty.classList.add('hidden');
    resultImage.classList.add('hidden');
    btnDownload.classList.add('hidden');
    btnDownload.classList.remove('flex');
    
    resultLoading.classList.remove('hidden');

    const formData = new FormData();
    formData.append('image', currentFile);
    formData.append('outputSize', outputSize.value);

    try {
        const response = await fetch('generate.php', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok || data.error) {
            throw new Error(data.error || 'Terjadi kesalahan pada server saat mengekspansi gambar.');
        }

        // Tampilkan hasil
        resultImage.onload = () => {
            resultLoading.classList.add('hidden');
            resultImage.classList.remove('hidden');
            btnDownload.classList.remove('hidden');
            btnDownload.classList.add('flex');
            
            // Setup download
            btnDownload.onclick = () => {
                const a = document.createElement('a');
                a.href = data.image_url;
                a.download = `ai_expand_${Date.now()}.jpg`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            };
        };
        
        resultImage.onerror = () => {
            throw new Error('Gagal memuat gambar dari hasil respon.');
        };

        resultImage.src = data.image_url;

    } catch (error) {
        console.error(error);
        alert(error.message || "Gagal menghubungi server. Pastikan koneksi internet Anda stabil.");
        resetResult();
        resultLoading.classList.add('hidden');
    } finally {
        btnGenerate.disabled = false;
        btnGenerate.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Perluas Gambar Sekarang';
    }
});
