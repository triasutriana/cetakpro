document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // KONSTANTA & PENGATURAN UKURAN (dalam milimeter)
    // ==========================================
    const PAPER_SIZES = {
        'PVC': { width: 200, height: 300 },
        'A5': { width: 148, height: 210 },
        'A4': { width: 210, height: 297 },
        'A3': { width: 297, height: 420 },
        'A3+': { width: 320, height: 480 },
        'custom': { width: 210, height: 297 },
    };

    const MARGIN = 4; // mm margin kertas

    // ==========================================
    // STATE (SLOT-BASED TEMPLATE)
    // ==========================================
    let photos = []; // Array of {id, url, imageObj}
    
    // Custom Frame Size & Count State
    let customWidth = 90; // mm (9.0 cm default)
    let customHeight = 55; // mm (5.5 cm default)
    let totalFrames = 0;
    let allowAutoRotate = true;
    let showCropMarks = false;

    let slots = []; // Array of {id, w, h, photoId, pxX, pxY, pxW, pxH, transform, isRotated}

    let selectedPaper = 'A4';
    let gap = 0; // mm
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
    
    const inputWidth = document.getElementById('input-width');
    const inputHeight = document.getElementById('input-height');
    const frameCountDisplay = document.getElementById('frame-count');
    const countBtns = document.querySelectorAll('.btn-count');
    const autoRotateCheckbox = document.getElementById('auto-rotate');
    const showCropMarksCheckbox = document.getElementById('show-crop-marks');
    
    const selectPaperEl = document.getElementById('select-paper');
    const customPaperSettings = document.getElementById('custom-paper-settings');
    const customPaperW = document.getElementById('custom-paper-w');
    const customPaperH = document.getElementById('custom-paper-h');
    const gapInput = document.getElementById('gap-input');
    const gapDisplay = document.getElementById('gap-display');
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
    // LOGIC: SLOT REBUILDER
    // ==========================================
    function rebuildSlots() {
        let newSlots = [];
        for (let i = 0; i < totalFrames; i++) {
            // Try to preserve previously assigned photo
            const existingSlot = slots.find(s => s.photoId && !s.usedInRebuild);
            let assignedPhotoId = null;
            let existingTransform = { scale: 1, x: 0, y: 0 };
            
            if (existingSlot) {
                assignedPhotoId = existingSlot.photoId;
                existingTransform = { ...existingSlot.transform };
                existingSlot.usedInRebuild = true;
            }
            
            newSlots.push({
                id: 'slot_' + Date.now() + '_' + Math.random(),
                w: customWidth,
                h: customHeight,
                photoId: assignedPhotoId,
                transform: existingTransform,
                isRotated: false,
                isMirrored: false
            });
        }
        slots = newSlots;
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
            div.className = `w-20 h-12 rounded-lg border-2 shrink-0 cursor-grab relative overflow-hidden transition-all group border-slate-200 hover:border-gold-500 hover:shadow-md`;
            div.draggable = true;
            
            div.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', photo.id);
            });
            
            const img = document.createElement('img');
            img.src = photo.url;
            img.className = 'w-full h-full object-cover pointer-events-none'; 
            
            const btnRemove = document.createElement('div');
            btnRemove.className = `absolute top-0 right-0 bg-red-500 text-white w-5 h-5 flex items-center justify-center text-[10px] cursor-pointer transition-opacity opacity-0 group-hover:opacity-100 z-10`;
            btnRemove.innerHTML = '<i class="fa-solid fa-times"></i>';
            
            btnRemove.addEventListener('click', (e) => {
                e.stopPropagation();
                photos = photos.filter(p => p.id !== photo.id);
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
        frameCountDisplay.textContent = totalFrames;
        gapDisplay.textContent = gap + ' mm';
        gapInput.value = gap;

        selectPaperEl.value = selectedPaper;
        paperDisplayLabel.textContent = selectedPaper;

        const disableDownload = totalFrames === 0 || isGenerating;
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
    // LOGIC: PACKING ALGORITHM
    // ==========================================
    function packSlots() {
        if (slots.length === 0) {
            hideWarning();
            return;
        }

        const paper = PAPER_SIZES[selectedPaper];
        const maxWidth = paper.width - (MARGIN * 2);
        const maxHeight = paper.height - (MARGIN * 2);

        // Check if rotated fits better
        let useRotated = false;
        
        if (allowAutoRotate) {
            // Compare packing efficiency: normal vs rotated
            const normalCount = simulatePackSingleSize(customWidth, customHeight, maxWidth, maxHeight, gap);
            const rotatedCount = simulatePackSingleSize(customHeight, customWidth, maxWidth, maxHeight, gap);
            
            if (rotatedCount > normalCount) {
                useRotated = true;
            }
        }

        let slotW = useRotated ? customHeight : customWidth;
        let slotH = useRotated ? customWidth : customHeight;

        let currentX = 0; let currentY = 0; let rowHeight = 0;
        let pageIdx = 1;

        for (let slot of slots) {
            slot.w = slotW;
            slot.h = slotH;
            slot.isRotated = useRotated;
            
            // Check if fits horizontally
            if (currentX + slot.w > maxWidth) {
                currentX = 0;
                currentY += rowHeight + gap;
                rowHeight = 0;
            }

            // Check if fits vertically
            if (currentY + slot.h > maxHeight) {
                pageIdx++;
                currentX = 0;
                currentY = 0;
                rowHeight = 0;
            }

            slot.page = pageIdx;
            slot.pxX = currentX;
            slot.pxY = currentY;
            
            currentX += slot.w + gap;
            rowHeight = Math.max(rowHeight, slot.h);
        }

        totalPages = pageIdx;

        // Calculate bounding box and apply horizontal centering offset per page
        for (let page = 1; page <= totalPages; page++) {
            let actualMaxX = 0;
            let slotsInPage = slots.filter(s => s.page === page);
            for (let slot of slotsInPage) {
                if (slot.pxX + slot.w > actualMaxX) actualMaxX = slot.pxX + slot.w;
            }
            
            const offsetX = (maxWidth - actualMaxX) / 2;
            
            for (let slot of slotsInPage) {
                slot.pxX += offsetX;
                slot.physX = slot.pxX;
                slot.physY = slot.pxY;
            }
        }

        hideWarning();
    }

    function simulatePackSingleSize(w, h, maxW, maxH, gapSize) {
        if (w > maxW || h > maxH) return 0;
        const cols = Math.floor((maxW + gapSize) / (w + gapSize));
        const rows = Math.floor((maxH + gapSize) / (h + gapSize));
        return cols * rows;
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
    function drawImageCropped(context, img, targetW, targetH, pxX, pxY, pxW, pxH, transform, isRotated, mirror) {
        context.save();
        
        // Clip path to prevent image bleeding out of frame
        context.beginPath();
        context.rect(pxX, pxY, pxW, pxH);
        context.clip();

        // If slot is rotated, the image drawn should also be rotated so the user sees it properly
        let drawAreaW = pxW;
        let drawAreaH = pxH;
        
        if (isRotated) {
            context.translate(pxX + pxW/2, pxY + pxH/2);
            context.rotate(Math.PI / 2);
            context.translate(-(pxX + pxW/2), -(pxY + pxH/2));
            // Swap visual W and H for drawing math
            drawAreaW = pxH;
            drawAreaH = pxW;
        }

        const imgAspect = img.width / img.height;
        const targetAspect = drawAreaW / drawAreaH;
        
        let baseW = drawAreaW;
        let baseH = drawAreaH;
        
        if (imgAspect > targetAspect) {
            baseW = drawAreaH * imgAspect;
        } else {
            baseH = drawAreaW / imgAspect;
        }

        // Apply scale
        const finalW = baseW * transform.scale;
        const finalH = baseH * transform.scale;
        
        // Center image and apply pan translation
        const cx = pxX + (pxW - drawAreaW) / 2;
        const cy = pxY + (pxH - drawAreaH) / 2;
        
        const drawX = cx + (drawAreaW - finalW) / 2 + transform.x;
        const drawY = cy + (drawAreaH - finalH) / 2 + transform.y;
        
        if (mirror) {
            context.scale(-1, 1);
            context.drawImage(img, -drawX - finalW, drawY, finalW, finalH);
        } else {
            context.drawImage(img, drawX, drawY, finalW, finalH);
        }
        
        context.restore();
    }

    function drawCropMarksLine(context, pxX, pxY, pxW, pxH, scale, color, gapMm = 0) {
        const markLen = 5 * scale; // 5mm length approx
        context.strokeStyle = color;
        context.lineWidth = Math.max(1, 1 * (scale / 4));
        context.beginPath();
        
        // Top Left
        context.moveTo(pxX, pxY - markLen); context.lineTo(pxX, pxY);
        context.moveTo(pxX - markLen, pxY); context.lineTo(pxX, pxY);
        
        // Top Right
        context.moveTo(pxX + pxW, pxY - markLen); context.lineTo(pxX + pxW, pxY);
        context.moveTo(pxX + pxW, pxY); context.lineTo(pxX + pxW + markLen, pxY);
        
        // Bottom Left
        context.moveTo(pxX, pxY + pxH); context.lineTo(pxX, pxY + pxH + markLen);
        context.moveTo(pxX - markLen, pxY + pxH); context.lineTo(pxX, pxY + pxH);
        
        // Bottom Right
        context.moveTo(pxX + pxW, pxY + pxH); context.lineTo(pxX + pxW, pxY + pxH + markLen);
        context.moveTo(pxX + pxW, pxY + pxH); context.lineTo(pxX + pxW + markLen, pxY + pxH);
        
        context.stroke();

        // Center Gap Fold Marks (Dashed Line)
        if (gapMm > 0) {
            const gapPx = gapMm * scale;
            const halfGap = gapPx / 2;
            
            context.save();
            context.beginPath();
            context.setLineDash([5, 5]);
            context.strokeStyle = color;
            context.lineWidth = Math.max(0.5, 0.5 * (scale / 4));
            
            // Horizontal lines (Top and Bottom gap center)
            context.moveTo(pxX, pxY - halfGap); context.lineTo(pxX + pxW, pxY - halfGap);
            context.moveTo(pxX, pxY + pxH + halfGap); context.lineTo(pxX + pxW, pxY + pxH + halfGap);
            
            // Vertical lines (Left and Right gap center)
            context.moveTo(pxX - halfGap, pxY); context.lineTo(pxX - halfGap, pxY + pxH);
            context.moveTo(pxX + pxW + halfGap, pxY); context.lineTo(pxX + pxW + halfGap, pxY + pxH);
            
            context.stroke();
            context.restore();
        }
    }

    function renderCanvas() {
        packSlots();
        
        const paper = PAPER_SIZES[selectedPaper];
        // Adaptive scale for preview. If A3, make scale smaller to fit screen.
        let SCALE = 6; 
        if (paper.width > 220) SCALE = 4; // A3 is huge, scale down preview
        
        canvas.width = paper.width * SCALE;
        canvas.height = paper.height * SCALE;

        // Background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let slot of slots) {
            if (slot.page !== currentPage) continue;

            const pxX = (MARGIN + slot.pxX) * SCALE;
            const pxY = (MARGIN + slot.pxY) * SCALE;
            const pxW = slot.w * SCALE;
            const pxH = slot.h * SCALE;

            // Background frame
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(pxX, pxY, pxW, pxH);
            
            // Border
            ctx.strokeStyle = '#cbd5e1'; 
            ctx.lineWidth = 1.5;
            ctx.setLineDash([5, 5]);
            ctx.strokeRect(pxX, pxY, pxW, pxH);
            ctx.setLineDash([]); // reset

            if (showCropMarks) {
                drawCropMarksLine(ctx, pxX, pxY, pxW, pxH, SCALE, '#94a3b8', gap);
            }

            if (slot.photoId) {
                const photo = photos.find(p => p.id === slot.photoId);
                if (photo && photo.imageObj) {
                    drawImageCropped(ctx, photo.imageObj, slot.w, slot.h, pxX, pxY, pxW, pxH, slot.transform, slot.isRotated, slot.isMirrored);
                }
            } else {
                // Draw placeholder text
                ctx.fillStyle = '#94a3b8';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                ctx.font = `bold ${Math.max(10, SCALE * 2)}px Inter, sans-serif`;
                let displayW = slot.isRotated ? slot.h : slot.w;
                let displayH = slot.isRotated ? slot.w : slot.h;
                ctx.fillText(`${displayW/10}x${displayH/10} cm`, pxX + (pxW/2), pxY + (pxH/2) - (SCALE*2));
                
                ctx.font = `${Math.max(8, SCALE * 1.5)}px Inter, sans-serif`;
                ctx.fillText('Drop desain ke sini', pxX + (pxW/2), pxY + (pxH/2) + (SCALE*2));
            }
        }
        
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
        const paper = PAPER_SIZES[selectedPaper];
        const DPI = 300;
        const SCALE = DPI / 25.4; 
        
        offscreen.width = paper.width * SCALE;
        offscreen.height = paper.height * SCALE;

        if (format === 'jpg') {
            let zip = null;
            if (totalPages > 1 && window.JSZip) {
                zip = new JSZip();
            }
            for (let page = 1; page <= totalPages; page++) {
                offCtx.fillStyle = '#ffffff';
                offCtx.fillRect(0, 0, offscreen.width, offscreen.height);
                for (let slot of slots.filter(s => s.page === page)) {
                    const pxX = (MARGIN + slot.physX) * SCALE;
                    const pxY = (MARGIN + slot.physY) * SCALE;
                    const pxW = slot.w * SCALE;
                    const pxH = slot.h * SCALE;

                    offCtx.strokeStyle = '#e2e8f0'; 
                    offCtx.lineWidth = 1;
                    offCtx.strokeRect(pxX, pxY, pxW, pxH);

                    if (showCropMarks) {
                        drawCropMarksLine(offCtx, pxX, pxY, pxW, pxH, SCALE, '#cbd5e1', gap);
                    }

                    if (slot.photoId) {
                        const photo = photos.find(p => p.id === slot.photoId);
                        if (photo && photo.imageObj) {
                            drawImageCropped(offCtx, photo.imageObj, slot.w, slot.h, pxX, pxY, pxW, pxH, slot.transform, slot.isRotated, slot.isMirrored);
                        }
                    }
                }
                const url = offscreen.toDataURL("image/jpeg", 1.0);
                if (zip) {
                    const base64Data = url.replace(/^data:image\/jpeg;base64,/, "");
                    zip.file(`KartuNama_${selectedPaper}_Page_${page}.jpg`, base64Data, {base64: true});
                } else {
                    const link = document.createElement('a');
                    link.download = `KartuNama_${selectedPaper}_Page_${page}.jpg`;
                    link.href = url;
                    link.click();
                    await new Promise(r => setTimeout(r, 300));
                }
            }
            if (zip) {
                const content = await zip.generateAsync({type:"blob"});
                const a = document.createElement('a');
                a.href = URL.createObjectURL(content);
                a.download = `KartuNama_${selectedPaper}_${totalPages}pages.zip`;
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
                for (let slot of slots.filter(s => s.page === page)) {
                    const pxX = (MARGIN + slot.physX) * SCALE;
                    const pxY = (MARGIN + slot.physY) * SCALE;
                    const pxW = slot.w * SCALE;
                    const pxH = slot.h * SCALE;

                    offCtx.strokeStyle = '#e2e8f0'; 
                    offCtx.lineWidth = 1;
                    offCtx.strokeRect(pxX, pxY, pxW, pxH);

                    if (showCropMarks) {
                        drawCropMarksLine(offCtx, pxX, pxY, pxW, pxH, SCALE, '#cbd5e1', gap);
                    }

                    if (slot.photoId) {
                        const photo = photos.find(p => p.id === slot.photoId);
                        if (photo && photo.imageObj) {
                            drawImageCropped(offCtx, photo.imageObj, slot.w, slot.h, pxX, pxY, pxW, pxH, slot.transform, slot.isRotated, slot.isMirrored);
                        }
                    }
                }
                const imgData = offscreen.toDataURL("image/jpeg", 1.0);
                doc.addImage(imgData, 'JPEG', 0, 0, paper.width, paper.height);
            }
            doc.save(`KartuNama_${selectedPaper}_Print.pdf`);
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
        const paper = PAPER_SIZES[selectedPaper];
        const DPI = 300;
        const SCALE = DPI / 25.4; 
        
        offscreen.width = paper.width * SCALE;
        offscreen.height = paper.height * SCALE;

        let printHtml = '';

        for (let page = 1; page <= totalPages; page++) {
            offCtx.fillStyle = '#ffffff';
            offCtx.fillRect(0, 0, offscreen.width, offscreen.height);
            for (let slot of slots.filter(s => s.page === page)) {
                const pxX = (MARGIN + slot.physX) * SCALE;
                const pxY = (MARGIN + slot.physY) * SCALE;
                const pxW = slot.w * SCALE;
                const pxH = slot.h * SCALE;

                offCtx.strokeStyle = '#e2e8f0'; 
                offCtx.lineWidth = 1;
                offCtx.strokeRect(pxX, pxY, pxW, pxH);

                if (showCropMarks) {
                    drawCropMarksLine(offCtx, pxX, pxY, pxW, pxH, SCALE, '#cbd5e1', gap);
                }

                if (slot.photoId) {
                    const photo = photos.find(p => p.id === slot.photoId);
                    if (photo && photo.imageObj) {
                        drawImageCropped(offCtx, photo.imageObj, slot.w, slot.h, pxX, pxY, pxW, pxH, slot.transform, slot.isRotated, slot.isMirrored);
                    }
                }
            }
            const dataUrl = offscreen.toDataURL("image/jpeg", 1.0);
            printHtml += `<img src="${dataUrl}" style="page-break-after: always;" />`;
        }
        
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`
                <html>
                    <head>
                        <title>Cetak Kartu Nama</title>
                        <style>
                            @page { size: ${paper.width}mm ${paper.height}mm; margin: 0; }
                            body { margin: 0; padding: 0; display: flex; flex-direction: column; align-items: center; background: #fff; }
                            img { width: ${paper.width}mm; height: ${paper.height}mm; object-fit: contain; }
                        </style>
                    </head>
                    <body onload="setTimeout(function(){ window.print(); window.close(); }, 500);">
                        ${printHtml}
                    </body>
                </html>
            `);
            printWindow.document.close();
        } else {
            alert('Gagal membuka pop-up untuk mencetak. Harap izinkan pop-up di browser Anda.');
        }
        
        isGenerating = false; 
        updateUI();
    }

    // ==========================================
    // EVENT LISTENERS
    // ==========================================
    
    // Inputs Change
    inputWidth.addEventListener('change', (e) => {
        customWidth = parseFloat(e.target.value) * 10 || 90; // convert cm to mm
        rebuildSlots();
        renderCanvas();
    });

    inputHeight.addEventListener('change', (e) => {
        customHeight = parseFloat(e.target.value) * 10 || 55; // convert cm to mm
        rebuildSlots();
        renderCanvas();
    });

    autoRotateCheckbox.addEventListener('change', (e) => {
        allowAutoRotate = e.target.checked;
        renderCanvas();
    });

    if (showCropMarksCheckbox) {
        showCropMarksCheckbox.addEventListener('change', (e) => {
            showCropMarks = e.target.checked;
            renderCanvas();
        });
    }

    countBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const delta = parseInt(btn.getAttribute('data-delta'));
            const newVal = totalFrames + delta;
            
            if (newVal >= 0) {
                totalFrames = newVal;
                rebuildSlots();
                updateUI();
                renderCanvas();
            }
        });
    });

    // Gap
    gapInput.addEventListener('input', (e) => {
        gap = parseInt(e.target.value);
        updateUI();
        renderCanvas();
    });

    // Select Paper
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

    customPaperW.addEventListener('input', (e) => {
        PAPER_SIZES.custom.width = (parseFloat(e.target.value) || 21) * 10;
        updateUI();
        renderCanvas();
    });

    customPaperH.addEventListener('input', (e) => {
        PAPER_SIZES.custom.height = (parseFloat(e.target.value) || 29.7) * 10;
        updateUI();
        renderCanvas();
    });

    // File Upload
    fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
            processFiles(e.target.files);
        }
    });
    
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

    // Canvas Dropzone
    canvasDropzone.addEventListener('dragover', (e) => {
        e.preventDefault(); 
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
            const rect = canvas.getBoundingClientRect();
            const clientX = e.clientX - rect.left;
            const clientY = e.clientY - rect.top;
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const x = clientX * scaleX;
            const y = clientY * scaleY;
            
            // Map x, y back to pxX, pxY coordinates
            const paper = PAPER_SIZES[selectedPaper];
            let SCALE = 6; 
            if (paper.width > 220) SCALE = 4;
            
            const hitSlot = slots.find(s => {
                if (s.pxX === undefined) return false;
                const spxX = (MARGIN + s.pxX) * SCALE;
                const spxY = (MARGIN + s.pxY) * SCALE;
                const spxW = s.w * SCALE;
                const spxH = s.h * SCALE;
                return x >= spxX && x <= spxX + spxW &&
                       y >= spxY && y <= spxY + spxH;
            });
            
            if (hitSlot) {
                hitSlot.photoId = draggedPhotoId;
                hitSlot.transform = { scale: 1, x: 0, y: 0 };
                renderCanvas();
            }
        } else if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            processFiles(e.dataTransfer.files);
        }
    });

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

        const paper = PAPER_SIZES[selectedPaper];
        let SCALE = 6; if (paper.width > 220) SCALE = 4;

        activeDragSlot = slots.find(s => {
            if (s.pxX === undefined || !s.photoId) return false;
            const spxX = (MARGIN + s.pxX) * SCALE;
            const spxY = (MARGIN + s.pxY) * SCALE;
            const spxW = s.w * SCALE;
            const spxH = s.h * SCALE;
            return x >= spxX && x <= spxX + spxW &&
                   y >= spxY && y <= spxY + spxH;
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

        // Apply rotation modifier if slot is rotated
        if (activeDragSlot.isRotated) {
            activeDragSlot.transform.x += deltaY;
            activeDragSlot.transform.y -= deltaX;
        } else {
            activeDragSlot.transform.x += deltaX;
            activeDragSlot.transform.y += deltaY;
        }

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

        const paper = PAPER_SIZES[selectedPaper];
        let SCALE = 6; if (paper.width > 220) SCALE = 4;

        const hoverSlot = slots.find(s => {
            if (s.pxX === undefined || !s.photoId) return false;
            const spxX = (MARGIN + s.pxX) * SCALE;
            const spxY = (MARGIN + s.pxY) * SCALE;
            const spxW = s.w * SCALE;
            const spxH = s.h * SCALE;
            return x >= spxX && x <= spxX + spxW &&
                   y >= spxY && y <= spxY + spxH;
        });

        if (hoverSlot) {
            e.preventDefault();
            const zoomAmount = 0.05;
            if (e.deltaY < 0) {
                hoverSlot.transform.scale += zoomAmount;
            } else {
                hoverSlot.transform.scale = Math.max(0.1, hoverSlot.transform.scale - zoomAmount);
            }
            renderCanvas();
        }
    }, { passive: false });

    // Double-Click to Mirror specific slot
    canvas.addEventListener('dblclick', (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        const paper = PAPER_SIZES[selectedPaper];
        let SCALE = 6; if (paper.width > 220) SCALE = 4;

        const dblSlot = slots.find(s => {
            if (s.pxX === undefined || !s.photoId) return false;
            const spxX = (MARGIN + s.pxX) * SCALE;
            const spxY = (MARGIN + s.pxY) * SCALE;
            const spxW = s.w * SCALE;
            const spxH = s.h * SCALE;
            return x >= spxX && x <= spxX + spxW &&
                   y >= spxY && y <= spxY + spxH;
        });

        if (dblSlot) {
            dblSlot.isMirrored = !dblSlot.isMirrored;
            renderCanvas();
        }
    });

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
                        renderCanvas();
                    }
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    // Generate & Print Buttons
    btnDownloadJpg.addEventListener('click', () => generateAndDownload('jpg'));
    btnDownloadPdf.addEventListener('click', () => generateAndDownload('pdf'));
    btnPrint.addEventListener('click', generateAndPrint);

    // Auto-fill button
    if (btnAutoFill) {
        btnAutoFill.addEventListener('click', () => {
            if (photos.length === 0 || slots.length === 0) {
                alert('Pastikan sudah ada desain yang diunggah dan mengatur jumlah frame terlebih dahulu.');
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
    updateUI();
    renderCanvas();
});
