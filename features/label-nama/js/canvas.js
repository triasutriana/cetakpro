// canvas.js - Fabric setup and PDF Export

const EDIT_DPI = 150; // Use 150 DPI for editing to keep it fast
const MM_TO_PX = EDIT_DPI / 25.4;

let canvas;
let currentScale = 1;
const MIN_SCALE = 0.1;
const MAX_SCALE = 5;
window.paperConfig = {
    wMM: 210,
    hMM: 297,
    orientation: 'portrait'
};

document.addEventListener('DOMContentLoaded', () => {
    initCanvas();
    initPaperSettings();
    initZoomUI();
    initExport();
});

function initCanvas() {
    canvas = new fabric.Canvas('main-canvas', {
        backgroundColor: '#ffffff',
        selection: false,
        preserveObjectStacking: true
    });
    window.canvasObj = canvas;
    
    // Disable interaction for labels to prevent accidental moving
    fabric.Object.prototype.set({
        selectable: false,
        evented: false
    });

    applyPaperSize();
}

function applyPaperSize() {
    const wPx = Math.round(window.paperConfig.wMM * MM_TO_PX);
    const hPx = Math.round(window.paperConfig.hMM * MM_TO_PX);

    canvas.setWidth(wPx);
    canvas.setHeight(hPx);
    
    fitToScreen();
    canvas.renderAll();
}

function fitToScreen() {
    const container = document.getElementById('scroll-container');
    const wrapper = document.getElementById('canvas-container');
    
    if(!container || !wrapper || !canvas) return;
    
    const sw = container.clientWidth - 40; // 40px padding
    const sh = container.clientHeight - 40;
    const cw = canvas.getWidth() || 1;
    const ch = canvas.getHeight() || 1;
    
    // Fit scale
    const scale = Math.min(sw / cw, sh / ch, 1);
    applyZoom(scale, true);
}

function applyZoom(scale, isFit = false) {
    if (!canvas) return;
    currentScale = scale;
    
    const container = document.getElementById('scroll-container');
    const wrapper = document.getElementById('canvas-container');
    const textZoom = document.getElementById('zoom-text');
    
    const cw = canvas.getWidth() || 1;
    const ch = canvas.getHeight() || 1;
    
    // Update wrapper size so scrollbars work natively
    wrapper.style.width = `${cw * scale}px`;
    wrapper.style.height = `${ch * scale}px`;
    
    const fabricContainer = wrapper.querySelector('.canvas-container');
    if (fabricContainer) {
        fabricContainer.style.transform = `scale(${scale})`;
        fabricContainer.style.transformOrigin = 'top left';
    }
    
    // Manage centering via CSS classes depending on if it fits or overflows
    if (container) {
        if (cw * scale < container.clientWidth - 32 && ch * scale < container.clientHeight - 32) {
            container.classList.add('items-center');
            container.classList.remove('items-start');
        } else {
            container.classList.remove('items-center');
            container.classList.add('items-start');
        }
    }
    
    if (textZoom) {
        textZoom.textContent = isFit ? 'Fit' : Math.round(scale * 100) + '%';
    }
}

function initZoomUI() {
    const btnIn = document.getElementById('btn-zoom-in');
    const btnOut = document.getElementById('btn-zoom-out');
    const btnFit = document.getElementById('btn-zoom-fit');
    const container = document.getElementById('scroll-container');
    
    if (btnIn) btnIn.addEventListener('click', () => {
        let newScale = currentScale * 1.2;
        if (newScale > MAX_SCALE) newScale = MAX_SCALE;
        applyZoom(newScale);
    });
    
    if (btnOut) btnOut.addEventListener('click', () => {
        let newScale = currentScale / 1.2;
        if (newScale < MIN_SCALE) newScale = MIN_SCALE;
        applyZoom(newScale);
    });
    
    if (btnFit) btnFit.addEventListener('click', fitToScreen);
    
    // Mouse wheel zoom (Ctrl + Scroll)
    if (container) {
        container.addEventListener('wheel', (e) => {
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                
                const rect = container.getBoundingClientRect();
                const mouseX = e.clientX - rect.left;
                const mouseY = e.clientY - rect.top;
                
                const scrollLeft = container.scrollLeft;
                const scrollTop = container.scrollTop;
                
                // Canvas coordinate at mouse position
                const pointX = (mouseX + scrollLeft) / currentScale;
                const pointY = (mouseY + scrollTop) / currentScale;
                
                let delta = e.deltaY > 0 ? 0.85 : 1.15;
                let newScale = currentScale * delta;
                
                if (newScale < MIN_SCALE) newScale = MIN_SCALE;
                if (newScale > MAX_SCALE) newScale = MAX_SCALE;
                
                applyZoom(newScale);
                
                // Adjust scroll so the point under mouse remains under mouse
                container.scrollLeft = (pointX * newScale) - mouseX;
                container.scrollTop = (pointY * newScale) - mouseY;
            }
        }, { passive: false });
    }
}

window.addEventListener('resize', fitToScreen);

function initPaperSettings() {
    const paperSel = document.getElementById('paper-size');
    const lblWidth = document.getElementById('label-width');
    const lblHeight = document.getElementById('label-height');
    
    function updateSettings() {
        const option = paperSel.options[paperSel.selectedIndex];
        window.paperConfig.wMM = parseFloat(option.getAttribute('data-w'));
        window.paperConfig.hMM = parseFloat(option.getAttribute('data-h'));
        applyPaperSize();
        if(window.calculateEstimates) window.calculateEstimates();
    }
    
    paperSel.addEventListener('change', updateSettings);
    lblWidth.addEventListener('input', updateSettings);
    lblHeight.addEventListener('input', updateSettings);
}

function initExport() {
    const btnPrint = document.getElementById('btn-print');
    const btnPdf = document.getElementById('btn-export-pdf');
    const btnJpg = document.getElementById('btn-export-jpg');
    
    function getHighQualityDataURL() {
        const dpi = 300;
        const multiplier = dpi / EDIT_DPI;
        return canvas.toDataURL({
            format: 'jpeg',
            quality: 1,
            multiplier: multiplier
        });
    }
    
    if(btnPrint) {
        btnPrint.addEventListener('click', () => {
            const dataURL = getHighQualityDataURL();
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({
                orientation: window.paperConfig.orientation,
                unit: 'mm',
                format: [window.paperConfig.wMM, window.paperConfig.hMM]
            });
            doc.addImage(dataURL, 'JPEG', 0, 0, window.paperConfig.wMM, window.paperConfig.hMM);
            doc.autoPrint();
            window.open(doc.output('bloburl'), '_blank');
        });
    }
    
    if (btnPdf) {
        btnPdf.addEventListener('click', () => {
            const dataURL = getHighQualityDataURL();
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({
                orientation: window.paperConfig.orientation,
                unit: 'mm',
                format: [window.paperConfig.wMM, window.paperConfig.hMM]
            });
            doc.addImage(dataURL, 'JPEG', 0, 0, window.paperConfig.wMM, window.paperConfig.hMM);
            doc.save('CetakPro_Label_Nama.pdf');
        });
    }
    
    if (btnJpg) {
        btnJpg.addEventListener('click', () => {
            const dataURL = getHighQualityDataURL();
            const link = document.createElement('a');
            link.download = 'CetakPro_Label_Nama.jpg';
            link.href = dataURL;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        });
    }
}
