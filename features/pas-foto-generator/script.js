document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // KONSTANTA & PENGATURAN UKURAN (dalam milimeter)
    // ==========================================
    const PAPER_SIZES = {
        '3R': { width: 89, height: 127 },
        '4R': { width: 102, height: 152 },
        'A6': { width: 105, height: 148 },
        'A5': { width: 148, height: 210 },
        'A4': { width: 210, height: 297 },
        'custom': { width: 210, height: 297 },
    };

    const PHOTO_SIZES = {
        '2x3': { width: 21.6, height: 27.9 }, // 2.16 cm x 2.79 cm
        '3x4': { width: 27.9, height: 38.1 }, // 2.79 cm x 3.81 cm
        '4x6': { width: 38.1, height: 55.9 }, // 3.81 cm x 5.59 cm
        '2x3_print': { width: 20.0, height: 30.0 }, // 2.00 cm x 3.00 cm
        '3x4_print': { width: 30.0, height: 40.0 }, // 3.00 cm x 4.00 cm
        '4x6_print': { width: 40.0, height: 60.0 }, // 4.00 cm x 6.00 cm
        'custom': { width: 50.0, height: 50.0 }, // 5 cm x 5 cm
    };

    const MARGIN = 4; // mm margin kertas

    // ==========================================
    // STATE (SLOT-BASED TEMPLATE)
    // ==========================================
    let photos = []; // Array of {id, url, imageObj}
    let globalCounts = { '2x3': 0, '3x4': 0, '4x6': 0, '2x3_print': 0, '3x4_print': 0, '4x6_print': 0, 'custom': 0 };
    let slots = []; // Array of {id, sizeKey, w, h, photoId, pxX, pxY, pxW, pxH}

    let selectedPaper = 'A4';
    let currentOrientation = 'portrait';
    let gap = 2; // mm
    let isGenerating = false;
    let currentPage = 1;
    let totalPages = 1;

    // DOM Elements
    const canvas = document.getElementById('preview-canvas');
    const ctx = canvas.getContext('2d');
    
    const fileInput = document.getElementById('file-input');
    const uploadArea = document.getElementById('upload-area');
    const previewArea = document.getElementById('preview-area');
    const photoListEl = document.getElementById('photo-list');
    const btnAutoFill = document.getElementById('btn-auto-fill');
    
    const quickPackagesContainer = document.getElementById('quick-packages-container');
    const btnCustomPkg = document.getElementById('btn-custom-pkg');
    const customPkgForm = document.getElementById('custom-pkg-form');
    const btnSavePkg = document.getElementById('btn-save-pkg');
    const pkg2x3 = document.getElementById('pkg-2x3');
    const pkg3x4 = document.getElementById('pkg-3x4');
    const pkg4x6 = document.getElementById('pkg-4x6');
    const pkgLabel = document.getElementById('pkg-label');
    
    const countDisplayEls = document.querySelectorAll('.count-value');
    const countBtns = document.querySelectorAll('.btn-count');
    
    const sizeCategorySelect = document.getElementById('size-category-select');
    const categoryLab = document.getElementById('category-lab');
    const categoryPrint = document.getElementById('category-print');
    
    const selectPaperEl = document.getElementById('select-paper');
    const selectOrientationEl = document.getElementById('select-orientation');
    const customPaperSettings = document.getElementById('custom-paper-settings');
    const customPaperW = document.getElementById('custom-paper-w');
    const customPaperH = document.getElementById('custom-paper-h');
    const customPhotoW = document.getElementById('custom-photo-w');
    const customPhotoH = document.getElementById('custom-photo-h');
    const gapInput = document.getElementById('gap-input');
    const gapDisplay = document.getElementById('gap-display');
    const printArea = document.getElementById('print-area');
    const mainContent = document.querySelector('main');
    const paperDisplayLabel = document.getElementById('paper-display-label');
    
    const warningMessage = document.getElementById('warning-message');
    const warningText = document.getElementById('warning-text');
    
    const paginationControls = document.getElementById('pagination-controls');
    const btnPrevPage = document.getElementById('btn-prev-page');
    const btnNextPage = document.getElementById('btn-next-page');
    const pageIndicator = document.getElementById('page-indicator');
    
    const btnDownloadJpg = document.getElementById('btn-download-jpg');
    const btnDownloadPdf = document.getElementById('btn-download-pdf');
    const btnPrint = document.getElementById('btn-print');

    // Canvas Dropzone
    const canvasDropzone = document.getElementById('canvas-dropzone');
    const canvasOverlay = document.getElementById('canvas-drop-overlay');

    // ==========================================
    // LOGIC: GET PAPER SIZE (with orientation)
    // ==========================================
    function getPaperSize(paperKey) {
        const base = PAPER_SIZES[paperKey];
        if (!base) return { width: 210, height: 297 };
        
        let w = base.width;
        let h = base.height;
        
        if (w > h) {
            w = base.height;
            h = base.width;
        }

        if (currentOrientation === 'landscape') {
            return { width: h, height: w };
        }
        return { width: w, height: h };
    }

    // ==========================================
    // LOGIC: SLOT REBUILDER
    // ==========================================
    function rebuildSlots() {
        let newSlots = [];
        for (const [size, count] of Object.entries(globalCounts)) {
            for (let i = 0; i < count; i++) {
                // Try to preserve previously assigned photo in the same size slot
                const existingSlot = slots.find(s => s.sizeKey === size && s.photoId && !s.usedInRebuild);
                let assignedPhotoId = null;
                if (existingSlot) {
                    assignedPhotoId = existingSlot.photoId;
                    existingSlot.usedInRebuild = true;
                }
                
                newSlots.push({
                    id: 'slot_' + Date.now() + '_' + Math.random(),
                    sizeKey: size,
                    w: PHOTO_SIZES[size].width,
                    h: PHOTO_SIZES[size].height,
                    photoId: assignedPhotoId,
                    transform: existingSlot && existingSlot.transform ? { ...existingSlot.transform } : { scale: 1, x: 0, y: 0, rotate: 0 }
                });
            }
        }
        slots = newSlots;
    }

    // ==========================================
    // LOGIC: PAKET CEPAT
    // ==========================================
    const defaultPackages = [
        { id: 'def_1', label: '12 Lembar 2x3', items: { '2x3': 12, '3x4': 0, '4x6': 0 }, isCustom: false },
        { id: 'def_2', label: '6 Lembar 3x4', items: { '2x3': 0, '3x4': 6, '4x6': 0 }, isCustom: false },
        { id: 'def_3', label: '4 Lembar 4x6', items: { '2x3': 0, '3x4': 0, '4x6': 4 }, isCustom: false },
        { id: 'def_4', label: '6 (2x3) + 4 (3x4)', items: { '2x3': 6, '3x4': 4, '4x6': 0 }, isCustom: false },
        { id: 'def_5', label: '6 (2x3) + 2 (4x6)', items: { '2x3': 6, '3x4': 0, '4x6': 2 }, isCustom: false },
        { id: 'def_6', label: '4 (3x4) + 2 (4x6)', items: { '2x3': 0, '3x4': 4, '4x6': 2 }, isCustom: false },
    ];
    let quickPackages = [];

    function loadPackages() {
        try {
            const saved = localStorage.getItem('pasFotoPackages');
            if (saved) quickPackages = JSON.parse(saved);
            else quickPackages = [...defaultPackages];
        } catch(e) {
            quickPackages = [...defaultPackages];
        }
    }
    
    function savePackages() {
        localStorage.setItem('pasFotoPackages', JSON.stringify(quickPackages));
    }

    function renderPackages() {
        quickPackagesContainer.innerHTML = '';
        quickPackages.forEach(pkg => {
            const wrap = document.createElement('div');
            wrap.className = 'relative group';

            const btn = document.createElement('button');
            btn.className = 'w-full h-full border border-slate-200 rounded-xl p-3 text-center hover:border-gold-400 hover:bg-gold-50 hover:text-gold-700 transition-colors bg-slate-50';
            btn.innerHTML = `<p class="text-[11px] font-bold text-slate-700 leading-tight">${pkg.label}</p>`;
            btn.addEventListener('click', () => {
                const isPrint = sizeCategorySelect && sizeCategorySelect.value === 'print';
                const newCounts = { '2x3': 0, '3x4': 0, '4x6': 0, '2x3_print': 0, '3x4_print': 0, '4x6_print': 0, 'custom': globalCounts['custom'] };
                
                if (isPrint) {
                    newCounts['2x3_print'] = pkg.items['2x3'] || 0;
                    newCounts['3x4_print'] = pkg.items['3x4'] || 0;
                    newCounts['4x6_print'] = pkg.items['4x6'] || 0;
                } else {
                    newCounts['2x3'] = pkg.items['2x3'] || 0;
                    newCounts['3x4'] = pkg.items['3x4'] || 0;
                    newCounts['4x6'] = pkg.items['4x6'] || 0;
                }
                
                globalCounts = newCounts;
                rebuildSlots();
                updateUI();
                autoFitAndRender();
            });
            wrap.appendChild(btn);

            if (pkg.isCustom) {
                const delBtn = document.createElement('button');
                delBtn.className = 'absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity z-10';
                delBtn.innerHTML = '<i class="fa-solid fa-times"></i>';
                delBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    quickPackages = quickPackages.filter(p => p.id !== pkg.id);
                    savePackages();
                    renderPackages();
                });
                wrap.appendChild(delBtn);
            }

            quickPackagesContainer.appendChild(wrap);
        });
    }

    // Modal Events
    if (btnCustomPkg) {
        btnCustomPkg.addEventListener('click', () => {
            customPkgForm.classList.toggle('hidden');
        });
    }

    if (sizeCategorySelect) {
        sizeCategorySelect.addEventListener('change', (e) => {
            if (e.target.value === 'lab') {
                categoryLab.classList.remove('hidden');
                categoryPrint.classList.add('hidden');
            } else {
                categoryLab.classList.add('hidden');
                categoryPrint.classList.remove('hidden');
            }
        });
    }

    if (btnSavePkg) {
        btnSavePkg.addEventListener('click', () => {
            const c2x3 = parseInt(pkg2x3.value) || 0;
            const c3x4 = parseInt(pkg3x4.value) || 0;
            const c4x6 = parseInt(pkg4x6.value) || 0;

            if (c2x3 === 0 && c3x4 === 0 && c4x6 === 0) {
                alert('Pilih minimal 1 frame!');
                return;
            }

            let label = pkgLabel.value.trim();
            if (!label) {
                let parts = [];
                if (c2x3 > 0) parts.push(`${c2x3} (2x3)`);
                if (c3x4 > 0) parts.push(`${c3x4} (3x4)`);
                if (c4x6 > 0) parts.push(`${c4x6} (4x6)`);
                label = parts.join(' + ');
            }

            quickPackages.push({
                id: 'pkg_' + Date.now(),
                label: label,
                items: { '2x3': c2x3, '3x4': c3x4, '4x6': c4x6 },
                isCustom: true
            });

            savePackages();
            renderPackages();
            
            // reset & hide
            pkg2x3.value = '0';
            pkg3x4.value = '0';
            pkg4x6.value = '0';
            pkgLabel.value = '';
            customPkgForm.classList.add('hidden');
        });
    }

    // ==========================================
    // UI UPDATES
    // ==========================================
    function renderPhotoList() {
        photoListEl.innerHTML = '';
        
        if (photos.length === 0) {
            previewArea.classList.add('hidden');
            uploadArea.classList.remove('hidden');
            return;
        }
        
        photos.forEach(photo => {
            const div = document.createElement('div');
            // Remove activePhotoId styling, just make it draggable
            div.className = `w-16 h-20 rounded-lg border-2 shrink-0 cursor-grab relative overflow-hidden transition-all group border-slate-200 hover:border-gold-500 hover:shadow-md`;
            div.draggable = true;
            
            div.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', photo.id);
                // Optional: set drag image or effects
            });
            
            const img = document.createElement('img');
            img.src = photo.url;
            img.className = 'w-full h-full object-cover pointer-events-none'; // disable pointer events on img to avoid drag bug
            
            const btnRemove = document.createElement('div');
            btnRemove.className = `absolute top-0 right-0 bg-red-500 text-white w-5 h-5 flex items-center justify-center text-[10px] cursor-pointer transition-opacity opacity-0 group-hover:opacity-100 z-10`;
            btnRemove.innerHTML = '<i class="fa-solid fa-times"></i>';
            
            btnRemove.addEventListener('click', (e) => {
                e.stopPropagation();
                photos = photos.filter(p => p.id !== photo.id);
                // Remove photoId from any slot using it
                slots.forEach(s => {
                    if(s.photoId === photo.id) s.photoId = null;
                });
                renderPhotoList();
                renderCanvas();
            });
            
            div.appendChild(img);
            div.appendChild(btnRemove);
            photoListEl.appendChild(div);
        });
    }

    function updateUI() {
        countDisplayEls.forEach(el => {
            const size = el.getAttribute('data-size');
            el.textContent = globalCounts[size];
        });

        // Enable count buttons always, no need for active photo
        countBtns.forEach(btn => {
            btn.disabled = false;
            btn.classList.remove('opacity-50', 'cursor-not-allowed');
        });

        gapDisplay.textContent = gap + ' mm';
        gapInput.value = gap;

        selectPaperEl.value = selectedPaper;
        selectOrientationEl.value = currentOrientation;
        paperDisplayLabel.textContent = `${selectedPaper} (${currentOrientation})`;

        let totalSlots = globalCounts['2x3'] + globalCounts['3x4'] + globalCounts['4x6'] + 
                         globalCounts['2x3_print'] + globalCounts['3x4_print'] + globalCounts['4x6_print'] + 
                         globalCounts['custom'];

        const disableDownload = totalSlots === 0 || isGenerating;
        btnDownloadJpg.disabled = disableDownload;
        btnDownloadPdf.disabled = disableDownload;
        btnPrint.disabled = disableDownload;
        
        if (isGenerating) {
            btnDownloadJpg.innerHTML = '<span class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span> Menyimpan...';
            btnDownloadPdf.innerHTML = '<span class="w-5 h-5 border-2 border-navy-900 border-t-transparent rounded-full animate-spin"></span> Menyimpan...';
            btnPrint.innerHTML = '<span class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span> Memproses...';
        } else {
            btnDownloadJpg.innerHTML = '<i class="fa-solid fa-download"></i> Unduh JPG';
            btnDownloadPdf.innerHTML = '<i class="fa-solid fa-file-pdf"></i> Unduh PDF';
            btnPrint.innerHTML = '<i class="fa-solid fa-print"></i> Cetak';
        }
    }

    // ==========================================
    // LOGIC: AUTO-FIT KERTAS & PACKING
    // ==========================================
    function simulatePacking(paperKey) {
        const paper = getPaperSize(paperKey);
        const maxWidth = paper.width - (MARGIN * 2);
        const maxHeight = paper.height - (MARGIN * 2);

        let currentX = 0; let currentY = 0; let rowHeight = 0;
        let sortedSlots = [...slots].sort((a, b) => b.h - a.h);
        let packedCount = 0;

        for (let slot of sortedSlots) {
            if (currentX + slot.w > maxWidth) {
                currentX = 0;
                currentY += rowHeight + gap;
                rowHeight = 0;
            }

            if (currentY + slot.h > maxHeight) {
                break;
            }

            currentX += slot.w + gap;
            rowHeight = Math.max(rowHeight, slot.h);
            packedCount++;
        }

        return packedCount === slots.length;
    }

    function autoFitAndRender() {
        if (slots.length === 0) {
            hideWarning();
            renderCanvas();
            return;
        }

        // Jika user menggunakan kertas custom, jangan auto-fit kertasnya
        if (selectedPaper === 'custom') {
            hideWarning();
            updateUI();
            renderCanvas();
            return;
        }

        const paperOrder = ['3R', '4R', 'A6', 'A5', 'A4'];
        let bestPaper = null;

        for (let p of paperOrder) {
            if (simulatePacking(p)) {
                bestPaper = p;
                break;
            }
        }

        if (bestPaper) {
            selectedPaper = bestPaper;
        } else {
            // Jika lebih dari A4, biarkan ke A4 dan sistem akan pagination otomatis
            selectedPaper = 'A4';
        }
        
        hideWarning();
        updateUI();
        renderCanvas();
    }

    function showWarning(msg) {
        warningText.textContent = msg;
        warningMessage.classList.remove('hidden');
    }

    function hideWarning() {
        warningMessage.classList.add('hidden');
    }

    // ==========================================
    // RENDER CANVAS
    // ==========================================
    function drawImageCropped(context, img, targetW, targetH, pxX, pxY, pxW, pxH, transform) {
        context.save();
        
        // Clip path to prevent image bleeding out of frame
        context.beginPath();
        context.rect(pxX, pxY, pxW, pxH);
        context.clip();

        const rot = transform.rotate || 0;
        let imgAspect = img.width / img.height;
        
        // If rotated 90 or 270, swap the aspect calculation
        if (rot === 90 || rot === 270) {
            imgAspect = img.height / img.width;
        }

        const targetAspect = targetW / targetH;
        
        let baseW = pxW;
        let baseH = pxH;
        
        if (imgAspect > targetAspect) {
            baseW = pxH * imgAspect;
        } else {
            baseH = pxW / imgAspect;
        }

        // Apply scale
        const finalW = baseW * transform.scale;
        const finalH = baseH * transform.scale;
        
        // Center image and apply pan translation
        const drawX = pxX + pxW / 2 + transform.x;
        const drawY = pxY + pxH / 2 + transform.y;
        
        context.translate(drawX, drawY);
        context.rotate(rot * Math.PI / 180);
        
        if (rot === 90 || rot === 270) {
            context.drawImage(img, -finalH / 2, -finalW / 2, finalH, finalW);
        } else {
            context.drawImage(img, -finalW / 2, -finalH / 2, finalW, finalH);
        }
        context.restore();
    }

    function renderCanvas() {
        const paper = getPaperSize(selectedPaper);
        const SCALE = 8; // pixel per mm for live preview
        
        canvas.width = paper.width * SCALE;
        canvas.height = paper.height * SCALE;

        // Background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        let sortedSlots = [...slots].sort((a, b) => b.h - a.h);

        const maxWidth = paper.width - (MARGIN * 2);
        const maxHeight = paper.height - (MARGIN * 2);

        let currentX = 0; let currentY = 0; let rowHeight = 0;
        let pageIdx = 1;

        for (let slot of sortedSlots) {
            if (currentX + slot.w > maxWidth) {
                currentX = 0;
                currentY += rowHeight + gap;
                rowHeight = 0;
            }

            if (currentY + slot.h > maxHeight) {
                pageIdx++;
                currentX = 0;
                currentY = 0;
                rowHeight = 0;
            }

            slot.page = pageIdx;
            slot.physX = currentX;
            slot.physY = currentY;

            const pxX = (MARGIN + currentX) * SCALE;
            const pxY = (MARGIN + currentY) * SCALE;
            const pxW = slot.w * SCALE;
            const pxH = slot.h * SCALE;

            slot.pxX = pxX;
            slot.pxY = pxY;
            slot.pxW = pxW;
            slot.pxH = pxH;

            if (slot.page === currentPage) {
                // Background frame
                ctx.fillStyle = '#f8fafc';
                ctx.fillRect(pxX, pxY, pxW, pxH);
                
                // Border
                ctx.strokeStyle = '#cbd5e1'; 
                ctx.lineWidth = 1.5;
                ctx.setLineDash([5, 5]);
                ctx.strokeRect(pxX, pxY, pxW, pxH);
                ctx.setLineDash([]); // reset

                if (slot.photoId) {
                    const photo = photos.find(p => p.id === slot.photoId);
                    if (photo && photo.imageObj) {
                        drawImageCropped(ctx, photo.imageObj, slot.w, slot.h, pxX, pxY, pxW, pxH, slot.transform);
                    }
                } else {
                    // Draw placeholder text
                    ctx.fillStyle = '#94a3b8';
                    ctx.font = `bold ${Math.max(12, SCALE * 2.5)}px Inter, sans-serif`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(slot.sizeKey, pxX + (pxW/2), pxY + (pxH/2) - (SCALE*2));
                    
                    ctx.font = `${Math.max(9, SCALE * 1.5)}px Inter, sans-serif`;
                    ctx.fillText('Drop foto ke sini', pxX + (pxW/2), pxY + (pxH/2) + (SCALE*2));
                }
            }

            currentX += slot.w + gap;
            rowHeight = Math.max(rowHeight, slot.h);
        }
        
        totalPages = pageIdx;
        if (currentPage > totalPages) currentPage = totalPages || 1;
        
        if (totalPages > 1) {
            paginationControls?.classList.remove('hidden');
            if (pageIndicator) pageIndicator.textContent = `${currentPage}/${totalPages}`;
            if (btnPrevPage) btnPrevPage.disabled = currentPage === 1;
            if (btnNextPage) btnNextPage.disabled = currentPage === totalPages;
        } else {
            paginationControls?.classList.add('hidden');
        }
    }

    // ==========================================
    // EXPORT GENERATE
    // ==========================================
    async function generateAndDownload(format) {
        isGenerating = true;
        updateUI();
        
        await new Promise(r => setTimeout(r, 50));

        const offscreen = document.createElement('canvas');
        const offCtx = offscreen.getContext('2d');
        const paper = getPaperSize(selectedPaper);
        const DPI = 300;
        const SCALE = DPI / 25.4; 
        
        offscreen.width = paper.width * SCALE;
        offscreen.height = paper.height * SCALE;

        let sortedSlots = [...slots].sort((a, b) => b.h - a.h);
        
        if (format === 'jpg') {
            let zip = null;
            if (totalPages > 1 && window.JSZip) {
                zip = new JSZip();
            }
            for (let page = 1; page <= totalPages; page++) {
                offCtx.fillStyle = '#ffffff';
                offCtx.fillRect(0, 0, offscreen.width, offscreen.height);
                for (let slot of sortedSlots.filter(s => s.page === page)) {
                    const pxX = (MARGIN + slot.physX) * SCALE;
                    const pxY = (MARGIN + slot.physY) * SCALE;
                    const pxW = slot.w * SCALE;
                    const pxH = slot.h * SCALE;

                    offCtx.strokeStyle = '#e2e8f0'; 
                    offCtx.lineWidth = 1;
                    offCtx.strokeRect(pxX, pxY, pxW, pxH);

                    if (slot.photoId) {
                        const photo = photos.find(p => p.id === slot.photoId);
                        if (photo && photo.imageObj) {
                            drawImageCropped(offCtx, photo.imageObj, slot.w, slot.h, pxX, pxY, pxW, pxH, slot.transform);
                        }
                    }
                }
                const url = offscreen.toDataURL("image/jpeg", 1.0);
                if (zip) {
                    const base64Data = url.replace(/^data:image\/jpeg;base64,/, "");
                    zip.file(`PasFoto_${selectedPaper}_Page_${page}.jpg`, base64Data, {base64: true});
                } else {
                    const link = document.createElement('a');
                    link.download = `PasFoto_${selectedPaper}_Page_${page}.jpg`;
                    link.href = url;
                    link.click();
                    await new Promise(r => setTimeout(r, 300));
                }
            }
            if (zip) {
                const content = await zip.generateAsync({type:"blob"});
                const a = document.createElement('a');
                a.href = URL.createObjectURL(content);
                a.download = `PasFoto_${selectedPaper}_${totalPages}pages.zip`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            }
        } else if (format === 'pdf') {
            const orientation = paper.width > paper.height ? 'l' : 'p';
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({
                orientation: orientation,
                unit: 'mm',
                format: [paper.width, paper.height]
            });
            for (let page = 1; page <= totalPages; page++) {
                if (page > 1) doc.addPage();
                offCtx.fillStyle = '#ffffff';
                offCtx.fillRect(0, 0, offscreen.width, offscreen.height);
                for (let slot of sortedSlots.filter(s => s.page === page)) {
                    const pxX = (MARGIN + slot.physX) * SCALE;
                    const pxY = (MARGIN + slot.physY) * SCALE;
                    const pxW = slot.w * SCALE;
                    const pxH = slot.h * SCALE;

                    offCtx.strokeStyle = '#e2e8f0'; 
                    offCtx.lineWidth = 1;
                    offCtx.strokeRect(pxX, pxY, pxW, pxH);

                    if (slot.photoId) {
                        const photo = photos.find(p => p.id === slot.photoId);
                        if (photo && photo.imageObj) {
                            drawImageCropped(offCtx, photo.imageObj, slot.w, slot.h, pxX, pxY, pxW, pxH, slot.transform);
                        }
                    }
                }
                const imgData = offscreen.toDataURL("image/jpeg", 1.0);
                doc.addImage(imgData, 'JPEG', 0, 0, paper.width, paper.height);
            }
            doc.save(`PasFoto_${selectedPaper}_Print.pdf`);
        }
        
        setTimeout(() => { 
            isGenerating = false; 
            updateUI();
        }, 500);
    }

    async function generateAndPrint() {
        isGenerating = true;
        updateUI();
        
        await new Promise(r => setTimeout(r, 50));

        const offscreen = document.createElement('canvas');
        const offCtx = offscreen.getContext('2d');
        const paper = getPaperSize(selectedPaper);
        const DPI = 300;
        const SCALE = DPI / 25.4; 
        
        offscreen.width = paper.width * SCALE;
        offscreen.height = paper.height * SCALE;

        let sortedSlots = [...slots].sort((a, b) => b.h - a.h);
        
        printArea.innerHTML = '';

        for (let page = 1; page <= totalPages; page++) {
            offCtx.fillStyle = '#ffffff';
            offCtx.fillRect(0, 0, offscreen.width, offscreen.height);
            for (let slot of sortedSlots.filter(s => s.page === page)) {
                const pxX = (MARGIN + slot.physX) * SCALE;
                const pxY = (MARGIN + slot.physY) * SCALE;
                const pxW = slot.w * SCALE;
                const pxH = slot.h * SCALE;

                offCtx.strokeStyle = '#e2e8f0'; 
                offCtx.lineWidth = 1;
                offCtx.strokeRect(pxX, pxY, pxW, pxH);

                if (slot.photoId) {
                    const photo = photos.find(p => p.id === slot.photoId);
                    if (photo && photo.imageObj) {
                        drawImageCropped(offCtx, photo.imageObj, slot.w, slot.h, pxX, pxY, pxW, pxH, slot.transform);
                    }
                }
            }
            const dataUrl = offscreen.toDataURL("image/jpeg", 1.0);
            
            const pwCm = paper.width / 10;
            const phCm = paper.height / 10;
            
            printArea.innerHTML += `
                <div style="width: ${pwCm}cm; height: ${phCm}cm; box-sizing: border-box; background-color: white; margin: 0 auto; display: flex; justify-content: center; align-items: center; page-break-after: always;">
                    <img src="${dataUrl}" style="width: 100%; height: 100%; object-fit: contain;" />
                </div>
            `;
        }
        
        let style = document.getElementById('print-page-style');
        if (!style) {
            style = document.createElement('style');
            style.id = 'print-page-style';
            document.head.appendChild(style);
        }
        
        // Convert to cm for CSS print layout matching for the div
        const pwCm = paper.width / 10;
        const phCm = paper.height / 10;
        
        let printW = paper.width;
        let printH = paper.height;
        
        // Penyesuaian khusus untuk deteksi Tray Printer otomatis (4R = 10x15 cm)
        if (selectedPaper === '4R') {
            printW = currentOrientation === 'landscape' ? 150 : 100;
            printH = currentOrientation === 'landscape' ? 100 : 150;
        }

        let pageSizeStr = `${printW}mm ${printH}mm`;
        if (selectedPaper === 'A4') pageSizeStr = currentOrientation === 'landscape' ? 'A4 landscape' : 'A4 portrait';
        else if (selectedPaper === 'A5') pageSizeStr = currentOrientation === 'landscape' ? 'A5 landscape' : 'A5 portrait';
        
        style.innerHTML = `@media print { 
            @page { size: ${pageSizeStr}; margin: 0; } 
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white !important; } 
        }`;

        document.body.appendChild(printArea);
        printArea.classList.remove('hidden');
        if (mainContent) mainContent.style.display = 'none';
        
        setTimeout(() => {
            window.print();
            if (mainContent) mainContent.style.display = '';
            printArea.classList.add('hidden');
            printArea.innerHTML = '';
            isGenerating = false; 
            updateUI();
        }, 500);
    }

    // ==========================================
    // EVENT LISTENERS
    // ==========================================
    
    // Pagination Listeners
    btnPrevPage?.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderCanvas();
        }
    });

    btnNextPage?.addEventListener('click', () => {
        if (currentPage < totalPages) {
            currentPage++;
            renderCanvas();
        }
    });

    // File Upload (Multiple Support)
    fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
            processFiles(e.target.files);
        }
    });

    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('border-gold-400', 'bg-gold-50');
    });
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('border-gold-400', 'bg-gold-50');
    });
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('border-gold-400', 'bg-gold-50');
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            processFiles(e.dataTransfer.files);
        }
    });

    // Canvas Dropzone for internal drag and external drop
    canvasDropzone.addEventListener('dragover', (e) => {
        e.preventDefault(); // allow drop
        
        // Show overlay ONLY if dragging external files
        if (e.dataTransfer.types.includes('Files')) {
            canvasOverlay.classList.remove('hidden');
            canvasOverlay.classList.add('flex');
        }
    });
    
    canvasDropzone.addEventListener('dragleave', () => {
        canvasOverlay.classList.add('hidden');
        canvasOverlay.classList.remove('flex');
    });
    
    canvasDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        canvasOverlay.classList.add('hidden');
        canvasOverlay.classList.remove('flex');

        const draggedPhotoId = e.dataTransfer.getData('text/plain');

        if (draggedPhotoId) {
            // Drag and Drop from Gallery to Canvas Slot
            const rect = canvas.getBoundingClientRect();
            
            // Mouse coordinate relative to visual canvas
            const clientX = e.clientX - rect.left;
            const clientY = e.clientY - rect.top;
            
            // Map to internal canvas coordinate system
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const x = clientX * scaleX;
            const y = clientY * scaleY;
            
            // Find which slot was dropped on
            const hitSlot = slots.find(s => {
                return s.pxX !== undefined && 
                       x >= s.pxX && x <= s.pxX + s.pxW &&
                       y >= s.pxY && y <= s.pxY + s.pxH;
            });
            
            if (hitSlot) {
                hitSlot.photoId = draggedPhotoId;
                hitSlot.transform = { scale: 1, x: 0, y: 0, rotate: 0 };
                renderCanvas();
            }
        } else if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            // Drop external files directly to canvas
            processFiles(e.dataTransfer.files);
        }
    });

    // Bind Counter Buttons
    countBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const size = btn.getAttribute('data-size');
            const delta = parseInt(btn.getAttribute('data-delta'));
            let current = globalCounts[size] || 0;
            current += delta;
            if (current < 0) current = 0;
            globalCounts[size] = current;
            
            rebuildSlots();
            updateUI();
            autoFitAndRender();
        });
    });

    // Custom Photo Size Listeners
    if (customPhotoW && customPhotoH) {
        customPhotoW.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            if (val > 0) {
                PHOTO_SIZES['custom'].width = val * 10; // cm to mm
                rebuildSlots();
                autoFitAndRender();
            }
        });
        customPhotoH.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            if (val > 0) {
                PHOTO_SIZES['custom'].height = val * 10; // cm to mm
                rebuildSlots();
                autoFitAndRender();
            }
        });
    }

    // Gap Listener
    gapInput.addEventListener('input', (e) => {
        gap = parseInt(e.target.value);
        updateUI();
        autoFitAndRender();
    });

    // Orientation Listener
    selectOrientationEl?.addEventListener('change', (e) => {
        currentOrientation = e.target.value;
        updateUI();
        autoFitAndRender();
    });

    // Select Paper (Manual override)
    selectPaperEl.addEventListener('change', (e) => {
        selectedPaper = e.target.value;
        if (selectedPaper === 'custom') {
            customPaperSettings.classList.remove('hidden');
        } else {
            customPaperSettings.classList.add('hidden');
        }
        updateUI();
        renderCanvas();
    });

    // Custom Paper Size Listeners
    if (customPaperW && customPaperH) {
        customPaperW.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            if (val > 0) {
                PAPER_SIZES['custom'].width = val * 10; // cm to mm
                updateUI();
                renderCanvas();
            }
        });
        customPaperH.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            if (val > 0) {
                PAPER_SIZES['custom'].height = val * 10; // cm to mm
                updateUI();
                renderCanvas();
            }
        });
    }

    // Generate & Print Buttons
    btnDownloadJpg.addEventListener('click', () => generateAndDownload('jpg'));
    btnDownloadPdf.addEventListener('click', () => generateAndDownload('pdf'));
    btnPrint.addEventListener('click', generateAndPrint);

    // INIT
    updateUI();
    renderCanvas();

    // In-Frame Edit (Pan and Zoom)
    let activeDragSlot = null;
    let isDragging = false;
    let lastMouseX = 0;
    let lastMouseY = 0;

    canvas.addEventListener('mousedown', (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        activeDragSlot = slots.find(s => {
            return s.pxX !== undefined && s.photoId &&
                   x >= s.pxX && x <= s.pxX + s.pxW &&
                   y >= s.pxY && y <= s.pxY + s.pxH;
        });

        if (activeDragSlot) {
            isDragging = true;
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
            canvas.style.cursor = 'grabbing';
        }
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging || !activeDragSlot) return;
        
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        const deltaX = (e.clientX - lastMouseX) * scaleX;
        const deltaY = (e.clientY - lastMouseY) * scaleY;

        activeDragSlot.transform.x += deltaX;
        activeDragSlot.transform.y += deltaY;

        lastMouseX = e.clientX;
        lastMouseY = e.clientY;

        renderCanvas();
    });

    window.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            activeDragSlot = null;
            canvas.style.cursor = 'default';
        }
    });

    canvas.addEventListener('wheel', (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        const hoverSlot = slots.find(s => {
            return s.pxX !== undefined && s.photoId &&
                   x >= s.pxX && x <= s.pxX + s.pxW &&
                   y >= s.pxY && y <= s.pxY + s.pxH;
        });

        if (hoverSlot) {
            e.preventDefault();
            const zoomAmount = 0.05;
            if (e.deltaY < 0) {
                // Zoom in
                hoverSlot.transform.scale += zoomAmount;
            } else {
                // Zoom out
                hoverSlot.transform.scale = Math.max(0.1, hoverSlot.transform.scale - zoomAmount);
            }
            renderCanvas();
        }
    }, { passive: false });

    // Double click to rotate 90 degrees
    canvas.addEventListener('dblclick', (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        const hitSlot = slots.find(s => {
            return s.pxX !== undefined && s.photoId &&
                   x >= s.pxX && x <= s.pxX + s.pxW &&
                   y >= s.pxY && y <= s.pxY + s.pxH;
        });

        if (hitSlot) {
            e.preventDefault();
            hitSlot.transform.rotate = (hitSlot.transform.rotate || 0) + 90;
            if (hitSlot.transform.rotate >= 360) {
                hitSlot.transform.rotate = 0;
            }
            renderCanvas();
        }
    });

    // Handle Resize
    function processFiles(files) {
        let loadedCount = 0;
        const validFiles = Array.from(files).filter(f => f.type.match('image.*'));
        
        if(validFiles.length === 0) return;

        validFiles.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const newPhoto = {
                        id: 'photo_' + Date.now() + '_' + Math.random(),
                        url: e.target.result,
                        imageObj: img
                    };
                    photos.push(newPhoto);
                    
                    loadedCount++;
                    if (loadedCount === validFiles.length) {
                        uploadArea.classList.add('hidden');
                        previewArea.classList.remove('hidden');
                        renderPhotoList();
                        updateUI();
                        
                        // Optionally, if slots exist, we could auto-fill empty ones? 
                        // For now, let the user manually drag them.
                        renderCanvas();
                    }
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    // Auto-fill button
    if (btnAutoFill) {
        btnAutoFill.addEventListener('click', () => {
            if (photos.length === 0 || slots.length === 0) {
                alert('Pastikan sudah ada foto yang diunggah dan mengatur jumlah ukuran cetak terlebih dahulu.');
                return;
            }
            
            let photoIndex = 0;
            slots.forEach(slot => {
                slot.photoId = photos[photoIndex].id;
                slot.transform = { scale: 1, x: 0, y: 0 };
                photoIndex = (photoIndex + 1) % photos.length;
            });
            
            renderCanvas();
        });
    }

    // Init
    loadPackages();
    renderPackages();
    updateUI();
    renderCanvas();
});
