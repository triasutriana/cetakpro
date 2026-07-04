document.addEventListener('DOMContentLoaded', () => {
    // ─── STATE ──────────────────────────────────────────────────────────────────
    let uploadedImage = null;
    let stickerWidth = 5.0;  // cm
    let stickerHeight = 5.0; // cm
    let selectedPaper = 'A3+';
    let gapMm = 0; // mm
    let isLocked = true; // Lock aspect ratio
    let imageRatio = 1;  // Original image aspect ratio
    
    let margins = {
        top: 0.0,    // cm
        bottom: 0.0, // cm
        left: 0.0,   // cm
        right: 0.0   // cm
    };
    
    const paperTypes = {
        'A3+': { w: 32.9, h: 48.3 },
        'A3':  { w: 29.7, h: 42.0 },
        'A4':  { w: 21.0, h: 29.7 },
        'custom': { w: 21.0, h: 29.7 }
    };

    // ─── DOM ELEMENTS ──────────────────────────────────────────────────────────
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const imagePreviewContainer = document.getElementById('image-preview-container');
    const uploadedImageEl = document.getElementById('uploaded-image');
    const btnRemoveImage = document.getElementById('btn-remove-image');

    const inputWidth = document.getElementById('sticker-width');
    const inputHeight = document.getElementById('sticker-height');
    const btnLockRatio = document.getElementById('btn-lock-ratio');
    const lockIcon = document.getElementById('lock-icon');
    const lockText = document.getElementById('lock-text');

    const selectPaper = document.getElementById('paper-size');
    const customPaperContainer = document.getElementById('custom-paper-container');
    const inputCustomPaperWidth = document.getElementById('custom-paper-width');
    const inputCustomPaperHeight = document.getElementById('custom-paper-height');
    const inputMarginTop = document.getElementById('margin-top');
    const inputMarginBottom = document.getElementById('margin-bottom');
    const inputMarginLeft = document.getElementById('margin-left');
    const inputMarginRight = document.getElementById('margin-right');
    const inputGap = document.getElementById('gap-input');
    const gapLabel = document.getElementById('gap-label');

    const statsColsRows = document.getElementById('stats-cols-rows');
    const statsTotal = document.getElementById('stats-total');

    const previewPaper = document.getElementById('preview-paper');
    const previewGrid = document.getElementById('preview-grid');
    const previewError = document.getElementById('preview-error');
    const paperLabel = document.getElementById('paper-label');

    const btnPrint = document.getElementById('btn-print');
    const printArea = document.getElementById('print-area');
    const appDiv = document.getElementById('app');

    // ─── LOGIKA KALKULASI NESTING ───────────────────────────────────────────────
    function getLayoutStats() {
        const paper = paperTypes[selectedPaper];
        if (!paper) return { cols: 0, rows: 0, total: 0, usableW: 0, usableH: 0 };
    
        const usableW = paper.w - margins.left - margins.right;
        const usableH = paper.h - margins.top - margins.bottom;
    
        const sW = parseFloat(stickerWidth) || 0;
        const sH = parseFloat(stickerHeight) || 0;
        const gCm = (parseFloat(gapMm) || 0) / 10;
    
        if (sW <= 0 || sH <= 0 || usableW <= 0 || usableH <= 0) {
            return { cols: 0, rows: 0, total: 0, usableW, usableH };
        }
    
        // Rumus: cols * sW + (cols - 1) * gCm <= usableW
        // cols * (sW + gCm) <= usableW + gCm
        const cols = Math.floor((usableW + gCm) / (sW + gCm));
        const rows = Math.floor((usableH + gCm) / (sH + gCm));
    
        const finalCols = Math.max(0, cols);
        const finalRows = Math.max(0, rows);
    
        return {
            cols: finalCols,
            rows: finalRows,
            total: finalCols * finalRows,
            usableW,
            usableH
        };
    }

    // ─── UPLOAD GAMBAR ──────────────────────────────────────────────────────────
    function handleFileUpload(file) {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            alert('Mohon unggah file gambar (PNG disarankan untuk stiker).');
            return;
        }
    
        if (uploadedImage && uploadedImage.startsWith('blob:')) {
            URL.revokeObjectURL(uploadedImage);
        }
        
        uploadedImage = URL.createObjectURL(file);
        
        const img = new Image();
        img.onload = () => {
            imageRatio = img.width / img.height;
            if (isLocked) {
                stickerHeight = parseFloat((stickerWidth / imageRatio).toFixed(2));
                inputHeight.value = stickerHeight;
            }
            updateUI();
        };
        img.src = uploadedImage;
    }
    
    dropZone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
        handleFileUpload(e.target.files[0]);
        e.target.value = '';
    });
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('border-blue-400', 'bg-blue-50');
    });
    dropZone.addEventListener('dragleave', (e) => {
        dropZone.classList.remove('border-blue-400', 'bg-blue-50');
    });
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('border-blue-400', 'bg-blue-50');
        handleFileUpload(e.dataTransfer.files[0]);
    });

    btnRemoveImage.addEventListener('click', () => {
        if (uploadedImage && uploadedImage.startsWith('blob:')) {
            URL.revokeObjectURL(uploadedImage);
        }
        uploadedImage = null;
        imageRatio = 1;
        fileInput.value = '';
        updateUI();
    });

    // ─── EVENT LISTENERS PENGATURAN ─────────────────────────────────────────────
    btnLockRatio.addEventListener('click', () => {
        isLocked = !isLocked;
        if (isLocked) {
            btnLockRatio.className = 'text-xs font-bold px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 bg-navy-100 text-navy-700';
            lockIcon.textContent = '🔒';
            lockText.textContent = 'Terkunci';
            // Sync height based on current width
            if (uploadedImage) {
                stickerHeight = parseFloat((stickerWidth / imageRatio).toFixed(2));
                inputHeight.value = stickerHeight;
            }
        } else {
            btnLockRatio.className = 'text-xs font-bold px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 bg-slate-100 text-slate-400';
            lockIcon.textContent = '🔓';
            lockText.textContent = 'Bebas';
        }
        updateUI();
    });

    inputWidth.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (isNaN(val)) return;
        stickerWidth = val;
        if (isLocked && uploadedImage && stickerWidth > 0) {
            stickerHeight = parseFloat((stickerWidth / imageRatio).toFixed(2));
            inputHeight.value = stickerHeight;
        }
        updateUI();
    });

    inputHeight.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (isNaN(val)) return;
        stickerHeight = val;
        if (isLocked && uploadedImage && stickerHeight > 0) {
            stickerWidth = parseFloat((stickerHeight * imageRatio).toFixed(2));
            inputWidth.value = stickerWidth;
        }
        updateUI();
    });

    selectPaper.addEventListener('change', (e) => {
        selectedPaper = e.target.value;
        if (selectedPaper === 'custom') {
            customPaperContainer.classList.remove('hidden');
        } else {
            customPaperContainer.classList.add('hidden');
        }
        updateUI();
    });

    inputCustomPaperWidth.addEventListener('input', (e) => {
        paperTypes['custom'].w = parseFloat(e.target.value) || 21.0;
        updateUI();
    });

    inputCustomPaperHeight.addEventListener('input', (e) => {
        paperTypes['custom'].h = parseFloat(e.target.value) || 29.7;
        updateUI();
    });

    inputMarginTop.addEventListener('input', (e) => { margins.top = parseFloat(e.target.value) || 0; updateUI(); });
    inputMarginBottom.addEventListener('input', (e) => { margins.bottom = parseFloat(e.target.value) || 0; updateUI(); });
    inputMarginLeft.addEventListener('input', (e) => { margins.left = parseFloat(e.target.value) || 0; updateUI(); });
    inputMarginRight.addEventListener('input', (e) => { margins.right = parseFloat(e.target.value) || 0; updateUI(); });

    inputGap.addEventListener('input', (e) => {
        gapMm = parseFloat(e.target.value) || 0;
        gapLabel.textContent = gapMm + ' mm';
        updateUI();
    });

    // ─── UPDATE UI & KANVAS PREVIEW ─────────────────────────────────────────────
    let updateUITimeout = null;

    function updateUI() {
        if (uploadedImage) {
            dropZone.classList.add('hidden');
            imagePreviewContainer.classList.remove('hidden');
            uploadedImageEl.src = uploadedImage;
        } else {
            dropZone.classList.remove('hidden');
            imagePreviewContainer.classList.add('hidden');
        }

        const stats = getLayoutStats();
        statsColsRows.innerHTML = `Susunan: ${stats.cols} &times; ${stats.rows} Baris`;
        statsTotal.textContent = stats.total;
        
        paperLabel.textContent = selectedPaper;

        // Update Paper Scale
        const p = paperTypes[selectedPaper];
        const pRatio = p.h / p.w;
        previewPaper.style.aspectRatio = `1 / ${pRatio}`;
        previewPaper.style.paddingTop = `${(margins.top / p.h) * 100}%`;
        previewPaper.style.paddingBottom = `${(margins.bottom / p.h) * 100}%`;
        previewPaper.style.paddingLeft = `${(margins.left / p.w) * 100}%`;
        previewPaper.style.paddingRight = `${(margins.right / p.w) * 100}%`;

        clearTimeout(updateUITimeout);
        updateUITimeout = setTimeout(() => {
            // Update Grid
            if (stats.total > 0) {
                previewGrid.classList.remove('hidden');
                previewError.classList.add('hidden');
                
                const wPct = (parseFloat(stickerWidth) / stats.usableW) * 100;
                const hPct = (parseFloat(stickerHeight) / stats.usableH) * 100;
                const gPctW = ( (gapMm/10) / stats.usableW ) * 100;
                const gPctH = ( (gapMm/10) / stats.usableH ) * 100;

                previewGrid.style.gridTemplateColumns = `repeat(${stats.cols}, ${wPct}%)`;
                previewGrid.style.gridTemplateRows = `repeat(${stats.rows}, ${hPct}%)`;
                previewGrid.style.columnGap = `${gPctW}%`;
                previewGrid.style.rowGap = `${gPctH}%`;

                previewGrid.innerHTML = '';
                
                const fragment = document.createDocumentFragment();
                const cellTemplate = document.createElement('div');
                cellTemplate.className = 'w-full h-full relative bg-transparent flex items-center justify-center';
                
                if (uploadedImage) {
                    const img = document.createElement('img');
                    img.src = uploadedImage;
                    img.className = 'w-full h-full object-contain';
                    cellTemplate.appendChild(img);
                } else {
                    const icon = document.createElement('i');
                    icon.className = 'fa-solid fa-layer-group text-gray-300';
                    cellTemplate.appendChild(icon);
                }

                // Crop Marks
                cellTemplate.innerHTML += `
                    <!-- Top Left -->
                    <div class="absolute bottom-full left-0 w-px h-1 bg-slate-200"></div>
                    <div class="absolute top-0 right-full w-1 h-px bg-slate-200"></div>
                    <!-- Top Right -->
                    <div class="absolute bottom-full right-0 w-px h-1 bg-slate-200"></div>
                    <div class="absolute top-0 left-full w-1 h-px bg-slate-200"></div>
                    <!-- Bottom Left -->
                    <div class="absolute top-full left-0 w-px h-1 bg-slate-200"></div>
                    <div class="absolute bottom-0 right-full w-1 h-px bg-slate-200"></div>
                    <!-- Bottom Right -->
                    <div class="absolute top-full right-0 w-px h-1 bg-slate-200"></div>
                    <div class="absolute bottom-0 left-full w-1 h-px bg-slate-200"></div>
                `;

                for (let i = 0; i < stats.total; i++) {
                    fragment.appendChild(cellTemplate.cloneNode(true));
                }
                
                previewGrid.appendChild(fragment);
            } else {
                previewGrid.classList.add('hidden');
                if (uploadedImage || stickerWidth > 0) {
                    previewError.classList.remove('hidden');
                } else {
                    previewError.classList.add('hidden');
                }
            }
        }, 50);
    }

    // ─── CETAK (PRINT ISOLATION) ───────────────────────────────────────────────
    const btnPdf = document.getElementById('btn-pdf');
    const btnJpg = document.getElementById('btn-jpg');

    function setupPrintArea() {
        const stats = getLayoutStats();
        if (stats.total === 0) return null;

        let style = document.getElementById('print-page-style');
        if (!style) {
            style = document.createElement('style');
            style.id = 'print-page-style';
            document.head.appendChild(style);
        }
        
        const commonPrintCss = `html, body { margin: 0 !important; padding: 0 !important; overflow: hidden !important; width: 100vw; height: 100vh; -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white !important; } #export-paper { margin: 0 !important; border: none !important; }`;

        if (selectedPaper === 'A3+') {
            style.innerHTML = `@media print { 
                @page { size: 329mm 483mm portrait; margin: 0; } 
                ${commonPrintCss}
            }`;
        } else if (selectedPaper === 'A3') {
            style.innerHTML = `@media print { 
                @page { size: A3 portrait; margin: 0; } 
                ${commonPrintCss}
            }`;
        } else if (selectedPaper === 'custom') {
            style.innerHTML = `@media print { 
                @page { size: ${paperTypes['custom'].w}cm ${paperTypes['custom'].h}cm portrait; margin: 0; } 
                ${commonPrintCss}
            }`;
        } else {
            style.innerHTML = `@media print { 
                @page { size: A4 portrait; margin: 0; } 
                ${commonPrintCss}
            }`;
        }

        const p = paperTypes[selectedPaper];
        
        let printHTML = `
            <div id="export-paper" style="width: ${p.w}cm; height: ${p.h}cm; padding-top: ${margins.top}cm; padding-bottom: ${margins.bottom}cm; padding-left: ${margins.left}cm; padding-right: ${margins.right}cm; box-sizing: border-box; background-color: white; margin: 0; position: relative; overflow: hidden; page-break-after: avoid; page-break-before: avoid;">
                <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
                    <div style="display: grid; grid-template-columns: repeat(${stats.cols}, ${stickerWidth}cm); grid-template-rows: repeat(${stats.rows}, ${stickerHeight}cm); column-gap: ${gapMm}mm; row-gap: ${gapMm}mm;">
        `;

        for (let i = 0; i < stats.total; i++) {
            printHTML += `
                <div style="position: relative; display: flex; align-items: center; justify-content: center; box-sizing: border-box; width: 100%; height: 100%;">
                    ${uploadedImage ? `<img src="${uploadedImage}" style="width: 100%; height: 100%; object-fit: contain;" />` : ''}
                    
                    <!-- Crop Marks Print (OUTWARD) -->
                    <div style="position: absolute; bottom: 100%; left: 0; width: 0.5px; height: 1.5mm; background-color: #cbd5e1;"></div>
                    <div style="position: absolute; top: 0; right: 100%; width: 1.5mm; height: 0.5px; background-color: #cbd5e1;"></div>
                    
                    <div style="position: absolute; bottom: 100%; right: 0; width: 0.5px; height: 1.5mm; background-color: #cbd5e1;"></div>
                    <div style="position: absolute; top: 0; left: 100%; width: 1.5mm; height: 0.5px; background-color: #cbd5e1;"></div>
                    
                    <div style="position: absolute; top: 100%; left: 0; width: 0.5px; height: 1.5mm; background-color: #cbd5e1;"></div>
                    <div style="position: absolute; bottom: 0; right: 100%; width: 1.5mm; height: 0.5px; background-color: #cbd5e1;"></div>
                    
                    <div style="position: absolute; top: 100%; right: 0; width: 0.5px; height: 1.5mm; background-color: #cbd5e1;"></div>
                    <div style="position: absolute; bottom: 0; left: 100%; width: 1.5mm; height: 0.5px; background-color: #cbd5e1;"></div>
                </div>
            `;
        }

        printHTML += `
                    </div>
                </div>
            </div>
        `;

        printArea.innerHTML = printHTML;
        document.body.appendChild(printArea);
        printArea.classList.remove('hidden');
        appDiv.style.display = 'none';
        
        return document.getElementById('export-paper');
    }
    
    function teardownPrintArea() {
        appDiv.style.display = '';
        printArea.classList.add('hidden');
        printArea.innerHTML = '';
    }

    function triggerPrint() {
        if (!setupPrintArea()) {
            alert("Tidak ada stiker yang muat untuk dicetak!");
            return;
        }
        
        setTimeout(() => {
            window.print();
            teardownPrintArea();
        }, 300);
    }
    
    async function handleExport(type) {
        const paperEl = setupPrintArea();
        if (!paperEl) {
            alert("Tidak ada stiker yang muat untuk dicetak!");
            return;
        }
        
        // Show loading state on buttons
        const originalBtnText = type === 'pdf' ? btnPdf.innerHTML : btnJpg.innerHTML;
        if (type === 'pdf') btnPdf.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Proses...';
        if (type === 'jpg') btnJpg.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Proses...';
        
        try {
            // Need a tiny delay to ensure DOM is fully rendered
            await new Promise(r => setTimeout(r, 100));
            
            const canvas = await html2canvas(paperEl, {
                scale: 3, // High quality 300dpi equivalent approx
                useCORS: true,
                backgroundColor: '#ffffff'
            });
            
            const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
            
            if (type === 'jpg') {
                const link = document.createElement('a');
                link.download = 'CetakPro_Layout_Stiker.jpg';
                link.href = dataUrl;
                link.click();
            } else if (type === 'pdf') {
                const { jsPDF } = window.jspdf;
                const p = paperTypes[selectedPaper];
                
                const doc = new jsPDF({
                    orientation: 'portrait',
                    unit: 'mm',
                    format: [p.w * 10, p.h * 10] // cm to mm
                });
                
                doc.addImage(dataUrl, 'JPEG', 0, 0, p.w * 10, p.h * 10);
                doc.save('CetakPro_Layout_Stiker.pdf');
            }
        } catch (error) {
            console.error("Export failed:", error);
            alert("Terjadi kesalahan saat mengekspor gambar.");
        } finally {
            teardownPrintArea();
            if (type === 'pdf') btnPdf.innerHTML = originalBtnText;
            if (type === 'jpg') btnJpg.innerHTML = originalBtnText;
        }
    }

    btnPrint.addEventListener('click', triggerPrint);
    if(btnPdf) btnPdf.addEventListener('click', () => handleExport('pdf'));
    if(btnJpg) btnJpg.addEventListener('click', () => handleExport('jpg'));

    // Initial render
    updateUI();
});
