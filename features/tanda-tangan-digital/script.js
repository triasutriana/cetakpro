// script.js
const canvas = document.getElementById('signature-canvas');
const ctx = canvas.getContext('2d');
const btnClear = document.getElementById('btn-clear');
const btnDownload = document.getElementById('btn-download');
const colorBtns = document.querySelectorAll('.color-btn');
const penWidthInput = document.getElementById('pen-width');
const widthDisplay = document.getElementById('width-display');

// Settings
let isDrawing = false;
let currentColor = '#000000';
let currentWidth = 3;
let lastPos = {x: 0, y: 0};
let currentPos = {x: 0, y: 0};

// Set actual canvas resolution based on display size to avoid blurriness
function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    // Use device pixel ratio for sharp drawing
    const dpr = window.devicePixelRatio || 1;
    
    // Save current content before resize
    const data = ctx.getImageData(0, 0, canvas.width || 1, canvas.height || 1);
    const oldW = canvas.width;
    const oldH = canvas.height;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    // Setup context
    ctx.scale(dpr, dpr);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    
    // Restore content if exists
    if (oldW && oldH) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = oldW;
        tempCanvas.height = oldH;
        tempCanvas.getContext('2d').putImageData(data, 0, 0);
        ctx.drawImage(tempCanvas, 0, 0, oldW / dpr, oldH / dpr);
    }
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas(); // Initial setup

// Drawing Functions
function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if (e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }

    return {
        x: clientX - rect.left,
        y: clientY - rect.top
    };
}

function startDrawing(e) {
    isDrawing = true;
    const pos = getPos(e);
    lastPos = pos;
    currentPos = pos;
    
    // Draw a dot just in case user clicks without dragging
    ctx.beginPath();
    ctx.fillStyle = currentColor;
    ctx.arc(pos.x, pos.y, currentWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    
    e.preventDefault();
}

function draw(e) {
    if (!isDrawing) return;
    
    const newPos = getPos(e);
    
    ctx.beginPath();
    ctx.moveTo(lastPos.x, lastPos.y);
    
    const midX = (currentPos.x + newPos.x) / 2;
    const midY = (currentPos.y + newPos.y) / 2;
    
    ctx.quadraticCurveTo(currentPos.x, currentPos.y, midX, midY);
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = currentWidth;
    ctx.stroke();
    
    lastPos = { x: midX, y: midY };
    currentPos = newPos;
    
    e.preventDefault();
}

function stopDrawing() {
    if(!isDrawing) return;
    
    // Finish the curve
    ctx.beginPath();
    ctx.moveTo(lastPos.x, lastPos.y);
    ctx.lineTo(currentPos.x, currentPos.y);
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = currentWidth;
    ctx.stroke();
    
    isDrawing = false;
    ctx.closePath();
}

// Mouse Events
canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseout', stopDrawing);

// Touch Events
canvas.addEventListener('touchstart', startDrawing, {passive: false});
canvas.addEventListener('touchmove', draw, {passive: false});
canvas.addEventListener('touchend', stopDrawing);
canvas.addEventListener('touchcancel', stopDrawing);

// Tools
colorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        colorBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentColor = btn.dataset.color;
    });
});

penWidthInput.addEventListener('input', (e) => {
    currentWidth = e.target.value;
    widthDisplay.textContent = currentWidth + 'px';
});

btnClear.addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
});

btnDownload.addEventListener('click', () => {
    // Generate a temporary canvas to get the non-scaled data
    const rect = canvas.getBoundingClientRect();
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = rect.width;
    tempCanvas.height = rect.height;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.drawImage(canvas, 0, 0, rect.width, rect.height);
    
    const dataURL = tempCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataURL;
    a.download = `signature_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
});
