// ─── STATE ──────────────────────────────────────────────────────────────────
let selectedSizeId = '4R';
let isLandscape = false;
let scaleMode = 'fill'; // 'fill' (cover) or 'fit' (contain)
let printQuantity = 1; // Sekarang ini berarti jumlah lembar cetakan (banyaknya set)
let paperMargin = 0; // Margin kertas dalam cm
let selectedPaper = 'A4';
let totalPages = 1; // Total halaman layout
let currentPage = 0; // Halaman yang sedang aktif (0-indexed)
let frames = []; // { id, imageObj, transform: {x,y,scale,mirror} }
let uploadedImages = []; // List of image objects uploaded to gallery

const rSizes = [
    { id: '2R', name: '2R', w: 6.35, h: 8.89 },
    { id: '3R', name: '3R', w: 8.9, h: 12.7 },
    { id: '4R', name: '4R', w: 10.2, h: 14.8 }, // Disesuaikan agar bisa muat 4 frame di A4
    { id: '5R', name: '5R', w: 12.7, h: 17.8 },
    { id: '6R', name: '6R', w: 15.2, h: 20.3 },
    { id: '8R', name: '8R', w: 20.3, h: 25.4 },
    { id: '10R', name: '10R', w: 20.3, h: 30.5 },
    { id: '16R', name: '16R', w: 40.0, h: 50.0 },
    { id: '20R', name: '20R', w: 50.0, h: 60.0 },
    { id: 'A4', name: 'A4', w: 21.0, h: 29.7 },
    { id: 'custom', name: 'Custom Ukuran Sendiri', w: 10.0, h: 15.0 },
];

const paperTypes = {};
rSizes.forEach(size => {
    if (size.id !== 'custom') {
        paperTypes[size.id] = { name: `Kertas ${size.name} (${size.w} x ${size.h} cm)`, w: size.w, h: size.h };
    }
});
paperTypes['A3+'] = { name: 'Kertas A3+ (32.9 x 48.3 cm)', w: 32.9, h: 48.3 };
paperTypes['custom'] = { name: 'Custom Ukuran Sendiri', w: 21.0, h: 29.7 };

// ─── DOM ELEMENTS ───────────────────────────────────────────────────────────
const selectSize = document.getElementById('select-size');
const selectPaper = document.getElementById('select-paper');
const customSizeSettings = document.getElementById('custom-size-settings');
const customSizeW = document.getElementById('custom-size-w');
const customSizeH = document.getElementById('custom-size-h');
const orientationText = document.getElementById('orientation-text');
const btnToggleOrientation = document.getElementById('btn-toggle-orientation');
const btnScaleFill = document.getElementById('btn-scale-fill');
const btnScaleFit = document.getElementById('btn-scale-fit');
const inputMargin = document.getElementById('input-margin');
const btnPrint = document.getElementById('btn-print');
const btnDownloadPdf = document.getElementById('btn-download-pdf');
const btnDownloadJpg = document.getElementById('btn-download-jpg');
const btnClearAll = document.getElementById('btn-clear-all');

const globalFileInput = document.getElementById('global-file-input');
const generalUploadZone = document.getElementById('general-upload-zone');
const photoGallery = document.getElementById('photo-gallery');
const btnAutoFillGallery = document.getElementById('btn-auto-fill-gallery');

const pagesWrapper = document.getElementById('pages-wrapper');
const btnAddPage = document.getElementById('btn-add-page');
const btnPrevPage = document.getElementById('btn-prev-page');
const btnNextPage = document.getElementById('btn-next-page');
const pageIndicator = document.getElementById('page-indicator');
const printArea = document.getElementById('print-area');
const appDiv = document.getElementById('app');

const frameToolbar = document.getElementById('frame-toolbar');
const btnCloseToolbar = document.getElementById('btn-close-toolbar');
const btnToolbarRotate = document.getElementById('btn-toolbar-rotate');
const btnToolbarDelete = document.getElementById('btn-toolbar-delete');
const toolbarFrameId = document.getElementById('toolbar-frame-id');

let activeSlotId = null;

// ─── INITIALIZE ─────────────────────────────────────────────────────────────
function init() {
    // Populate sizes
    rSizes.forEach(size => {
        const option = document.createElement('option');
        option.value = size.id;
        option.textContent = `${size.name} (${size.w} x ${size.h} cm)`;
        selectSize.appendChild(option);
    });
    selectSize.value = selectedSizeId;

    // Populate papers
    Object.keys(paperTypes).forEach(key => {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = paperTypes[key].name;
        if (selectPaper) selectPaper.appendChild(option);
    });
    if (selectPaper) selectPaper.value = selectedPaper;

    if (selectPaper) {
        selectPaper.addEventListener('change', (e) => {
            selectedPaper = e.target.value;
            totalPages = 1;
            currentPage = 0;
            hideToolbar();
            updateLayoutStructure();
        });
    }

    selectSize.addEventListener('change', (e) => {
        selectedSizeId = e.target.value;
        if (selectedSizeId === 'custom') {
            customSizeSettings.classList.remove('hidden');
        } else {
            customSizeSettings.classList.add('hidden');
        }
        totalPages = 1;
        currentPage = 0;
        hideToolbar();
        updateLayoutStructure();
    });

    customSizeW.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (val > 0) {
            const customObj = rSizes.find(s => s.id === 'custom');
            customObj.w = val;
            updateLayoutStructure();
        }
    });

    customSizeH.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (val > 0) {
            const customObj = rSizes.find(s => s.id === 'custom');
            customObj.h = val;
            updateLayoutStructure();
        }
    });

    btnToggleOrientation.addEventListener('click', () => {
        isLandscape = !isLandscape;
        updateLayoutStructure();
    });
    btnScaleFill.addEventListener('click', () => {
        scaleMode = 'fill';
        drawAllCanvases();
        updateUIControls();
    });
    btnScaleFit.addEventListener('click', () => {
        scaleMode = 'fit';
        drawAllCanvases();
        updateUIControls();
    });

    if(inputMargin) {
        inputMargin.addEventListener('input', (e) => {
            let val = parseFloat(e.target.value);
            if (isNaN(val) || val < 0) val = 0;
            paperMargin = val;
            updateLayoutStructure();
        });
    }

    if(btnClearAll) {
        btnClearAll.addEventListener('click', () => {
            frames.forEach(f => {
                f.imageObj = null;
                f.transform = { x: 0, y: 0, scale: 1, mirror: false };
            });
            drawAllCanvases();
            hideToolbar();
        });
    }

    if(globalFileInput) {
        globalFileInput.addEventListener('change', (e) => {
            const files = e.target.files;
            if (files && files.length > 0) {
                handleMultipleUploads(files);
            }
            e.target.value = ''; // reset
        });
    }

    if(generalUploadZone) {
        generalUploadZone.addEventListener('click', () => {
            globalFileInput.click();
        });
        generalUploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            generalUploadZone.classList.add('border-gold-400', 'bg-gold-50');
        });
        generalUploadZone.addEventListener('dragleave', () => {
            generalUploadZone.classList.remove('border-gold-400', 'bg-gold-50');
        });
        generalUploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            generalUploadZone.classList.remove('border-gold-400', 'bg-gold-50');
            const files = e.dataTransfer.files;
            if (files && files.length > 0) {
                handleMultipleUploads(files);
            }
        });
    }

    if(btnAutoFillGallery) {
        btnAutoFillGallery.addEventListener('click', () => {
            if(uploadedImages.length === 0) return;
            
            let imgIdx = 0;
            let filledAny = false;
            frames.forEach((f, i) => {
                if(!f.imageObj) {
                    f.imageObj = uploadedImages[imgIdx];
                    f.transform = { x: 0, y: 0, scale: 1, mirror: false };
                    drawCanvas(i);
                    imgIdx = (imgIdx + 1) % uploadedImages.length;
                    filledAny = true;
                }
            });
            if(!filledAny) {
                alert('Semua frame sudah terisi penuh!');
            }
        });
    }

    if(btnPrevPage) {
        btnPrevPage.addEventListener('click', () => {
            if (currentPage > 0) {
                currentPage--;
                hideToolbar();
                updateLayoutStructure();
            }
        });
    }

    if(btnNextPage) {
        btnNextPage.addEventListener('click', () => {
            if (currentPage < totalPages - 1) {
                currentPage++;
                hideToolbar();
                updateLayoutStructure();
            }
        });
    }

    if(btnAddPage) {
        btnAddPage.addEventListener('click', () => {
            totalPages++;
            currentPage = totalPages - 1; // Pindah ke halaman baru
            hideToolbar();
            updateLayoutStructure();
        });
    }

    // Toolbar Listeners
    if(btnCloseToolbar) {
        btnCloseToolbar.addEventListener('click', hideToolbar);
    }
    if(btnToolbarRotate) {
        btnToolbarRotate.addEventListener('click', () => {
            if (activeSlotId !== null) rotateImage(activeSlotId);
        });
    }
    if(btnToolbarDelete) {
        btnToolbarDelete.addEventListener('click', () => {
            if (activeSlotId !== null && frames[activeSlotId]) {
                frames[activeSlotId].imageObj = null;
                drawCanvas(activeSlotId);
                hideToolbar();
            }
        });
    }

    btnPrint.addEventListener('click', triggerPrint);
    if(btnDownloadPdf) {
        btnDownloadPdf.addEventListener('click', triggerDownloadPdf);
    }
    if(btnDownloadJpg) {
        btnDownloadJpg.addEventListener('click', triggerDownloadJpg);
    }

    updateLayoutStructure();
}

// ─── GALLERY LOGIC ──────────────────────────────────────────────────────────
function handleMultipleUploads(files) {
    const promises = Array.from(files).map(file => {
        return new Promise((resolve) => {
            if (!file.type.startsWith('image/')) {
                resolve(null);
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = () => resolve(null);
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    });

    Promise.all(promises).then(images => {
        const validImages = images.filter(img => img !== null);
        if (validImages.length > 0) {
            uploadedImages.push(...validImages);
            renderGallery();
        }
    });
}

function renderGallery() {
    if (!photoGallery) return;
    photoGallery.innerHTML = '';

    if (uploadedImages.length === 0) {
        photoGallery.innerHTML = '<div class="text-xs text-slate-400 w-full flex items-center justify-center">Galeri masih kosong</div>';
        if(btnAutoFillGallery) btnAutoFillGallery.classList.add('hidden');
        return;
    }

    if(btnAutoFillGallery) btnAutoFillGallery.classList.remove('hidden');

    uploadedImages.forEach((img, idx) => {
        const thumbWrapper = document.createElement('div');
        thumbWrapper.className = 'w-16 h-16 shrink-0 rounded-lg overflow-hidden border border-slate-300 cursor-grab relative group';
        thumbWrapper.draggable = true;
        
        // Buat canvas kecil untuk thumbnail yang proper
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const ctx = c.getContext('2d');
        // Cover fit for thumbnail
        const aspect = img.width / img.height;
        let w = 64, h = 64;
        if(aspect > 1) {
            w = 64 * aspect;
            ctx.drawImage(img, -(w-64)/2, 0, w, 64);
        } else {
            h = 64 / aspect;
            ctx.drawImage(img, 0, -(h-64)/2, 64, h);
        }

        const thumbImg = document.createElement('img');
        thumbImg.src = c.toDataURL();
        thumbImg.className = 'w-full h-full object-cover pointer-events-none';
        
        // Hapus badge overlay
        const delBadge = document.createElement('div');
        delBadge.className = 'absolute top-0 right-0 bg-rose-500 text-white w-5 h-5 flex items-center justify-center text-[10px] rounded-bl-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer';
        delBadge.innerHTML = '<i class="fa-solid fa-xmark"></i>';
        delBadge.onclick = (e) => {
            e.stopPropagation();
            uploadedImages.splice(idx, 1);
            renderGallery();
        };

        thumbWrapper.appendChild(thumbImg);
        thumbWrapper.appendChild(delBadge);

        thumbWrapper.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', idx.toString());
            e.dataTransfer.effectAllowed = 'copy';
        });

        photoGallery.appendChild(thumbWrapper);
    });
}


function rotateImage(slotId) {
    const frame = frames[slotId];
    if (!frame || !frame.imageObj) return;
    
    const off = document.createElement('canvas');
    off.width = frame.imageObj.height;
    off.height = frame.imageObj.width;
    const octx = off.getContext('2d');
    octx.translate(off.width / 2, off.height / 2);
    octx.rotate(Math.PI / 2);
    octx.drawImage(frame.imageObj, -frame.imageObj.width / 2, -frame.imageObj.height / 2);
    
    const newImg = new Image();
    newImg.onload = () => {
        frame.imageObj = newImg;
        frame.transform = { x: 0, y: 0, scale: 1, mirror: false };
        drawCanvas(slotId);
    };
    newImg.src = off.toDataURL("image/jpeg", 1.0);
}

function showToolbar(slotId) {
    if(!frameToolbar) return;
    frameToolbar.classList.remove('hidden');
    if(toolbarFrameId) toolbarFrameId.textContent = slotId + 1;
    
    // Highlight the selected frame (remove from others)
    document.querySelectorAll('.slot-active').forEach(el => el.classList.remove('slot-active', 'ring-4', 'ring-gold-400'));
    const activeSlot = document.getElementById('slot-' + slotId);
    if(activeSlot) {
        activeSlot.classList.add('slot-active', 'ring-4', 'ring-gold-400');
    }
}

function hideToolbar() {
    if(!frameToolbar) return;
    frameToolbar.classList.add('hidden');
    activeSlotId = null;
    document.querySelectorAll('.slot-active').forEach(el => el.classList.remove('slot-active', 'ring-4', 'ring-gold-400'));
}

// ─── CANVAS LOGIC ───────────────────────────────────────────────────────────
function drawImageCropped(context, img, targetW, targetH, pxX, pxY, pxW, pxH, transform, isRotated) {
    context.save();
    
    context.beginPath();
    context.rect(pxX, pxY, pxW, pxH);
    context.clip();

    let drawAreaW = pxW;
    let drawAreaH = pxH;

    if (isRotated) {
        context.translate(pxX + pxW/2, pxY + pxH/2);
        context.rotate(Math.PI / 2);
        context.translate(-(pxX + pxW/2), -(pxY + pxH/2));
        drawAreaW = pxH;
        drawAreaH = pxW;
    }

    const imgAspect = img.width / img.height;
    const targetAspect = drawAreaW / drawAreaH;
    
    let baseW = drawAreaW;
    let baseH = drawAreaH;
    
    if (scaleMode === 'fill') {
        if (imgAspect > targetAspect) {
            baseW = drawAreaH * imgAspect;
        } else {
            baseH = drawAreaW / imgAspect;
        }
    } else {
        if (imgAspect > targetAspect) {
            baseH = drawAreaW / imgAspect;
        } else {
            baseW = drawAreaH * imgAspect;
        }
    }

    const finalW = baseW * transform.scale;
    const finalH = baseH * transform.scale;
    
    const cx = pxX + (pxW - drawAreaW) / 2;
    const cy = pxY + (pxH - drawAreaH) / 2;
    
    const drawX = cx + (drawAreaW - finalW) / 2 + transform.x;
    const drawY = cy + (drawAreaH - finalH) / 2 + transform.y;
    
    if (transform.mirror) {
        context.scale(-1, 1);
        context.drawImage(img, -drawX - finalW, drawY, finalW, finalH);
    } else {
        context.drawImage(img, drawX, drawY, finalW, finalH);
    }
    
    context.restore();
}

// ─── CORE LOGIC ─────────────────────────────────────────────────────────────
function getCurrentDimensions() {
    const size = rSizes.find(s => s.id === selectedSizeId);
    if (isLandscape) {
        return { w: size.h, h: size.w };
    }
    return { w: size.w, h: size.h };
}

function getLayoutStats() {
    const dim = getCurrentDimensions();
    const paper = paperTypes[selectedPaper] || paperTypes['A4'];
    
    const effW = Math.max(0, paper.w - (2 * paperMargin));
    const effH = Math.max(0, paper.h - (2 * paperMargin));
    
    const colsNormal = effW > 0 ? Math.floor(effW / dim.w) : 0;
    const rowsNormal = effH > 0 ? Math.floor(effH / dim.h) : 0;
    const countNormal = colsNormal * rowsNormal;

    const colsRotated = effW > 0 ? Math.floor(effW / dim.h) : 0;
    const rowsRotated = effH > 0 ? Math.floor(effH / dim.w) : 0;
    const countRotated = colsRotated * rowsRotated;

    let isRotatedForPrint = false;
    let cols = colsNormal;
    let rows = rowsNormal;
    let perPage = countNormal;

    if (countRotated > countNormal) {
        isRotatedForPrint = true;
        cols = colsRotated;
        rows = rowsRotated;
        perPage = countRotated;
    }
    
    return {
        isLarge: false,
        paperW: paper.w,
        paperH: paper.h,
        margin: paperMargin,
        cols: cols,
        rows: rows,
        perPage: perPage,
        isRotatedForPrint: isRotatedForPrint
    };
}

// ─── LAYOUT RENDERER ────────────────────────────────────────────────────────
function updateLayoutStructure() {
    const stats = getLayoutStats();
    
    // Perbarui jumlah frame sesuai totalPages yang aktif
    const totalSlots = totalPages * stats.perPage;
    
    const newFrames = [];
    for(let i=0; i<totalSlots; i++) {
        if(frames[i]) {
            newFrames.push(frames[i]);
        } else {
            newFrames.push({
                id: i,
                imageObj: null,
                transform: {x:0,y:0,scale:1,mirror:false}
            });
        }
    }
    frames = newFrames;

    buildGridDOM(stats);
    updateUIControls();
}

function buildGridDOM(stats) {
    if (!pagesWrapper) return;
    const dim = getCurrentDimensions();
    
    pagesWrapper.innerHTML = '';
    
    let itemW = dim.w;
    let itemH = dim.h;
    if (stats.isRotatedForPrint) {
        itemW = dim.h;
        itemH = dim.w;
    }

    for (let p = 0; p < totalPages; p++) {
        const paper = document.createElement('div');
        paper.className = 'bg-white shadow-xl relative shrink-0 border border-slate-300';
        
        // Sembunyikan halaman yang tidak aktif
        if (p !== currentPage) {
            paper.style.display = 'none';
        }
        
        paper.style.width = stats.paperW + 'cm';
        paper.style.height = stats.paperH + 'cm';
        paper.style.padding = stats.margin + 'cm';
        paper.style.boxSizing = 'border-box';

        const grid = document.createElement('div');
        grid.style.display = 'grid';
        grid.style.gridTemplateColumns = `repeat(${stats.cols}, ${itemW}cm)`;
        grid.style.gridTemplateRows = `repeat(${stats.rows}, ${itemH}cm)`;
        grid.style.justifyContent = 'center';
        grid.style.alignContent = 'start';
        grid.style.width = '100%';
        grid.style.height = '100%';
        grid.style.gap = '0px';

        for (let i = 0; i < stats.perPage; i++) {
            const idx = (p * stats.perPage) + i;
            if (idx >= frames.length) break;

            const slot = document.createElement('div');
            slot.id = 'slot-' + idx;
            slot.style.width = itemW + 'cm';
            slot.style.height = itemH + 'cm';
            slot.style.position = 'relative';
            slot.style.border = '1px dashed #cbd5e1';
            slot.style.backgroundColor = '#f8fafc';
            slot.style.overflow = 'hidden';
            slot.style.display = 'flex';
            slot.style.alignItems = 'center';
            slot.style.justifyContent = 'center';
            // Hanya pointer biasa, klik tidak memunculkan upload dialog lagi
            slot.classList.add('transition-all');
            
            // Restore active state if any
            if(activeSlotId === idx) {
                slot.classList.add('slot-active', 'ring-4', 'ring-gold-400');
            }
            
            const canvas = document.createElement('canvas');
            canvas.id = 'canvas-' + idx;
            canvas.style.width = '100%';
            canvas.style.height = '100%';
            canvas.style.position = 'absolute';
            canvas.style.inset = '0';
            canvas.style.zIndex = '1';
            
            const placeholder = document.createElement('div');
            placeholder.id = 'placeholder-' + idx;
            placeholder.innerHTML = `<i class="fa-solid fa-download text-slate-300 text-xl mb-1 block"></i> <span class="text-[10px] text-slate-400 font-bold">DRAG FOTO KE SINI</span>`;
            placeholder.className = 'text-center relative z-0';
            
            slot.appendChild(placeholder);
            slot.appendChild(canvas);
            grid.appendChild(slot);
            
            // Setup Click & Drop Events
            slot.addEventListener('click', (e) => {
                activeSlotId = idx;
                showToolbar(idx);
            });
            
            slot.addEventListener('dragover', (e) => {
                e.preventDefault();
                slot.style.backgroundColor = '#e2e8f0';
            });
            slot.addEventListener('dragleave', () => {
                slot.style.backgroundColor = '#f8fafc';
            });
            slot.addEventListener('drop', (e) => {
                e.preventDefault();
                slot.style.backgroundColor = '#f8fafc';
                
                const imgIdxStr = e.dataTransfer.getData('text/plain');
                if (imgIdxStr !== '') {
                    const imgIdx = parseInt(imgIdxStr);
                    if (!isNaN(imgIdx) && uploadedImages[imgIdx]) {
                        frames[idx].imageObj = uploadedImages[imgIdx];
                        frames[idx].transform = { x: 0, y: 0, scale: 1, mirror: false };
                        activeSlotId = idx;
                        showToolbar(idx);
                        drawCanvas(idx);
                    }
                }
            });

            // Pan and Zoom
            let isDragging = false;
            let lastMouseX = 0;
            let lastMouseY = 0;
            
            slot.addEventListener('mousedown', (e) => {
                if (!frames[idx].imageObj) return;
                isDragging = true;
                lastMouseX = e.clientX;
                lastMouseY = e.clientY;
                slot.style.cursor = 'grabbing';
                e.preventDefault(); 
                e.stopPropagation();
            });
            window.addEventListener('mousemove', (e) => {
                if (!isDragging) return;
                const rect = canvas.getBoundingClientRect();
                const scaleX = canvas.width / rect.width;
                const scaleY = canvas.height / rect.height;
                const deltaX = (e.clientX - lastMouseX) * scaleX;
                const deltaY = (e.clientY - lastMouseY) * scaleY;
                frames[idx].transform.x += deltaX;
                frames[idx].transform.y += deltaY;
                lastMouseX = e.clientX;
                lastMouseY = e.clientY;
                drawCanvas(idx);
            });
            window.addEventListener('mouseup', (e) => {
                if (isDragging) {
                    isDragging = false;
                    slot.style.cursor = '';
                    if (activeSlotId !== idx) {
                        activeSlotId = idx;
                        showToolbar(idx);
                    }
                }
            });
            slot.addEventListener('wheel', (e) => {
                if (!frames[idx].imageObj) return;
                e.preventDefault();
                const zoomAmount = 0.05;
                if (e.deltaY < 0) {
                    frames[idx].transform.scale += zoomAmount;
                } else {
                    frames[idx].transform.scale = Math.max(0.1, frames[idx].transform.scale - zoomAmount);
                }
                drawCanvas(idx);
            }, { passive: false });
            slot.addEventListener('dblclick', (e) => {
                if (!frames[idx].imageObj) return;
                e.stopPropagation();
                frames[idx].transform.mirror = !frames[idx].transform.mirror;
                drawCanvas(idx);
            });
        }
        paper.appendChild(grid);
        pagesWrapper.appendChild(paper);
    }
    
    drawAllCanvases();
}

function drawAllCanvases() {
    frames.forEach((f, idx) => {
        drawCanvas(idx);
    });
}

function drawCanvas(idx) {
    const frame = frames[idx];
    const canvas = document.getElementById('canvas-' + idx);
    const placeholder = document.getElementById('placeholder-' + idx);
    if(!canvas) return;

    const stats = getLayoutStats();
    const dim = getCurrentDimensions();
    
    let itemW = dim.w;
    let itemH = dim.h;
    if (stats.isRotatedForPrint) {
        itemW = dim.h;
        itemH = dim.w;
    }

    // TINGKATKAN KUALITAS CANVAS (SEBELUMNYA 20, KINI 60 AGAR SANGAT TAJAM)
    const SCALE = 60; 
    canvas.width = itemW * SCALE;
    canvas.height = itemH * SCALE;
    const ctx = canvas.getContext('2d');

    if (frame.imageObj) {
        if(placeholder) placeholder.style.display = 'none';
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        drawImageCropped(ctx, frame.imageObj, itemW, itemH, 0, 0, canvas.width, canvas.height, frame.transform, stats.isRotatedForPrint);
        
        // Draw inner border for preview aesthetics
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 0, canvas.width, canvas.height);
    } else {
        if(placeholder) placeholder.style.display = 'block';
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}


function updateUIControls() {
    const dim = getCurrentDimensions();
    const sizeObj = rSizes.find(s => s.id === selectedSizeId);
    const stats = getLayoutStats();

    // Controls
    if(orientationText) orientationText.textContent = isLandscape ? 'Landscape (Melebar)' : 'Portrait (Memanjang)';
    
    if(btnScaleFill && btnScaleFit) {
        if (scaleMode === 'fill') {
            btnScaleFill.className = 'flex-1 py-1.5 text-xs font-bold rounded-md transition-all bg-navy-50 text-navy-700 shadow-sm';
            btnScaleFit.className = 'flex-1 py-1.5 text-xs font-bold rounded-md transition-all text-slate-500 hover:text-slate-700';
        } else {
            btnScaleFit.className = 'flex-1 py-1.5 text-xs font-bold rounded-md transition-all bg-navy-50 text-navy-700 shadow-sm';
            btnScaleFill.className = 'flex-1 py-1.5 text-xs font-bold rounded-md transition-all text-slate-500 hover:text-slate-700';
        }
    }

    // Preview Badges
    const previewBadgePhoto = document.getElementById('preview-badge-photo');
    const previewBadgePaper = document.getElementById('preview-badge-paper');
    
    if (previewBadgePhoto) {
        if (selectedSizeId === 'custom') {
            previewBadgePhoto.textContent = `Custom (${dim.w} x ${dim.h} cm)`;
        } else {
            previewBadgePhoto.textContent = `${sizeObj.name} (${dim.w} x ${dim.h} cm)`;
        }
    }
    
    if (previewBadgePaper) {
        previewBadgePaper.innerHTML = `<i class="fa-solid fa-layer-group"></i> 1 Lbr muat ${stats.perPage} Frame`;
    }

    // Pagination
    if (pageIndicator) {
        pageIndicator.textContent = `Hal ${currentPage + 1}/${totalPages}`;
    }
    if (btnPrevPage) {
        btnPrevPage.disabled = currentPage === 0;
    }
    if (btnNextPage) {
        btnNextPage.disabled = currentPage === totalPages - 1;
    }
}

// ─── PRINT/PDF LOGIC ────────────────────────────────────────────────────────
function generatePrintArea() {
    const stats = getLayoutStats();
    printArea.innerHTML = '';
    const dim = getCurrentDimensions();

    let pageCss = `@page { size: ${stats.paperW}cm ${stats.paperH}cm; margin: 0; }`;

    let styleTag = document.getElementById('print-page-style');
    if (!styleTag) {
        styleTag = document.createElement('style');
        styleTag.id = 'print-page-style';
        document.head.appendChild(styleTag);
    }
    styleTag.innerHTML = `
        ${pageCss}
        @media print {
            html, body { margin: 0 !important; padding: 0 !important; background-color: #fff !important; }
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            #print-area {
                display: block !important;
                position: static !important;
                width: auto !important;
                height: auto !important;
                margin: 0 !important;
                padding: 0 !important;
                top: auto !important;
                left: auto !important;
            }
        }
    `;

    for (let salinan = 0; salinan < printQuantity; salinan++) {
        for (let p = 0; p < totalPages; p++) {
            const pageDiv = document.createElement('div');
            pageDiv.style.width = stats.paperW + 'cm';
            pageDiv.style.height = stats.paperH + 'cm';
            pageDiv.style.padding = stats.margin + 'cm';
            pageDiv.style.backgroundColor = 'white';
            pageDiv.style.boxSizing = 'border-box';
            pageDiv.style.overflow = 'hidden';
            pageDiv.style.position = 'relative';
            
            if (!(salinan === printQuantity - 1 && p === totalPages - 1)) {
                pageDiv.style.pageBreakAfter = 'always';
                pageDiv.style.breakAfter = 'page';
            }

            const gridDiv = document.createElement('div');
            let itemW = dim.w;
            let itemH = dim.h;
            if (stats.isRotatedForPrint) {
                itemW = dim.h;
                itemH = dim.w;
            }
            gridDiv.style.display = 'grid';
            gridDiv.style.gridTemplateColumns = `repeat(${stats.cols}, ${itemW}cm)`;
            gridDiv.style.gridTemplateRows = `repeat(${stats.rows}, ${itemH}cm)`;
            gridDiv.style.justifyContent = 'center';
            gridDiv.style.alignContent = 'start';

            for (let i = 0; i < stats.perPage; i++) {
                const idx = (p * stats.perPage) + i;
                const frame = frames[idx];

                const itemDiv = document.createElement('div');
                itemDiv.style.width = itemW + 'cm';
                itemDiv.style.height = itemH + 'cm';
                itemDiv.style.position = 'relative';
                itemDiv.style.overflow = 'hidden';
                itemDiv.style.boxSizing = 'border-box';

                const innerDiv = document.createElement('div');
                innerDiv.style.width = '100%';
                innerDiv.style.height = '100%';
                innerDiv.style.display = 'flex';
                innerDiv.style.alignItems = 'center';
                innerDiv.style.justifyContent = 'center';
                innerDiv.style.position = 'relative';
                
                if (frame && frame.imageObj) {
                    const offscreenCanvas = document.createElement('canvas');
                    const DPI = 300;
                    const SCALE = DPI / 25.4; 
                    const pxW = itemW * 10 * SCALE;
                    const pxH = itemH * 10 * SCALE;
                    
                    offscreenCanvas.width = pxW;
                    offscreenCanvas.height = pxH;
                    
                    const offCtx = offscreenCanvas.getContext('2d');
                    offCtx.fillStyle = '#ffffff';
                    offCtx.fillRect(0, 0, pxW, pxH);
                    
                    drawImageCropped(offCtx, frame.imageObj, itemW, itemH, 0, 0, pxW, pxH, frame.transform, stats.isRotatedForPrint);

                    const dataUrl = offscreenCanvas.toDataURL('image/jpeg', 0.95);
                    const finalImg = document.createElement('img');
                    finalImg.src = dataUrl;
                    finalImg.style.width = '100%';
                    finalImg.style.height = '100%';
                    finalImg.style.display = 'block';
                    finalImg.style.objectFit = 'fill';
                    innerDiv.appendChild(finalImg);
                }

                const strokeDiv = document.createElement('div');
                strokeDiv.style.position = 'absolute';
                strokeDiv.style.inset = '0';
                const isBorderless = (stats.cols * itemW === stats.paperW) && (stats.rows * itemH === stats.paperH);
                if (!isBorderless) {
                    strokeDiv.style.border = '0.5px solid #d1d5db';
                }
                strokeDiv.style.pointerEvents = 'none';

                itemDiv.appendChild(innerDiv);
                itemDiv.appendChild(strokeDiv);
                gridDiv.appendChild(itemDiv);
            }

            pageDiv.appendChild(gridDiv);
            printArea.appendChild(pageDiv);
        }
    }
}

function triggerPrint() {
    const hasImage = frames.some(f => f.imageObj !== null);
    if (!hasImage) {
        alert('Silakan tarik minimal 1 foto ke dalam frame.');
        return;
    }
    
    generatePrintArea();

    document.body.appendChild(printArea);
    printArea.classList.remove('hidden');
    if(appDiv) appDiv.style.display = 'none';

    setTimeout(() => {
        window.print();
        
        printArea.classList.add('hidden');
        if(appDiv) appDiv.style.display = '';
        document.body.appendChild(appDiv);
        document.body.appendChild(printArea);
    }, 500);
}

async function triggerDownloadPdf() {
    const hasImage = frames.some(f => f.imageObj !== null);
    if (!hasImage) {
        alert('Silakan tarik minimal 1 foto ke dalam frame.');
        return;
    }

    btnDownloadPdf.innerHTML = `<i class="fa-solid fa-spinner fa-spin text-lg"></i> Memproses...`;
    btnDownloadPdf.disabled = true;

    await new Promise(r => setTimeout(r, 50));

    try {
        const stats = getLayoutStats();
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({
            orientation: stats.paperW > stats.paperH ? 'l' : 'p',
            unit: 'cm',
            format: [stats.paperW, stats.paperH]
        });

        const dim = getCurrentDimensions();
        let itemW = dim.w;
        let itemH = dim.h;
        if (stats.isRotatedForPrint) {
            itemW = dim.h;
            itemH = dim.w;
        }

        const effW = stats.paperW - (2 * stats.margin);
        const startX = stats.margin + (effW - (stats.cols * itemW)) / 2;
        const startY = stats.margin;

        let isFirstPage = true;

        for (let salinan = 0; salinan < printQuantity; salinan++) {
            for (let p = 0; p < totalPages; p++) {
                if (!isFirstPage) doc.addPage();
                isFirstPage = false;
                
                let frameIdx = p * stats.perPage;
                for (let r = 0; r < stats.rows; r++) {
                    for (let c = 0; c < stats.cols; c++) {
                        const frame = frames[frameIdx];
                        if (frame && frame.imageObj) {
                            const offscreenCanvas = document.createElement('canvas');
                            const DPI = 300;
                            const SCALE = DPI / 2.54; 
                            const pxW = itemW * SCALE;
                            const pxH = itemH * SCALE;
                            
                            offscreenCanvas.width = pxW;
                            offscreenCanvas.height = pxH;
                            
                            const offCtx = offscreenCanvas.getContext('2d');
                            offCtx.fillStyle = '#ffffff';
                            offCtx.fillRect(0, 0, pxW, pxH);
                            
                            drawImageCropped(offCtx, frame.imageObj, itemW, itemH, 0, 0, pxW, pxH, frame.transform, stats.isRotatedForPrint);
                            
                            const isBorderless = (stats.cols * itemW === stats.paperW) && (stats.rows * itemH === stats.paperH);
                            if (!isBorderless) {
                                offCtx.strokeStyle = '#d1d5db';
                                offCtx.lineWidth = 2;
                                offCtx.strokeRect(0, 0, pxW, pxH);
                            }

                            const imgData = offscreenCanvas.toDataURL('image/jpeg', 0.98);
                            const x = startX + c * itemW;
                            const y = startY + r * itemH;
                            doc.addImage(imgData, 'JPEG', x, y, itemW, itemH);
                        }
                        frameIdx++;
                    }
                }
            }
        }

        doc.save(`CetakFoto_Layout_${selectedSizeId}_${totalPages}lbr_${printQuantity}cpy.pdf`);

    } catch (err) {
        console.error(err);
        alert('Gagal membuat PDF.');
    }

    btnDownloadPdf.innerHTML = `<i class="fa-solid fa-file-pdf group-hover:scale-110 transition-transform text-lg"></i> PDF`;
    btnDownloadPdf.disabled = false;
}

async function triggerDownloadJpg() {
    const hasImage = frames.some(f => f.imageObj !== null);
    if (!hasImage) {
        alert('Silakan tarik minimal 1 foto ke dalam frame.');
        return;
    }

    btnDownloadJpg.innerHTML = `<i class="fa-solid fa-spinner fa-spin text-lg"></i> Memproses...`;
    btnDownloadJpg.disabled = true;

    await new Promise(r => setTimeout(r, 50));

    try {
        const stats = getLayoutStats();
        const dim = getCurrentDimensions();
        let itemW = dim.w;
        let itemH = dim.h;
        if (stats.isRotatedForPrint) {
            itemW = dim.h;
            itemH = dim.w;
        }

        const DPI = 300;
        const SCALE = DPI / 2.54; 
        
        const paperPxW = stats.paperW * SCALE;
        const paperPxH = stats.paperH * SCALE;

        for(let p = 0; p < totalPages; p++) {
            const offscreenCanvas = document.createElement('canvas');
            offscreenCanvas.width = paperPxW;
            offscreenCanvas.height = paperPxH;
            
            const ctx = offscreenCanvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, paperPxW, paperPxH);

            const effW = stats.paperW - (2 * stats.margin);
            const startX = (stats.margin + (effW - (stats.cols * itemW)) / 2) * SCALE;
            const startY = stats.margin * SCALE;
            const itemPxW = itemW * SCALE;
            const itemPxH = itemH * SCALE;

            let frameIdx = p * stats.perPage;
            for (let r = 0; r < stats.rows; r++) {
                for (let c = 0; c < stats.cols; c++) {
                    const frame = frames[frameIdx];
                    if (frame && frame.imageObj) {
                        const tempCanvas = document.createElement('canvas');
                        tempCanvas.width = itemPxW;
                        tempCanvas.height = itemPxH;
                        const tempCtx = tempCanvas.getContext('2d');
                        tempCtx.fillStyle = '#ffffff';
                        tempCtx.fillRect(0, 0, itemPxW, itemPxH);
                        
                        drawImageCropped(tempCtx, frame.imageObj, itemW, itemH, 0, 0, itemPxW, itemPxH, frame.transform, stats.isRotatedForPrint);
                        
                        const x = startX + c * itemPxW;
                        const y = startY + r * itemPxH;
                        
                        ctx.drawImage(tempCanvas, x, y, itemPxW, itemPxH);
                        
                        const isBorderless = (stats.cols * itemW === stats.paperW) && (stats.rows * itemH === stats.paperH);
                        if (!isBorderless) {
                            ctx.strokeStyle = '#d1d5db';
                            ctx.lineWidth = 2;
                            ctx.strokeRect(x, y, itemPxW, itemPxH);
                        }
                    }
                    frameIdx++;
                }
            }

            const imgData = offscreenCanvas.toDataURL('image/jpeg', 1.0);
            const link = document.createElement('a');
            link.download = `CetakFoto_Layout_${selectedSizeId}_Hal_${p+1}.jpg`;
            link.href = imgData;
            link.click();
            
            await new Promise(r => setTimeout(r, 200));
        }

    } catch (err) {
        console.error(err);
        alert('Gagal membuat JPG.');
    }

    btnDownloadJpg.innerHTML = `<i class="fa-solid fa-image group-hover:scale-110 transition-transform text-lg"></i> JPG`;
    btnDownloadJpg.disabled = false;
}

// Start
document.addEventListener('DOMContentLoaded', init);
