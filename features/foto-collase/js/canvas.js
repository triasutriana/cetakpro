// canvas.js - Fabric.js setup and Canvas Operations

const EDIT_DPI = 150;
const MM_TO_PX = EDIT_DPI / 25.4;

let canvas;
let currentPaper = {
    id: 'A4',
    widthMM: 210,
    heightMM: 297,
    orientation: 'portrait'
};

document.addEventListener('DOMContentLoaded', () => {
    initCanvas();
    initPaperControls();
    initExport();
});

function initCanvas() {
    canvas = new fabric.Canvas('main-canvas', {
        backgroundColor: '#ffffff',
        preserveObjectStacking: true,
        selection: false // Disable group selection for easier frame interaction
    });
    window.canvasObj = canvas;

    applyPaperSize();
    
    // Disable default Fabric controls for images if they are inside frames
    fabric.Object.prototype.set({
        transparentCorners: false,
        cornerColor: '#0ea5e9',
        cornerStyle: 'circle',
        borderColor: '#0ea5e9',
        cornerSize: 10,
        padding: 5
    });

    canvas.on('mouse:down', (options) => {
        // If clicking on background and currently in in-frame edit mode, exit edit mode
        if (!options.target && window.exitInFrameEdit) {
            window.exitInFrameEdit();
        }
    });
}

function applyPaperSize() {
    let wMM = currentPaper.widthMM;
    let hMM = currentPaper.heightMM;

    if (currentPaper.orientation === 'landscape') {
        wMM = currentPaper.heightMM;
        hMM = currentPaper.widthMM;
    }

    const wPx = Math.round(wMM * MM_TO_PX);
    const hPx = Math.round(hMM * MM_TO_PX);

    canvas.setWidth(wPx);
    canvas.setHeight(hPx);
    
    const btnFit = document.getElementById('btn-fit-screen');
    if(btnFit) btnFit.click();
    
    canvas.renderAll();
    
    // Trigger grid redraw if needed
    if (window.redrawLayout) window.redrawLayout();
}

function initPaperControls() {
    const selSize = document.getElementById('paper-size');
    const btnPortrait = document.getElementById('btn-portrait');
    const btnLandscape = document.getElementById('btn-landscape');
    const bgColor = document.getElementById('canvas-bg-color');

    selSize.addEventListener('change', (e) => {
        const option = e.target.options[e.target.selectedIndex];
        currentPaper.id = e.target.value;
        currentPaper.widthMM = parseFloat(option.getAttribute('data-w'));
        currentPaper.heightMM = parseFloat(option.getAttribute('data-h'));
        applyPaperSize();
    });

    btnPortrait.addEventListener('click', () => {
        currentPaper.orientation = 'portrait';
        btnPortrait.classList.add('border-slate-200', 'bg-white', 'shadow-sm', 'text-slate-700');
        btnPortrait.classList.remove('border-transparent', 'hover:bg-slate-100', 'text-slate-500');
        btnLandscape.classList.remove('border-slate-200', 'bg-white', 'shadow-sm', 'text-slate-700');
        btnLandscape.classList.add('border-transparent', 'hover:bg-slate-100', 'text-slate-500');
        applyPaperSize();
    });

    btnLandscape.addEventListener('click', () => {
        currentPaper.orientation = 'landscape';
        btnLandscape.classList.add('border-slate-200', 'bg-white', 'shadow-sm', 'text-slate-700');
        btnLandscape.classList.remove('border-transparent', 'hover:bg-slate-100', 'text-slate-500');
        btnPortrait.classList.remove('border-slate-200', 'bg-white', 'shadow-sm', 'text-slate-700');
        btnPortrait.classList.add('border-transparent', 'hover:bg-slate-100', 'text-slate-500');
        applyPaperSize();
    });

    bgColor.addEventListener('input', (e) => {
        canvas.setBackgroundColor(e.target.value, canvas.renderAll.bind(canvas));
    });
}

function initExport() {
    window.exportCanvas = function(format, dpi = 300) {
        if(window.exitInFrameEdit) window.exitInFrameEdit();
        canvas.discardActiveObject();
        canvas.renderAll();

        const multiplier = dpi / EDIT_DPI;

        if (format === 'pdf') {
            exportToPDF(multiplier, dpi);
        } else {
            exportToImage(format, multiplier);
        }
    };
    
    document.getElementById('btn-export-jpg')?.addEventListener('click', () => window.exportCanvas('jpg'));
    document.getElementById('btn-export-pdf')?.addEventListener('click', () => window.exportCanvas('pdf'));
}

function exportToImage(format, multiplier) {
    const dataURL = canvas.toDataURL({
        format: format === 'jpg' ? 'jpeg' : 'png',
        quality: 1,
        multiplier: multiplier
    });

    const link = document.createElement('a');
    link.download = `Collase_${Date.now()}.${format}`;
    link.href = dataURL;
    link.click();
}

function exportToPDF(multiplier, dpi) {
    const dataURL = canvas.toDataURL({
        format: 'jpeg',
        quality: 0.95,
        multiplier: multiplier
    });

    let wMM = currentPaper.widthMM;
    let hMM = currentPaper.heightMM;
    if (currentPaper.orientation === 'landscape') {
        wMM = currentPaper.heightMM;
        hMM = currentPaper.widthMM;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
        orientation: currentPaper.orientation,
        unit: 'mm',
        format: [wMM, hMM]
    });

    doc.addImage(dataURL, 'JPEG', 0, 0, wMM, hMM);
    doc.autoPrint();
    window.open(doc.output('bloburl'), '_blank');
}
