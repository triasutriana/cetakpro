// script.js
const imageUpload = document.getElementById('image-upload');
const deviceBtns = document.querySelectorAll('.device-btn');
const bgColorInput = document.getElementById('bg-color');
const btnTransparent = document.getElementById('btn-transparent');
const btnDownload = document.getElementById('btn-download');

const exportCanvas = document.getElementById('export-canvas');
const placeholder = document.getElementById('canvas-placeholder');
const mockupLaptop = document.getElementById('mockup-laptop');
const mockupPhone = document.getElementById('mockup-phone');
const mockupImages = document.querySelectorAll('.mockup-img');

let currentDevice = 'laptop';
let hasImage = false;

// Device Selection
deviceBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Reset styles
        deviceBtns.forEach(b => {
            b.classList.remove('border-rose-500', 'text-rose-400');
            b.classList.add('border-white/10', 'text-slate-400');
        });
        
        // Active style
        btn.classList.add('border-rose-500', 'text-rose-400');
        btn.classList.remove('border-white/10', 'text-slate-400');
        
        currentDevice = btn.dataset.device;
        updateMockupView();
    });
});

function updateMockupView() {
    if(!hasImage) return;
    
    mockupLaptop.classList.add('hidden');
    mockupPhone.classList.add('hidden');

    if (currentDevice === 'laptop') {
        mockupLaptop.classList.remove('hidden');
    } else {
        mockupPhone.classList.remove('hidden');
    }
}

// Background Color
bgColorInput.addEventListener('input', (e) => {
    exportCanvas.style.backgroundColor = e.target.value;
});

btnTransparent.addEventListener('click', () => {
    exportCanvas.style.backgroundColor = 'transparent';
});

// Image Upload
imageUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            mockupImages.forEach(img => {
                img.src = e.target.result;
            });
            hasImage = true;
            placeholder.classList.add('hidden');
            updateMockupView();
        };
        reader.readAsDataURL(file);
        
        // Update label
        e.target.previousElementSibling.textContent = file.name;
    }
});

// Download using html2canvas
btnDownload.addEventListener('click', () => {
    if (!hasImage) {
        alert("Silakan unggah gambar screenshot terlebih dahulu!");
        return;
    }

    // Add loading state
    const originalText = btnDownload.innerHTML;
    btnDownload.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Memproses...';
    btnDownload.disabled = true;

    html2canvas(exportCanvas, {
        backgroundColor: exportCanvas.style.backgroundColor === 'transparent' ? null : exportCanvas.style.backgroundColor,
        scale: 2 // High resolution
    }).then(canvas => {
        const dataURL = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = dataURL;
        a.download = `mockup_${currentDevice}_${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        // Restore button
        btnDownload.innerHTML = originalText;
        btnDownload.disabled = false;
    }).catch(err => {
        console.error("Error generating mockup:", err);
        alert("Terjadi kesalahan saat memproses gambar.");
        btnDownload.innerHTML = originalText;
        btnDownload.disabled = false;
    });
});
