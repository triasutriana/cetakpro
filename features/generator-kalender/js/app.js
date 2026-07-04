// app.js - Main Application Logic for Generator Kalender

let canvas;
let currentYear = 2027;
let currentTemplate = 'wall-1';
let currentGap = 5;
let monthsData = [];

// New State for Multi-Page and Collage
let currentPageIndex = 0;
let totalPages = 1;
let galleryImages = []; 
let placedImages = {}; // key: "pageX_f1", value: dataUrl
let customPageFrames = {}; // key: pageIndex, value: array of frames
let currentBackground = {
    type: 'solid', // solid, gradient, image
    solidColor: '#ffffff',
    gradStart: '#ffffff',
    gradEnd: '#e0e0e0',
    gradDir: 'vertical',
    imageObj: null, // dataUrl
    opacity: 1.0
};

// Undo & Redo History State
let canvasHistory = [];
let historyIndex = -1;
let isHistoryAction = false;
let historyDebounceTimer = null;

document.addEventListener('DOMContentLoaded', () => {
    initCanvas();
    initUI();
    updatePaginationUI();
});

function initCanvas() {
    canvas = new fabric.Canvas('main-canvas', {
        width: 800,
        height: 1131, // A4 Portrait roughly scaled
        backgroundColor: '#ffffff'
    });
    window.canvas = canvas; // EXPOSE TO GLOBALS
    
    // Fit canvas to container roughly
    const wrapper = document.getElementById('canvas-scroll-container');
    const scale = Math.min(
        (wrapper.clientWidth - 64) / canvas.width,
        1
    );
    window.currentZoom = scale;
    
    document.getElementById('canvas-container').style.transform = `scale(${window.currentZoom})`;
    document.getElementById('zoom-level').textContent = `${Math.round(window.currentZoom * 100)}%`;

    // Setup Canvas Drop Event for Drag & Drop Collage
    const container = document.getElementById('canvas-container');
    container.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    });

    container.addEventListener('drop', (e) => {
        e.preventDefault();
        const idxStr = e.dataTransfer.getData('text/plain');
        if (!idxStr) return;
        const idx = parseInt(idxStr);
        if (isNaN(idx) || !galleryImages[idx]) return;
        
        const dataUrl = galleryImages[idx];

        // Calculate drop position relative to canvas
        const rect = container.getBoundingClientRect();
        // Since container is scaled, we must unscale to get canvas coordinates
        const x = (e.clientX - rect.left) / window.currentZoom;
        const y = (e.clientY - rect.top) / window.currentZoom;

        // Ambil definisi frame logis saat ini
        const tpl = window.TemplateManager.getTemplate(currentTemplate);
        let currentFrames = tpl.frames;
        if (currentTemplate === 'desk-landscape' && currentPageIndex === 0) {
            currentFrames = [{ id: 'f1', left: 20, top: 20, width: 760, height: 560 }];
        }
        if (customPageFrames && customPageFrames[currentPageIndex]) {
            currentFrames = customPageFrames[currentPageIndex];
        }

        // Find which frame the user dropped it on based on logical bounds
        const targetFrameDef = currentFrames.find(f => {
            return x >= f.left && x <= f.left + f.width &&
                   y >= f.top && y <= f.top + f.height;
        });

        if (targetFrameDef) {
            const frameKey = `page${currentPageIndex}_${targetFrameDef.id}`;
            placedImages[frameKey] = dataUrl;
            renderCurrentPage();
        }
    });
}

function initUI() {
    const yearSelect = document.getElementById('select-year');
    yearSelect.addEventListener('change', (e) => {
        currentYear = parseInt(e.target.value);
    });

    // Zoom Controls
    const btnZoomIn = document.getElementById('btn-zoom-in');
    const btnZoomOut = document.getElementById('btn-zoom-out');
    const zoomLevel = document.getElementById('zoom-level');
    
    if (btnZoomIn) btnZoomIn.addEventListener('click', () => {
        window.currentZoom += 0.1;
        document.getElementById('canvas-container').style.transform = `scale(${window.currentZoom})`;
        zoomLevel.textContent = `${Math.round(window.currentZoom * 100)}%`;
    });
    
    if (btnZoomOut) btnZoomOut.addEventListener('click', () => {
        window.currentZoom = Math.max(0.1, window.currentZoom - 0.1);
        document.getElementById('canvas-container').style.transform = `scale(${window.currentZoom})`;
        zoomLevel.textContent = `${Math.round(window.currentZoom * 100)}%`;
    });

    // Template Selection
    const selectTemplate = document.getElementById('select-template');
    selectTemplate.addEventListener('change', (e) => {
        currentTemplate = e.target.value;
        const tpl = window.TemplateManager.getTemplate(currentTemplate);
        totalPages = tpl.totalPages;
        currentPageIndex = 0;
        customPageFrames = {}; // Reset custom frames on template change
        updatePaginationUI();
        
        if (monthsData.length > 0) {
            renderCurrentPage();
        } else {
            // initial empty preview
            window.TemplateManager.applyTemplateLayout(currentTemplate, canvas, [], currentYear, placedImages, customPageFrames, currentGap, currentPageIndex, currentBackground);
        }
    });

    // Pagination
    const btnPrevPage = document.getElementById('btn-prev-page');
    const btnNextPage = document.getElementById('btn-next-page');

    btnPrevPage.addEventListener('click', () => {
        if (currentPageIndex > 0) {
            currentPageIndex--;
            updatePaginationUI();
            renderCurrentPage();
        }
    });

    btnNextPage.addEventListener('click', () => {
        if (currentPageIndex < totalPages - 1) {
            currentPageIndex++;
            updatePaginationUI();
            renderCurrentPage();
        }
    });

    // Gap Slider
    const sliderGap = document.getElementById('slider-gap');
    const gapValue = document.getElementById('gap-value');
    sliderGap.addEventListener('input', (e) => {
        currentGap = parseInt(e.target.value);
        gapValue.textContent = currentGap + '%';
        if (monthsData.length > 0) {
            renderCurrentPage();
        }
    });

    // Upload Foto Gallery
    const fileInput = document.getElementById('file-upload');
    fileInput.addEventListener('change', handleGalleryUpload);
    
    // Kolase Generator
    const btnRandomCollage = document.getElementById('btn-random-collage');
    const btnResetCollage = document.getElementById('btn-reset-collage');
    
    btnRandomCollage.addEventListener('click', () => {
        const tpl = window.TemplateManager.getTemplate(currentTemplate);
        
        // Hitung total bounding box dari semua default frames agar kolase memenuhi seluruh area
        let minL = 9999, minT = 9999, maxR = 0, maxB = 0;
        tpl.frames.forEach(f => {
            if (f.left < minL) minL = f.left;
            if (f.top < minT) minT = f.top;
            if (f.left + f.width > maxR) maxR = f.left + f.width;
            if (f.top + f.height > maxB) maxB = f.top + f.height;
        });
        
        let baseFrame = { left: minL, top: minT, width: maxR - minL, height: maxB - minT };
        
        if (currentTemplate === 'desk-landscape' && currentPageIndex === 0) {
            baseFrame = { id: 'f1', left: 20, top: 20, width: 760, height: 560 };
        }
        
        // Bersihkan foto yang sudah ada di halaman ini
        Object.keys(placedImages).forEach(key => {
            if (key.startsWith(`page${currentPageIndex}_`)) delete placedImages[key];
        });

        // Hasilkan kolase baru
        const newFrames = window.TemplateManager.generateRandomCollage(baseFrame.left, baseFrame.top, baseFrame.width, baseFrame.height);
        customPageFrames[currentPageIndex] = newFrames;
        
        renderCurrentPage();
    });

    btnResetCollage.addEventListener('click', () => {
        if (customPageFrames[currentPageIndex]) {
            delete customPageFrames[currentPageIndex];
            Object.keys(placedImages).forEach(key => {
                if (key.startsWith(`page${currentPageIndex}_`)) delete placedImages[key];
            });
            renderCurrentPage();
        }
    });
    
    // Custom Events Logic
    const btnAddEvent = document.getElementById('btn-add-event');
    const customEventsList = document.getElementById('custom-events-list');

    btnAddEvent.addEventListener('click', () => {
        const row = document.createElement('div');
        row.className = 'flex gap-1 items-center bg-white p-1.5 rounded border border-amber-200';
        row.innerHTML = `
            <input type="date" class="custom-event-date text-[10px] border rounded px-1 py-1 w-24 outline-none focus:border-amber-400">
            <input type="text" placeholder="Keterangan Libur..." class="custom-event-desc text-[10px] border rounded px-1 py-1 flex-1 outline-none focus:border-amber-400">
            <button class="btn-del-event text-red-500 hover:text-red-700 px-1"><i class="fa-solid fa-trash-can text-[10px]"></i></button>
        `;
        customEventsList.appendChild(row);

        row.querySelector('.btn-del-event').addEventListener('click', () => {
            row.remove();
        });
    });

    // Background Controls
    const bgType = document.getElementById('bg-type');
    const bgSolid = document.getElementById('bg-options-solid');
    const bgGrad = document.getElementById('bg-options-gradient');
    const bgImage = document.getElementById('bg-options-image');
    
    bgType.addEventListener('change', (e) => {
        currentBackground.type = e.target.value;
        bgSolid.classList.toggle('hidden', currentBackground.type !== 'solid');
        bgGrad.classList.toggle('hidden', currentBackground.type !== 'gradient');
        bgImage.classList.toggle('hidden', currentBackground.type !== 'image');
        bgGrad.classList.toggle('flex', currentBackground.type === 'gradient');
        renderCurrentPage();
    });

    document.getElementById('bg-solid-color').addEventListener('input', (e) => {
        currentBackground.solidColor = e.target.value;
        if(currentBackground.type === 'solid') renderCurrentPage();
    });

    document.getElementById('bg-grad-start').addEventListener('input', (e) => {
        currentBackground.gradStart = e.target.value;
        if(currentBackground.type === 'gradient') renderCurrentPage();
    });

    document.getElementById('bg-grad-end').addEventListener('input', (e) => {
        currentBackground.gradEnd = e.target.value;
        if(currentBackground.type === 'gradient') renderCurrentPage();
    });

    document.getElementById('bg-grad-dir').addEventListener('change', (e) => {
        currentBackground.gradDir = e.target.value;
        if(currentBackground.type === 'gradient') renderCurrentPage();
    });

    document.getElementById('bg-image-upload').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (f) => {
                currentBackground.imageObj = f.target.result;
                if(currentBackground.type === 'image') renderCurrentPage();
            };
            reader.readAsDataURL(file);
        }
    });

    const bgOpacity = document.getElementById('bg-opacity');
    const bgOpacityVal = document.getElementById('bg-opacity-val');
    
    bgOpacity.addEventListener('input', (e) => {
        currentBackground.opacity = parseInt(e.target.value) / 100;
        bgOpacityVal.textContent = e.target.value + '%';
        renderCurrentPage();
    });

    // Generate Button
    document.getElementById('btn-generate-preview').addEventListener('click', generateCalendar);
    
    // Export Button
    document.getElementById('btn-export').addEventListener('click', exportToPDF);
    
    // Setup Keyboard Shortcuts for Undo/Redo
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'z') {
            e.preventDefault();
            performUndo();
        }
        if (e.ctrlKey && e.key === 'y') {
            e.preventDefault();
            performRedo();
        }
    });

    const btnUndo = document.getElementById('btn-undo');
    const btnRedo = document.getElementById('btn-redo');

    if (btnUndo) btnUndo.addEventListener('click', performUndo);
    if (btnRedo) btnRedo.addEventListener('click', performRedo);

    // Track Canvas Events for Undo/Redo
    canvas.on('object:modified', queueHistorySave);
    canvas.on('object:added', queueHistorySave);
    canvas.on('object:removed', queueHistorySave);
    canvas.on('path:created', queueHistorySave);
    
    // Initial Preview
    const tpl = window.TemplateManager.getTemplate(currentTemplate);
    totalPages = tpl.totalPages;
    window.TemplateManager.applyTemplateLayout(currentTemplate, canvas, [], currentYear, placedImages, customPageFrames, currentGap, currentPageIndex, currentBackground);
}

// ==========================================
// UNDO & REDO SYSTEM
// ==========================================

function updateUndoRedoUI() {
    const btnUndo = document.getElementById('btn-undo');
    const btnRedo = document.getElementById('btn-redo');
    if (btnUndo) btnUndo.disabled = (historyIndex <= 0);
    if (btnRedo) btnRedo.disabled = (historyIndex >= canvasHistory.length - 1);
}

function queueHistorySave() {
    if (isHistoryAction) return;
    
    if (historyDebounceTimer) {
        clearTimeout(historyDebounceTimer);
    }
    
    historyDebounceTimer = setTimeout(() => {
        saveHistoryState();
    }, 250);
}

function saveHistoryState() {
    if (isHistoryAction) return;
    
    const json = JSON.stringify(canvas.toJSON());
    
    if (historyIndex >= 0 && canvasHistory[historyIndex] === json) {
        return;
    }
    
    if (historyIndex < canvasHistory.length - 1) {
        canvasHistory = canvasHistory.slice(0, historyIndex + 1);
    }
    
    canvasHistory.push(json);
    
    if (canvasHistory.length > 20) {
        canvasHistory.shift();
    } else {
        historyIndex++;
    }
    
    updateUndoRedoUI();
}

function performUndo() {
    if (historyIndex > 0) {
        isHistoryAction = true;
        historyIndex--;
        
        canvas.loadFromJSON(canvasHistory[historyIndex], () => {
            canvas.renderAll();
            isHistoryAction = false;
            updateUndoRedoUI();
        });
    }
}

function performRedo() {
    if (historyIndex < canvasHistory.length - 1) {
        isHistoryAction = true;
        historyIndex++;
        
        canvas.loadFromJSON(canvasHistory[historyIndex], () => {
            canvas.renderAll();
            isHistoryAction = false;
            updateUndoRedoUI();
        });
    }
}

window.forceHistorySave = queueHistorySave;

// ==========================================

function updatePaginationUI() {
    document.getElementById('current-page-txt').textContent = currentPageIndex + 1;
    document.getElementById('total-page-txt').textContent = totalPages;
    document.getElementById('btn-prev-page').disabled = currentPageIndex === 0;
    document.getElementById('btn-next-page').disabled = currentPageIndex >= totalPages - 1;
}

async function renderCurrentPage() {
    await window.TemplateManager.applyTemplateLayout(currentTemplate, canvas, monthsData, currentYear, placedImages, customPageFrames, currentGap, currentPageIndex, currentBackground);
}

function handleGalleryUpload(e) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    Array.from(files).forEach(file => {
        if (file.type.match('image.*')) {
            const reader = new FileReader();
            reader.onload = function(f) {
                const dataUrl = f.target.result;
                galleryImages.push(dataUrl);
                renderGallery();
            };
            reader.readAsDataURL(file);
        }
    });
    
    e.target.value = ''; // reset
}

function renderGallery() {
    const list = document.getElementById('gallery-list');
    const count = document.getElementById('gallery-count');
    
    list.innerHTML = '';
    count.textContent = `${galleryImages.length} Foto`;
    
    galleryImages.forEach((dataUrl, idx) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'relative group';

        const img = document.createElement('img');
        img.src = dataUrl;
        img.className = 'w-full h-16 object-cover rounded border border-slate-200 cursor-grab active:cursor-grabbing hover:opacity-80 transition-opacity';
        img.draggable = true;
        
        img.addEventListener('dragstart', (e) => {
            // Hanya kirim Index-nya saja, jangan kirim Base64 string yang besar ke dataTransfer
            e.dataTransfer.setData('text/plain', idx.toString());
            e.dataTransfer.effectAllowed = 'copy';
        });

        const btnDel = document.createElement('button');
        btnDel.className = 'absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity shadow z-10';
        btnDel.innerHTML = '<i class="fa-solid fa-xmark"></i>';
        btnDel.title = "Hapus Foto";
        btnDel.onclick = () => {
            galleryImages.splice(idx, 1);
            
            // Hapus juga dari kanvas jika foto tersebut terpasang
            Object.keys(placedImages).forEach(key => {
                if (placedImages[key] === dataUrl) delete placedImages[key];
            });
            renderCurrentPage();
            renderGallery();
        };
        
        wrapper.appendChild(img);
        wrapper.appendChild(btnDel);
        list.appendChild(wrapper);
    });
}

async function generateCalendar() {
    const overlay = document.getElementById('loading-overlay');
    overlay.classList.remove('hidden');
    
    try {
        // 1. Fetch Data
        document.getElementById('loading-text').textContent = 'Mengambil data libur nasional...';
        const holidaysMap = await window.CalAPI.fetchHolidays(currentYear);
        
        // Merge custom events
        const customDateInputs = document.querySelectorAll('.custom-event-date');
        const customDescInputs = document.querySelectorAll('.custom-event-desc');
        for (let i = 0; i < customDateInputs.length; i++) {
            const dateVal = customDateInputs[i].value; 
            const descVal = customDescInputs[i].value;
            if (dateVal && descVal) {
                holidaysMap[dateVal] = descVal; 
            }
        }

        let allHijriData = {};
        for (let m = 1; m <= 12; m++) {
            document.getElementById('loading-text').textContent = `Mengambil data Hijriah (Bulan ${m}/12)...`;
            const hData = await window.CalAPI.fetchHijriMonth(currentYear, m);
            Object.assign(allHijriData, hData);
        }
        
        // 2. Generate Grids
        document.getElementById('loading-text').textContent = 'Membuat layout kalender...';
        monthsData = [];
        for (let m = 0; m < 12; m++) {
            const grid = window.CalEngine.generateMonthGrid(currentYear, m, holidaysMap, allHijriData);
            monthsData.push({ monthIndex: m, grid: grid });
        }
        
        // 3. Render Canvas (Page 0)
        currentPageIndex = 0;
        updatePaginationUI();
        await renderCurrentPage();
        
    } catch (err) {
        console.error(err);
        alert("Terjadi kesalahan saat men-generate kalender.");
    } finally {
        overlay.classList.add('hidden');
    }
}

// ---------------------------------------------------------
// EXPORT LOGIC (MULTI-PAGE)
// ---------------------------------------------------------
let isExporting = false;

async function exportToPDF() {
    if (!canvas || isExporting) return;
    isExporting = true;
    
    const overlay = document.getElementById('loading-overlay');
    document.getElementById('loading-text').textContent = 'Generating PDF Print Ready...';
    overlay.classList.remove('hidden');
    
    // Save current page to restore later
    const originalPageIndex = currentPageIndex;
    
    try {
        const formatStr = currentTemplate === 'desk-landscape' ? 'landscape' : 'portrait';
        const { jsPDF } = window.jspdf;
        
        const tpl = window.TemplateManager.getTemplate(currentTemplate);
        
        const pdf = new jsPDF({
            orientation: formatStr,
            unit: 'px',
            format: [tpl.canvasWidth, tpl.canvasHeight]
        });
        
        for (let p = 0; p < tpl.totalPages; p++) {
            document.getElementById('loading-text').textContent = `Rendering PDF Page ${p + 1}/${tpl.totalPages}...`;
            
            // Render specific page
            await window.TemplateManager.applyTemplateLayout(currentTemplate, canvas, monthsData, currentYear, placedImages, customPageFrames, currentGap, p, currentBackground);
            
            canvas.discardActiveObject();
            canvas.renderAll();
            
            // Format PNG retains crisp text, multiplier 4 makes it > 300 DPI for Print
            const imgData = canvas.toDataURL({ format: 'png', multiplier: 4 });
            
            if (p > 0) {
                pdf.addPage([tpl.canvasWidth, tpl.canvasHeight], formatStr);
            }
            pdf.addImage(imgData, 'PNG', 0, 0, tpl.canvasWidth, tpl.canvasHeight);
        }
        
        document.getElementById('loading-text').textContent = `Menyimpan File PDF...`;
        pdf.save(`Kalender_${currentYear}_${currentTemplate}.pdf`);
        
    } catch (e) {
        console.error(e);
        alert("Gagal export PDF.");
    } finally {
        isExporting = false;
        // Restore view
        currentPageIndex = originalPageIndex;
        await renderCurrentPage();
        overlay.classList.add('hidden');
    }
}

window.removePlacedImage = function(frameId) {
    const key = `page${currentPageIndex}_${frameId}`;
    if (placedImages[key]) {
        delete placedImages[key];
        renderCurrentPage();
    }
};
