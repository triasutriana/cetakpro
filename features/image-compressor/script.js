const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const loadingState = document.getElementById('loading-state');
const resultState = document.getElementById('result-state');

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

function formatBytes(bytes, decimals = 2) {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

async function handleFile(file) {
    if (!file.type.match('image/jpeg') && !file.type.match('image/png') && !file.type.match('image/webp')) {
        alert('Format file tidak didukung. Harap unggah JPG, PNG, atau WebP.');
        return;
    }

    dropZone.classList.add('hidden');
    resultState.classList.add('hidden');
    loadingState.classList.remove('hidden');

    const formData = new FormData();
    formData.append('image', file);

    try {
        const response = await fetch('compress.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (!response.ok || data.error) {
            throw new Error(data.error || 'Terjadi kesalahan saat mengompresi gambar.');
        }

        showResult(data.input.size, data.output.size, data.output.url);
    } catch (err) {
        alert(err.message);
        resetState();
    }
}

function showResult(originalSize, compressedSize, downloadUrl) {
    loadingState.classList.add('hidden');
    
    const savingsBytes = originalSize - compressedSize;
    const savingsPercent = Math.round((savingsBytes / originalSize) * 100);

    document.getElementById('size-original').textContent = formatBytes(originalSize);
    document.getElementById('size-compressed').textContent = formatBytes(compressedSize);
    document.getElementById('result-savings').textContent = `Anda menghemat ${savingsPercent}% ukuran file (${formatBytes(savingsBytes)}).`;
    
    const downloadBtn = document.getElementById('btn-download');
    downloadBtn.href = downloadUrl;
    
    resultState.classList.remove('hidden');
}

function resetState() {
    fileInput.value = '';
    loadingState.classList.add('hidden');
    resultState.classList.add('hidden');
    dropZone.classList.remove('hidden');
}

document.getElementById('btn-reset').addEventListener('click', resetState);
