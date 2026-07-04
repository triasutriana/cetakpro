// script.js
const qrText = document.getElementById('qr-text');
const colorDark = document.getElementById('qr-color-dark');
const lblColorDark = document.getElementById('lbl-color-dark');
const correctionLevel = document.getElementById('qr-correction');
const btnGenerate = document.getElementById('btn-generate');
const btnDownload = document.getElementById('btn-download');
const qrcodeContainer = document.getElementById('qrcode');
const placeholder = document.getElementById('qr-placeholder');

const logoUpload = document.getElementById('qr-logo-upload');
const logoPreview = document.getElementById('qr-logo-preview');
const logoPreviewContainer = document.getElementById('qr-logo-preview-container');
const btnRemoveLogo = document.getElementById('btn-remove-logo');

let qrcodeObj = null;
let logoImageObj = null;

// Initialize QR Code
function generateQRCode() {
    const text = qrText.value.trim();
    
    if (!text) {
        qrcodeContainer.innerHTML = '';
        placeholder.classList.remove('hidden');
        return;
    }
    
    placeholder.classList.add('hidden');
    qrcodeContainer.innerHTML = ''; // Clear previous

    const options = {
        text: text,
        width: 300,
        height: 300,
        colorDark : colorDark.value,
        colorLight : "rgba(255,255,255,0)",
        correctLevel : QRCode.CorrectLevel[correctionLevel.value] // H, Q, M, L
    };

    try {
        qrcodeObj = new QRCode(qrcodeContainer, options);
        // QRCodejs renders synchronously, but we use a tiny timeout to ensure DOM is updated
        setTimeout(drawLogo, 50);
    } catch (e) {
        console.error(e);
        alert("Gagal membuat QR Code. Pastikan teks tidak terlalu panjang.");
    }
}

function drawLogo() {
    if (!logoImageObj) return;
    
    const canvas = qrcodeContainer.querySelector('canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Calculate logo size (e.g., 22% of QR width)
    const logoSize = canvas.width * 0.22;
    const centerPoint = (canvas.width - logoSize) / 2;
    
    // Draw white protective frame
    const padding = logoSize * 0.1;
    ctx.fillStyle = "#ffffff";
    // Slightly rounded rect for frame
    ctx.beginPath();
    ctx.roundRect(
        centerPoint - padding, 
        centerPoint - padding, 
        logoSize + (padding * 2), 
        logoSize + (padding * 2), 
        8
    );
    ctx.fill();
    
    // Draw the actual logo
    ctx.drawImage(logoImageObj, centerPoint, centerPoint, logoSize, logoSize);
    
    // Update the <img> tag that qrcode.js creates so download and display syncs
    const imgElement = qrcodeContainer.querySelector('img');
    if (imgElement) {
        imgElement.src = canvas.toDataURL("image/png");
    }
}

// Logo Upload Logic
if (logoUpload) {
    logoUpload.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(event) {
            const img = new Image();
            img.onload = function() {
                logoImageObj = img;
                logoPreview.src = event.target.result;
                logoPreviewContainer.classList.remove('hidden');
                logoPreviewContainer.classList.add('flex');
                // Set correction level to High automatically if a logo is uploaded
                correctionLevel.value = 'H'; 
                generateQRCode();
            }
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });
}

if (btnRemoveLogo) {
    btnRemoveLogo.addEventListener('click', function() {
        logoImageObj = null;
        logoUpload.value = '';
        logoPreviewContainer.classList.add('hidden');
        logoPreviewContainer.classList.remove('flex');
        generateQRCode();
    });
}

// Live update labels
colorDark.addEventListener('input', (e) => {
    lblColorDark.textContent = e.target.value;
});



// Update on button click
btnGenerate.addEventListener('click', generateQRCode);

// Trigger initial generation
window.addEventListener('DOMContentLoaded', () => {
    generateQRCode();
});

// Download Logic
btnDownload.addEventListener('click', () => {
    if (!qrText.value.trim()) {
        alert("Masukkan teks terlebih dahulu!");
        return;
    }

    // QRCode.js creates both a <canvas> and an <img>. We grab the img src.
    const imgElement = qrcodeContainer.querySelector('img');
    const canvasElement = qrcodeContainer.querySelector('canvas');
    
    let dataUrl = '';

    if (imgElement && imgElement.src) {
        dataUrl = imgElement.src;
    } else if (canvasElement) {
        dataUrl = canvasElement.toDataURL("image/png");
    }

    if (dataUrl && dataUrl.startsWith('data:image')) {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `QR_Code_${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    } else {
        alert("Silakan tekan tombol 'Buat QR Code' terlebih dahulu.");
    }
});
