// script.js
const imageUpload = document.getElementById('image-upload');
const textTop = document.getElementById('text-top');
const textBottom = document.getElementById('text-bottom');
const textSize = document.getElementById('text-size');
const sizeVal = document.getElementById('size-val');
const btnDownload = document.getElementById('btn-download');

const canvas = document.getElementById('meme-canvas');
const ctx = canvas.getContext('2d');
const placeholder = document.getElementById('canvas-placeholder');

let currentImage = null;

// Initialize
function init() {
    // We can draw a default blank image or wait for upload
    // For now we wait.
}

// Draw Meme
function updateMeme() {
    if (!currentImage) return;

    // Set canvas dimensions to match image
    canvas.width = currentImage.width;
    canvas.height = currentImage.height;

    // Draw Image
    ctx.drawImage(currentImage, 0, 0);

    // Setup Text Styles
    const fontSize = Math.floor(canvas.height * (textSize.value / 100));
    sizeVal.textContent = textSize.value + '%';
    
    ctx.fillStyle = 'white';
    ctx.strokeStyle = 'black';
    ctx.lineWidth = Math.floor(fontSize / 15);
    if (ctx.lineWidth < 2) ctx.lineWidth = 2; // minimum stroke
    
    // Impact font, fallback to sans-serif
    ctx.font = `bold ${fontSize}px Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    const tTop = textTop.value.toUpperCase();
    const tBottom = textBottom.value.toUpperCase();

    // Draw Top Text
    if (tTop) {
        // Multi-line support could be added here, for simplicity we use 1 line
        ctx.strokeText(tTop, canvas.width / 2, 10);
        ctx.fillText(tTop, canvas.width / 2, 10);
    }

    // Draw Bottom Text
    if (tBottom) {
        ctx.textBaseline = 'bottom';
        ctx.strokeText(tBottom, canvas.width / 2, canvas.height - 10);
        ctx.fillText(tBottom, canvas.width / 2, canvas.height - 10);
    }
}

// Event Listeners
imageUpload.addEventListener('change', (e) => {
    const reader = new FileReader();
    reader.onload = () => {
        const img = new Image();
        img.onload = () => {
            currentImage = img;
            placeholder.classList.add('hidden');
            canvas.classList.remove('opacity-0');
            updateMeme();
        };
        img.src = reader.result;
    };
    if (e.target.files[0]) {
        reader.readAsDataURL(e.target.files[0]);
        // Update label text
        e.target.previousElementSibling.textContent = e.target.files[0].name;
    }
});

textTop.addEventListener('input', updateMeme);
textBottom.addEventListener('input', updateMeme);
textSize.addEventListener('input', updateMeme);

btnDownload.addEventListener('click', () => {
    if (!currentImage) {
        alert("Pilih gambar dasar terlebih dahulu!");
        return;
    }
    
    const dataURL = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataURL;
    a.download = `meme_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
});

init();
