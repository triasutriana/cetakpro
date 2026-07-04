document.addEventListener('DOMContentLoaded', () => {
    // ── Constants ─────────────────────────────────────────────────────────────────
    const POLAROID_STYLES = {
        'instax-mini': {
            label: 'Instax Mini', desc: '5.4 × 8.6 cm',
            totalW: 5.4, totalH: 8.6, photoW: 4.6, photoH: 6.2,
        },
        'potrait': {
            label: 'Potrait', desc: '8.9 × 12.7 cm',
            totalW: 8.9, totalH: 12.7, photoW: 7.5, photoH: 9.5,
        },
        'landscape': {
            label: 'Landscape', desc: '12.7 × 8.9 cm',
            totalW: 12.7, totalH: 8.9, photoW: 11.3, photoH: 6.2,
        },
        'square': {
            label: 'Square', desc: '9 × 9 cm',
            totalW: 9.0, totalH: 9.0, photoW: 7.6, photoH: 6.3,
        },
        'photo-card': {
            label: 'Photo Card', desc: '6 × 9 cm',
            totalW: 6.0, totalH: 9.0, photoW: 5.0, photoH: 6.5,
        },
        'photo-mini': {
            label: 'Photo Mini', desc: '5 × 7.5 cm',
            totalW: 5.0, totalH: 7.5, photoW: 4.2, photoH: 5.5,
        },
        'custom': {
            label: 'Custom', desc: 'Sesuai Keinginan',
            totalW: 6, totalH: 9, photoW: 5, photoH: 6.5,
        },
    };

    const PAPER_SIZES = {
        '3R':   { label: '3R (8.9 × 12.7 cm)',   w: 8.9,  h: 12.7 },
        '4R':   { label: '4R (10.2 × 15.2 cm)',  w: 10.2, h: 15.2 },
        'A6':   { label: 'A6 (10.5 × 14.8 cm)',  w: 10.5, h: 14.8 },
        'A5':   { label: 'A5 (14.8 × 21.0 cm)',  w: 14.8, h: 21.0 },
        a4:     { label: 'A4 (21 × 29.7 cm)',    w: 21.0, h: 29.7 },
        a3plus: { label: 'A3+ (32.9 × 48.3 cm)', w: 32.9, h: 48.3 },
        custom: { label: 'Custom', w: 21.0, h: 29.7 },
    };

    // ── State ─────────────────────────────────────────────────────────────────────
    let photoCounter = 0;
    let photos = []; // { id, file, url, caption, crop }
    
    let polaroidStyle = 'photo-card';
    let captionFont   = 'Caveat';
    let paperSize     = 'a4';
    let margin        = 1; // cm
    let isGenerating  = false;
    let currentPage   = 1;

    // Crop Modal State
    const MODAL_W = 260;
    let cropModal = {
        isOpen: false, photoId: null, url: '',
        imgW: 0, imgH: 0,
        zoom: 1, panNormX: 0, panNormY: 0,
        isDragging: false, _lastX: 0, _lastY: 0
    };

    // ── Computed Equivalents ──────────────────────────────────────────────────────
    function getPol() { return POLAROID_STYLES[polaroidStyle]; }
    function getPap() { return PAPER_SIZES[paperSize]; }
    
    function getBorders() {
        const p = getPol();
        const side   = (p.totalW - p.photoW) / 2;
        const top    = side;
        const bottom = p.totalH - p.photoH - top;
        return { side, top, bottom };
    }

    function getLayout() {
        const p = getPol();
        const pap = getPap();
        const avW  = pap.w - margin * 2;
        const avH  = pap.h - margin * 2;
        const cols = Math.max(1, Math.floor(avW / p.totalW));
        const rows = Math.max(1, Math.floor(avH / p.totalH));
        return { cols, rows, perSheet: cols * rows };
    }

    function getSheetsNeeded() {
        if (photos.length === 0) return 0;
        return Math.ceil(photos.length / getLayout().perSheet);
    }

    // ── DOM Elements ──────────────────────────────────────────────────────────────
    const dropZone = document.getElementById('drop-zone');
    const dropIconBg = document.getElementById('drop-icon-bg');
    const dropIcon = document.getElementById('drop-icon');
    const fileInput = document.getElementById('file-input');
    
    const photoListContainer = document.getElementById('photo-list-container');
    const photoCountLabel = document.getElementById('photo-count-label');
    const sheetCapacityLabel = document.getElementById('sheet-capacity-label');
    const photosWrapper = document.getElementById('photos-wrapper');
    
    const polaroidStyleSelect = document.getElementById('polaroid-style');
    const customPolaroidSettings = document.getElementById('custom-polaroid-settings');
    const customPolW = document.getElementById('custom-pol-w');
    const customPolH = document.getElementById('custom-pol-h');
    const customPhW = document.getElementById('custom-ph-w');
    const customPhH = document.getElementById('custom-ph-h');

    const captionFontSelect = document.getElementById('caption-font');
    const fontPreview = document.getElementById('font-preview');
    
    const paperSizeSelect = document.getElementById('paper-size');
    const customPaperSettings = document.getElementById('custom-paper-settings');
    const customPaperW = document.getElementById('custom-paper-w');
    const customPaperH = document.getElementById('custom-paper-h');
    const paperMarginInput = document.getElementById('paper-margin');
    
    const estPerSheet = document.getElementById('est-per-sheet');
    const estTotalPhotos = document.getElementById('est-total-photos');
    const estTotalSheets = document.getElementById('est-total-sheets');
    
    const canvasSubtitle = document.getElementById('canvas-subtitle');
    const canvasPaperLabel = document.getElementById('canvas-paper-label');
    const canvas = document.getElementById('preview-canvas');
    const ctx = canvas.getContext('2d');
    
    const paginationControls = document.getElementById('pagination-controls');
    const btnPrevPage = document.getElementById('btn-prev-page');
    const btnNextPage = document.getElementById('btn-next-page');
    const pageIndicator = document.getElementById('page-indicator');
    
    const btnPrint = document.getElementById('btn-print');
    const btnPrintIcon = document.getElementById('btn-print-icon');
    const btnPrintText = document.getElementById('btn-print-text');
    const btnPrintSubtext = document.getElementById('btn-print-subtext');

    const btnGeneratePdf = document.getElementById('btn-generate-pdf');
    const btnGeneratePdfIcon = document.getElementById('btn-generate-pdf-icon');
    const btnGeneratePdfText = document.getElementById('btn-generate-pdf-text');
    const btnGeneratePdfSubtext = document.getElementById('btn-generate-pdf-subtext');

    const btnGenerateJpg = document.getElementById('btn-generate-jpg');
    const btnGenerateJpgIcon = document.getElementById('btn-generate-jpg-icon');
    const btnGenerateJpgText = document.getElementById('btn-generate-jpg-text');
    const btnGenerateJpgSubtext = document.getElementById('btn-generate-jpg-subtext');

    // Modal Elements
    const modal = document.getElementById('crop-modal');
    const modalContent = document.getElementById('crop-modal-content');
    const cropArea = document.getElementById('crop-area');
    const cropImg = document.getElementById('crop-img');
    const cropZoom = document.getElementById('crop-zoom');
    const cropZoomLabel = document.getElementById('crop-zoom-label');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const btnCancelModal = document.getElementById('btn-cancel-modal');
    const btnApplyModal = document.getElementById('btn-apply-modal');

    // Info Modal Elements
    const btnInfo = document.getElementById('btn-info');
    const infoModal = document.getElementById('info-modal');
    const infoModalContent = document.getElementById('info-modal-content');
    const btnCloseInfo = document.getElementById('btn-close-info');
    const btnUnderstandInfo = document.getElementById('btn-understand-info');
    const infoModalBackdrop = document.getElementById('info-modal-backdrop');

    function openInfoModal() {
        infoModal.classList.remove('hidden');
        void infoModal.offsetWidth; // trigger reflow
        infoModal.classList.add('fade-in');
    }
    
    function closeInfoModal() {
        infoModal.classList.remove('fade-in');
        setTimeout(() => {
            infoModal.classList.add('hidden');
        }, 200);
    }

    if (btnInfo) btnInfo.addEventListener('click', openInfoModal);
    if (btnCloseInfo) btnCloseInfo.addEventListener('click', closeInfoModal);
    if (btnUnderstandInfo) btnUnderstandInfo.addEventListener('click', closeInfoModal);
    if (infoModalBackdrop) infoModalBackdrop.addEventListener('click', closeInfoModal);

    // ── Init Polaroid Styles UI ───────────────────────────────────────────────────
    polaroidStyleSelect.value = polaroidStyle;
    polaroidStyleSelect.addEventListener('change', (e) => {
        polaroidStyle = e.target.value;
        if (polaroidStyle === 'custom') {
            customPolaroidSettings.classList.remove('hidden');
        } else {
            customPolaroidSettings.classList.add('hidden');
        }
        updateUI();
        drawPreview();
    });

    // Initialize custom toggle visibility
    if (polaroidStyle === 'custom') {
        customPolaroidSettings.classList.remove('hidden');
    } else {
        customPolaroidSettings.classList.add('hidden');
    }

    [customPolW, customPolH, customPhW, customPhH].forEach(input => {
        input.addEventListener('input', () => {
            POLAROID_STYLES.custom.totalW = parseFloat(customPolW.value) || 6;
            POLAROID_STYLES.custom.totalH = parseFloat(customPolH.value) || 9;
            POLAROID_STYLES.custom.photoW = parseFloat(customPhW.value) || 5;
            POLAROID_STYLES.custom.photoH = parseFloat(customPhH.value) || 6.5;
            
            // Constrain photo size to not exceed paper size
            if (POLAROID_STYLES.custom.photoW > POLAROID_STYLES.custom.totalW) {
                POLAROID_STYLES.custom.photoW = POLAROID_STYLES.custom.totalW;
                customPhW.value = POLAROID_STYLES.custom.photoW;
            }
            if (POLAROID_STYLES.custom.photoH > POLAROID_STYLES.custom.totalH) {
                POLAROID_STYLES.custom.photoH = POLAROID_STYLES.custom.totalH;
                customPhH.value = POLAROID_STYLES.custom.photoH;
            }
            updateUI();
            drawPreview();
        });
    });

    // ── UI Updaters ───────────────────────────────────────────────────────────────
    function updateUI() {
        const lay = getLayout();
        const sheets = getSheetsNeeded();
        const pap = getPap();
        const pol = getPol();

        // Left Panel info
        photoCountLabel.textContent = `${photos.length} Foto Diunggah`;
        sheetCapacityLabel.textContent = `${lay.perSheet} muat/lembar`;
        
        if (photos.length > 0) {
            photoListContainer.classList.remove('hidden');
        } else {
            photoListContainer.classList.add('hidden');
        }

        estPerSheet.textContent = `${lay.perSheet} polaroid (${lay.cols}×${lay.rows})`;
        estTotalPhotos.textContent = `${photos.length} foto`;
        
        if (sheets > 0) {
            estTotalSheets.textContent = `${sheets} lembar`;
            estTotalSheets.className = 'font-bold text-emerald-600';
        } else {
            estTotalSheets.textContent = '—';
            estTotalSheets.className = 'font-bold text-slate-400';
        }

        if (currentPage > sheets && sheets > 0) currentPage = sheets;
        if (sheets === 0) currentPage = 1;

        if (sheets > 1) {
            paginationControls.classList.remove('hidden');
            pageIndicator.textContent = `${currentPage}/${sheets}`;
            btnPrevPage.disabled = currentPage === 1;
            btnNextPage.disabled = currentPage === sheets;
        } else {
            paginationControls.classList.add('hidden');
        }

        // Right Panel Info
        const startIdx = (currentPage - 1) * lay.perSheet;
        const endIdx = Math.min(startIdx + lay.perSheet, photos.length);
        const displayCount = endIdx - startIdx;
        canvasSubtitle.textContent = `Menampilkan ${displayCount} foto pada Halaman ${currentPage} (Total: ${photos.length})`;
        canvasPaperLabel.textContent = `${pap.label.split(' ')[0]} · ${pol.label}`;

        // Font preview
        fontPreview.style.fontFamily = `"${captionFont}", sans-serif`;
        if (photos.length > 0 && photos[0].caption) {
            fontPreview.textContent = photos[0].caption;
            fontPreview.classList.remove('text-slate-400', 'italic');
            fontPreview.classList.add('text-slate-700');
        } else {
            fontPreview.textContent = 'Contoh tulisan polaroid...';
            fontPreview.classList.add('text-slate-400', 'italic');
            fontPreview.classList.remove('text-slate-700');
        }

        // Generate Buttons
        const setBtnState = (btn, icon, textEl, subEl, disabled, loading, type) => {
            btn.disabled = disabled;
            if (disabled) {
                btn.className = 'w-full flex items-center justify-center gap-2 font-bold py-3 px-2 rounded-xl transition-all duration-200 shadow-sm bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed text-xs';
                if (loading) {
                    icon.className = 'fa-solid fa-circle-notch fa-spin text-base';
                    textEl.textContent = 'Memproses...';
                    subEl.textContent = 'Tunggu sebentar';
                } else {
                    icon.className = type === 'pdf' ? 'fa-solid fa-file-pdf text-base' : (type === 'jpg' ? 'fa-solid fa-image text-base' : 'fa-solid fa-print text-base');
                    textEl.textContent = type === 'pdf' ? 'PDF' : (type === 'jpg' ? 'JPG' : 'Print');
                    subEl.textContent = 'Upload foto';
                }
            } else {
                let colorClass = 'bg-slate-800 hover:bg-slate-900 text-white shadow-slate-500/30'; // Print
                if (type === 'pdf') colorClass = 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/30';
                if (type === 'jpg') colorClass = 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/30';
                
                btn.className = `w-full flex items-center justify-center gap-2 font-bold py-3 px-2 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md hover:scale-[1.01] active:scale-[0.99] text-xs ${colorClass}`;
                icon.className = type === 'pdf' ? 'fa-solid fa-file-pdf text-base' : (type === 'jpg' ? 'fa-solid fa-image text-base' : 'fa-solid fa-print text-base');
                textEl.textContent = type === 'pdf' ? 'PDF' : (type === 'jpg' ? 'JPG' : 'Print');
                subEl.textContent = `${sheets} lbr ${pap.label.split(' ')[0]}`;
            }
        };

        if (photos.length === 0 || isGenerating) {
            setBtnState(btnPrint, btnPrintIcon, btnPrintText, btnPrintSubtext, true, isGenerating, 'print');
            setBtnState(btnGeneratePdf, btnGeneratePdfIcon, btnGeneratePdfText, btnGeneratePdfSubtext, true, isGenerating, 'pdf');
            setBtnState(btnGenerateJpg, btnGenerateJpgIcon, btnGenerateJpgText, btnGenerateJpgSubtext, true, isGenerating, 'jpg');
        } else {
            setBtnState(btnPrint, btnPrintIcon, btnPrintText, btnPrintSubtext, false, false, 'print');
            setBtnState(btnGeneratePdf, btnGeneratePdfIcon, btnGeneratePdfText, btnGeneratePdfSubtext, false, false, 'pdf');
            setBtnState(btnGenerateJpg, btnGenerateJpgIcon, btnGenerateJpgText, btnGenerateJpgSubtext, false, false, 'jpg');
        }
    }

    function renderPhotoList() {
        photosWrapper.innerHTML = '';
        photos.forEach(photo => {
            const item = document.createElement('div');
            item.className = 'flex items-center gap-2 bg-white border border-slate-200 shadow-sm rounded-xl p-2.5 hover:border-slate-300 transition-colors';
            
            // Thumbnail
            const thumbDiv = document.createElement('div');
            thumbDiv.className = 'w-12 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100';
            const img = document.createElement('img');
            img.src = photo.url;
            img.className = 'w-full h-full object-cover';
            // Also rotate thumbnail just for visual cue
            if (photo.rotation) {
                img.style.transform = `rotate(${photo.rotation}deg)`;
            }
            thumbDiv.appendChild(img);
            
            // Input
            const input = document.createElement('input');
            input.type = 'text';
            input.maxLength = 40;
            input.placeholder = 'Caption (opsional)...';
            input.value = photo.caption;
            input.style.fontFamily = `"${captionFont}", sans-serif`;
            input.className = 'flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 min-w-0';
            input.addEventListener('input', (e) => {
                photo.caption = e.target.value;
                updateUI();
                drawPreview(); // Debounce? For now direct
            });

            // Rotate Btn
            const btnRot = document.createElement('button');
            btnRot.className = 'w-8 h-8 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-500 flex items-center justify-center transition-all flex-shrink-0 border border-orange-100';
            btnRot.innerHTML = '<i class="fa-solid fa-rotate-right text-sm"></i>';
            btnRot.title = 'Putar Foto';
            btnRot.addEventListener('click', () => {
                photo.rotation = ((photo.rotation || 0) + 90) % 360;
                // Swap pan if rotating? Actually simple rotation reset pan might be better, but we can just leave it
                renderPhotoList(); // re-render thumbnail
                drawPreview();
            });

            // Fit Mode Toggle Btn
            const btnFit = document.createElement('button');
            const isFit = photo.fitMode === 'fit';
            btnFit.className = `w-8 h-8 rounded-lg flex items-center justify-center transition-all flex-shrink-0 border ${isFit ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border-indigo-200' : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-200'}`;
            btnFit.innerHTML = `<i class="fa-solid fa-expand text-sm"></i>`;
            btnFit.title = isFit ? 'Sesuaikan (Tidak Terpotong)' : 'Penuhi (Bisa Terpotong)';
            btnFit.addEventListener('click', () => {
                photo.fitMode = isFit ? 'cover' : 'fit';
                renderPhotoList();
                drawPreview();
            });

            // Crop Btn
            const btnCrop = document.createElement('button');
            btnCrop.className = 'w-8 h-8 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-500 flex items-center justify-center transition-all flex-shrink-0 border border-blue-100';
            btnCrop.innerHTML = '<i class="fa-solid fa-crop-simple text-sm"></i>';
            btnCrop.title = 'Atur Posisi (Crop)';
            btnCrop.addEventListener('click', () => openCropModal(photo));

            // Delete Btn
            const btnDel = document.createElement('button');
            btnDel.className = 'w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center transition-all flex-shrink-0 border border-red-100';
            btnDel.innerHTML = '<i class="fa-solid fa-trash-can text-sm"></i>';
            btnDel.title = 'Hapus Foto';
            btnDel.addEventListener('click', () => {
                removePhoto(photo.id);
            });

            item.appendChild(thumbDiv);
            item.appendChild(input);
            item.appendChild(btnRot);
            item.appendChild(btnFit);
            item.appendChild(btnCrop);
            item.appendChild(btnDel);
            photosWrapper.appendChild(item);
        });
    }

    // ── File Handlers ─────────────────────────────────────────────────────────────
    function handleFiles(files) {
        let added = false;
        Array.from(files).forEach(file => {
            if (!file.type.startsWith('image/')) return;
            photos.push({ 
                id: ++photoCounter, 
                file, 
                url: URL.createObjectURL(file), 
                caption: '',
                rotation: 0,
                crop: { zoom: 1, panNormX: 0, panNormY: 0 },
                fitMode: 'cover'
            });
            added = true;
        });
        if (added) {
            renderPhotoList();
            updateUI();
            drawPreview();
        }
    }

    dropZone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
        e.target.value = '';
    });
    
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('border-blue-400', 'bg-blue-50', 'scale-[1.01]');
        dropIconBg.classList.replace('bg-slate-100', 'bg-blue-100');
        dropIcon.classList.replace('text-slate-400', 'text-blue-600');
        dropIcon.classList.add('scale-110');
    });
    const resetDrag = () => {
        dropZone.classList.remove('border-blue-400', 'bg-blue-50', 'scale-[1.01]');
        dropIconBg.classList.replace('bg-blue-100', 'bg-slate-100');
        dropIcon.classList.replace('text-blue-600', 'text-slate-400');
        dropIcon.classList.remove('scale-110');
    };
    dropZone.addEventListener('dragleave', resetDrag);
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        resetDrag();
        handleFiles(e.dataTransfer.files);
    });

    function removePhoto(id) {
        const idx = photos.findIndex(p => p.id === id);
        if (idx === -1) return;
        URL.revokeObjectURL(photos[idx].url);
        photos.splice(idx, 1);
        renderPhotoList();
        updateUI();
        drawPreview();
    }

    // ── Input Event Listeners ─────────────────────────────────────────────────────
    captionFontSelect.addEventListener('change', (e) => {
        captionFont = e.target.value;
        renderPhotoList(); // to update inputs font family
        updateUI();
        drawPreview();
    });
    paperSizeSelect.addEventListener('change', (e) => {
        paperSize = e.target.value;
        if (paperSize === 'custom') {
            customPaperSettings.classList.remove('hidden');
        } else {
            customPaperSettings.classList.add('hidden');
        }
        updateUI();
        drawPreview();
    });
    
    customPaperW.addEventListener('input', (e) => {
        PAPER_SIZES.custom.w = parseFloat(e.target.value) || 10;
        PAPER_SIZES.custom.label = `Custom (${PAPER_SIZES.custom.w} × ${PAPER_SIZES.custom.h} cm)`;
        updateUI();
        drawPreview();
    });
    
    customPaperH.addEventListener('input', (e) => {
        PAPER_SIZES.custom.h = parseFloat(e.target.value) || 15;
        PAPER_SIZES.custom.label = `Custom (${PAPER_SIZES.custom.w} × ${PAPER_SIZES.custom.h} cm)`;
        updateUI();
        drawPreview();
    });
    paperMarginInput.addEventListener('input', (e) => {
        margin = parseFloat(e.target.value) || 0;
        updateUI();
        drawPreview();
    });

    // Pagination Events
    btnPrevPage.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            updateUI();
            drawPreview();
        }
    });

    btnNextPage.addEventListener('click', () => {
        const sheets = getSheetsNeeded();
        if (currentPage < sheets) {
            currentPage++;
            updateUI();
            drawPreview();
        }
    });
    
    // Pagination Events Cache & Crop Math ───────────────────────────────────────────────────
    const imageCache = new Map();
    function loadImg(url) {
        if (imageCache.has(url)) return Promise.resolve(imageCache.get(url));
        return new Promise(resolve => {
            const img = new Image();
            img.onload  = () => { imageCache.set(url, img); resolve(img); };
            img.onerror = () => resolve(null);
            img.src = url;
        });
    }

    function getDrawParams(imgW, imgH, targetW, targetH, crop, fitMode = 'cover') {
        let baseScale;
        if (fitMode === 'fit') {
            baseScale = Math.min(targetW / imgW, targetH / imgH);
        } else {
            baseScale = Math.max(targetW / imgW, targetH / imgH);
        }
        const scale     = baseScale * (crop.zoom || 1);
        const dw        = imgW * scale;
        const dh        = imgH * scale;
        const overflowX = Math.max(0, dw - targetW);
        const overflowY = Math.max(0, dh - targetH);
        const dx = (targetW - dw) / 2 + (crop.panNormX || 0) * overflowX / 2;
        const dy = (targetH - dh) / 2 + (crop.panNormY || 0) * overflowY / 2;
        return { dx, dy, dw, dh };
    }

    // ── Crop Modal ────────────────────────────────────────────────────────────────
    function getModalH() {
        const p = getPol();
        return Math.round(MODAL_W * (p.photoH / p.photoW));
    }

    async function openCropModal(photo) {
        const img = await loadImg(photo.url);
        cropModal.photoId = photo.id;
        cropModal.url = photo.url;
        cropModal.imgW = img ? img.naturalWidth : 0;
        cropModal.imgH = img ? img.naturalHeight : 0;
        cropModal.zoom = photo.crop.zoom || 1;
        cropModal.panNormX = photo.crop.panNormX || 0;
        cropModal.panNormY = photo.crop.panNormY || 0;
        cropModal.isDragging = false;
        
        cropZoom.value = cropModal.zoom;
        cropZoomLabel.textContent = Math.round(cropModal.zoom * 100) + '%';
        
        cropArea.style.width = MODAL_W + 'px';
        cropArea.style.height = getModalH() + 'px';
        cropImg.src = cropModal.url;
        
        updateModalImgStyle();
        
        modal.classList.remove('hidden');
        // trigger reflow
        void modal.offsetWidth;
        modal.classList.add('fade-in');
        cropModal.isOpen = true;
    }

    function closeCropModal() {
        modal.classList.remove('fade-in');
        setTimeout(() => {
            modal.classList.add('hidden');
            cropModal.isOpen = false;
        }, 200);
    }

    function applyCrop() {
        const photo = photos.find(p => p.id === cropModal.photoId);
        if (photo) {
            photo.crop = {
                zoom: cropModal.zoom,
                panNormX: cropModal.panNormX,
                panNormY: cropModal.panNormY,
            };
            drawPreview();
        }
        closeCropModal();
    }

    function updateModalImgStyle() {
        if (!cropModal.imgW) return;
        const modalH = getModalH();
        const photo = photos.find(p => p.id === cropModal.photoId);
        const rot = photo ? (photo.rotation || 0) : 0;
        
        let isRotated = rot === 90 || rot === 270;
        let effW = isRotated ? cropModal.imgH : cropModal.imgW;
        let effH = isRotated ? cropModal.imgW : cropModal.imgH;

        const { dx, dy, dw, dh } = getDrawParams(
            effW, effH,
            MODAL_W, modalH,
            cropModal,
            photo ? photo.fitMode : 'cover'
        );
        
        let drawW = isRotated ? dh : dw;
        let drawH = isRotated ? dw : dh;

        cropImg.style.width = drawW + 'px';
        cropImg.style.height = drawH + 'px';
        cropImg.style.transform = `translate(${dx + dw/2}px, ${dy + dh/2}px) rotate(${rot}deg) translate(-50%, -50%)`;
        cropImg.style.willChange = 'transform';
    }

    // Modal Events
    btnCancelModal.addEventListener('click', closeCropModal);
    btnApplyModal.addEventListener('click', applyCrop);
    btnCloseModal.addEventListener('click', closeCropModal);
    document.getElementById('crop-modal-backdrop').addEventListener('click', closeCropModal);

    cropZoom.addEventListener('input', (e) => {
        cropModal.zoom = parseFloat(e.target.value);
        cropZoomLabel.textContent = Math.round(cropModal.zoom * 100) + '%';
        updateModalImgStyle();
    });

    function onCropDragStart(e) {
        cropModal.isDragging = true;
        cropModal._lastX = e.touches ? e.touches[0].clientX : e.clientX;
        cropModal._lastY = e.touches ? e.touches[0].clientY : e.clientY;
        cropArea.style.cursor = 'grabbing';
    }
    function onCropDrag(e) {
        if (!cropModal.isDragging) return;
        const cx = e.touches ? e.touches[0].clientX : e.clientX;
        const cy = e.touches ? e.touches[0].clientY : e.clientY;
        
        const photo = photos.find(p => p.id === cropModal.photoId);
        const rot = photo ? (photo.rotation || 0) : 0;
        let isRotated = rot === 90 || rot === 270;
        let effW = isRotated ? cropModal.imgH : cropModal.imgW;
        let effH = isRotated ? cropModal.imgW : cropModal.imgH;
        
        const modalH = getModalH();
        const base = Math.max(MODAL_W / effW, modalH / effH);
        const dw   = effW * base * cropModal.zoom;
        const dh   = effH * base * cropModal.zoom;
        const overflowX = Math.max(1, dw - MODAL_W);
        const overflowY = Math.max(1, dh - modalH);

        cropModal.panNormX += (cx - cropModal._lastX) / overflowX * 2;
        cropModal.panNormY += (cy - cropModal._lastY) / overflowY * 2;
        cropModal._lastX = cx;
        cropModal._lastY = cy;

        cropModal.panNormX = Math.max(-1, Math.min(1, cropModal.panNormX));
        cropModal.panNormY = Math.max(-1, Math.min(1, cropModal.panNormY));
        
        updateModalImgStyle();
    }
    function onCropDragEnd() { 
        cropModal.isDragging = false; 
        cropArea.style.cursor = 'grab';
    }

    cropArea.addEventListener('mousedown', onCropDragStart);
    cropArea.addEventListener('touchstart', onCropDragStart, {passive: false});
    document.addEventListener('mousemove', onCropDrag);
    document.addEventListener('touchmove', onCropDrag, {passive: false});
    document.addEventListener('mouseup', onCropDragEnd);
    document.addEventListener('touchend', onCropDragEnd);

    // ── Canvas Render ─────────────────────────────────────────────────────────────
    async function drawPreview() {
        const DPR    = window.devicePixelRatio || 1;
        const paper  = getPap();
        const p      = getPol();
        const lay    = getLayout();
        const b      = getBorders();
        const m      = margin;

        const renderW = 800;
        const sc      = renderW / paper.w; // pixel per cm
        const renderH = Math.round(paper.h * sc);

        canvas.width  = renderW * DPR;
        canvas.height = renderH * DPR;
        ctx.scale(DPR, DPR);

        // BG
        ctx.fillStyle = '#F9FAFB';
        ctx.fillRect(0, 0, renderW, renderH);
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth   = 2;
        ctx.strokeRect(1, 1, renderW - 2, renderH - 2);

        const polW   = p.totalW  * sc;
        const polH   = p.totalH  * sc;
        const phW    = p.photoW  * sc;
        const phH    = p.photoH  * sc;
        const bSide  = b.side    * sc;
        const bTop   = b.top     * sc;
        const bBot   = b.bottom  * sc;

        const startIdx = (currentPage - 1) * lay.perSheet;
        window.renderedPhotos = [];
        const slice    = photos.slice(startIdx, startIdx + lay.perSheet);
        const imgElems = await Promise.all(slice.map(ph => loadImg(ph.url)));

        const gridW = lay.cols * polW;
        const gridH = lay.rows * polH;
        const offsetX = (renderW - gridW) / 2;
        const offsetY = (renderH - gridH) / 2;

        let idx = 0;
        for (let r = 0; r < lay.rows; r++) {
            for (let c = 0; c < lay.cols; c++) {
                const x = offsetX + c * polW;
                const y = offsetY + r * polH;

                ctx.save();
                ctx.shadowColor   = 'rgba(0,0,0,0.18)';
                ctx.shadowBlur    = 5;
                ctx.shadowOffsetX = 1;
                ctx.shadowOffsetY = 2;
                ctx.fillStyle     = '#FFFFFF';
                ctx.fillRect(x, y, polW, polH);
                ctx.restore();

                const cLen = 20;
                ctx.strokeStyle = '#94a3b8';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(x, y + cLen); ctx.lineTo(x, y); ctx.lineTo(x + cLen, y);
                ctx.moveTo(x + polW - cLen, y); ctx.lineTo(x + polW, y); ctx.lineTo(x + polW, y + cLen);
                ctx.moveTo(x, y + polH - cLen); ctx.lineTo(x, y + polH); ctx.lineTo(x + cLen, y + polH);
                ctx.moveTo(x + polW - cLen, y + polH); ctx.lineTo(x + polW, y + polH); ctx.lineTo(x + polW, y + polH - cLen);
                ctx.stroke();

                const photoIdx = startIdx + idx;
                const photo = photoIdx < photos.length ? photos[photoIdx] : null;
                const img   = idx < imgElems.length ? imgElems[idx] : null;

                if (img) {
                    let rot = photo.rotation || 0;
                    let isRotated = rot === 90 || rot === 270;
                    let effW = isRotated ? img.naturalHeight : img.naturalWidth;
                    let effH = isRotated ? img.naturalWidth : img.naturalHeight;

                    window.renderedPhotos.push({
                        photo: photo,
                        x: x + bSide,
                        y: y + bTop,
                        w: phW,
                        h: phH,
                        effW: effW,
                        effH: effH
                    });

                    ctx.save();
                    ctx.beginPath();
                    ctx.rect(x + bSide, y + bTop, phW, phH);
                    ctx.clip();

                    const { dx, dy, dw, dh } = getDrawParams(effW, effH, phW, phH, photo.crop, photo.fitMode);
                    
                    ctx.translate(x + bSide + dx + dw/2, y + bTop + dy + dh/2);
                    ctx.rotate(rot * Math.PI / 180);
                    
                    let drawW = isRotated ? dh : dw;
                    let drawH = isRotated ? dw : dh;
                    
                    ctx.drawImage(img, -drawW/2, -drawH/2, drawW, drawH);
                    ctx.restore();
                } else {
                    ctx.fillStyle = '#E5E7EB';
                    ctx.fillRect(x + bSide, y + bTop, phW, phH);
                    ctx.fillStyle = '#9CA3AF';
                    ctx.font      = `${Math.round(phW * 0.22)}px sans-serif`;
                    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                    ctx.fillText('+', x + bSide + phW / 2, y + bTop + phH / 2);
                }

                if (photo?.caption?.trim()) {
                    ctx.fillStyle    = '#374151';
                    ctx.font         = `italic ${Math.round(bBot * 0.32)}px "${captionFont}", sans-serif`;
                    ctx.textAlign    = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(photo.caption, x + polW / 2, y + bTop + phH + bBot * 0.48, polW - bSide * 2);
                }

                idx++;
            }
        }
    }

    // ── Generate PDF / Print ────────────────────────────────────────────────────────
    async function generateLayout(isPrint = false) {
        if (photos.length === 0 || isGenerating) return;
        isGenerating = true;
        updateUI();

        // Allow UI to render loading state
        await new Promise(r => setTimeout(r, 50));

        try {
            const { jsPDF } = window.jspdf;
            const p_   = getPol();
            const pap_ = getPap();
            const b    = getBorders();
            const lay  = getLayout();

            const toMM = v => v * 10;
            const polW   = toMM(p_.totalW);
            const polH   = toMM(p_.totalH);
            const phW    = toMM(p_.photoW);
            const phH    = toMM(p_.photoH);
            const bSide  = toMM(b.side);
            const bTop   = toMM(b.top);
            const bBot   = toMM(b.bottom);

            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: [toMM(pap_.w), toMM(pap_.h)],
            });

            async function getCroppedData(photo) {
                const img = await loadImg(photo.url);
                if (!img) return null;
                const tmp = document.createElement('canvas');
                tmp.width  = 800;
                tmp.height = Math.round(800 * (phH / phW));
                const tc   = tmp.getContext('2d');
                
                let rot = photo.rotation || 0;
                let isRotated = rot === 90 || rot === 270;
                let effW = isRotated ? img.naturalHeight : img.naturalWidth;
                let effH = isRotated ? img.naturalWidth : img.naturalHeight;
                const { dx, dy, dw, dh } = getDrawParams(effW, effH, tmp.width, tmp.height, photo.crop, photo.fitMode);
                
                tc.save();
                tc.translate(dx + dw/2, dy + dh/2);
                tc.rotate(rot * Math.PI / 180);
                
                let drawW = isRotated ? dh : dw;
                let drawH = isRotated ? dw : dh;
                
                tc.drawImage(img, -drawW/2, -drawH/2, drawW, drawH);
                tc.restore();
                
                return tmp.toDataURL('image/jpeg', 0.92);
            }

            let photoIdx = 0;
            let firstPage = true;

            while (photoIdx < photos.length) {
                if (!firstPage) pdf.addPage();
                firstPage = false;

                for (let r = 0; r < lay.rows && photoIdx < photos.length; r++) {
                    for (let c = 0; c < lay.cols && photoIdx < photos.length; c++) {
                        const gridW = lay.cols * polW;
                        const gridH = lay.rows * polH;
                        const offsetX = (toMM(pap_.w) - gridW) / 2;
                        const offsetY = (toMM(pap_.h) - gridH) / 2;
                        
                        const x = offsetX + c * polW;
                        const y = offsetY + r * polH;

                        pdf.setFillColor(255, 255, 255);
                        pdf.rect(x, y, polW, polH, 'F');
                        
                        const cLen = 4;
                        pdf.setDrawColor(150, 150, 150);
                        pdf.setLineWidth(0.15);
                        pdf.line(x, y + cLen, x, y);
                        pdf.line(x, y, x + cLen, y);
                        pdf.line(x + polW - cLen, y, x + polW, y);
                        pdf.line(x + polW, y, x + polW, y + cLen);
                        pdf.line(x, y + polH - cLen, x, y + polH);
                        pdf.line(x, y + polH, x + cLen, y + polH);
                        pdf.line(x + polW - cLen, y + polH, x + polW, y + polH);
                        pdf.line(x + polW, y + polH, x + polW, y + polH - cLen);

                        const photo   = photos[photoIdx];
                        const imgData = await getCroppedData(photo);
                        if (imgData) {
                            pdf.addImage(imgData, 'JPEG', x + bSide, y + bTop, phW, phH, '', 'FAST');
                        }

                        if (photo.caption?.trim()) {
                            const fs = Math.max(6, Math.round(bBot * 0.38));
                            pdf.setFontSize(fs);
                            pdf.setTextColor(60, 60, 60);
                            pdf.text(
                                photo.caption,
                                x + polW / 2,
                                y + bTop + phH + bBot * 0.55,
                                { align: 'center', maxWidth: polW - bSide * 2 }
                            );
                        }

                        photoIdx++;
                    }
                }
            }

            pdf.setFontSize(5.5);
            pdf.setTextColor(160);
            pdf.text(
                `CetakPro – Polaroid Layout | ${photos.length} foto | ${pap_.label} | ${p_.label}`,
                toMM(pap_.w) / 2, toMM(pap_.h) - 3,
                { align: 'center' }
            );

            if (isPrint === true) {
                pdf.autoPrint();
                const blobUrl = pdf.output('bloburl');
                const printWindow = window.open(blobUrl, '_blank');
                if (!printWindow) {
                    alert('Pop-up terblokir oleh browser. Silakan izinkan pop-up untuk mencetak langsung, atau gunakan tombol Export PDF.');
                }
            } else {
                pdf.save(`polaroid-${photos.length}pcs.pdf`);
            }
        } catch (err) {
            console.error(err);
            alert("Gagal memproses dokumen.");
        } finally {
            isGenerating = false;
            updateUI();
        }
    }

    btnGeneratePdf.addEventListener('click', () => generateLayout(false));
    btnPrint.addEventListener('click', () => generateLayout(true));

    async function generateJPG() {
        if (photos.length === 0 || isGenerating) return;
        isGenerating = true;
        updateUI();
        await new Promise(r => setTimeout(r, 50));

        try {
            const p_   = getPol();
            const pap_ = getPap();
            const b    = getBorders();
            const lay  = getLayout();

            const renderW = 2480; // A4 300DPI approx width as baseline
            const sc = renderW / pap_.w;
            const renderH = Math.round(pap_.h * sc);

            const polW   = p_.totalW * sc;
            const polH   = p_.totalH * sc;
            const phW    = p_.photoW * sc;
            const phH    = p_.photoH * sc;
            const bSide  = b.side * sc;
            const bTop   = b.top * sc;
            const bBot   = b.bottom * sc;

            async function getCroppedImage(photo) {
                const img = await loadImg(photo.url);
                if (!img) return null;
                const tmp = document.createElement('canvas');
                tmp.width  = 1200;
                tmp.height = Math.round(1200 * (phH / phW));
                const tc   = tmp.getContext('2d');
                
                let rot = photo.rotation || 0;
                let isRotated = rot === 90 || rot === 270;
                let effW = isRotated ? img.naturalHeight : img.naturalWidth;
                let effH = isRotated ? img.naturalWidth : img.naturalHeight;

                const { dx, dy, dw, dh } = getDrawParams(effW, effH, tmp.width, tmp.height, photo.crop);
                
                tc.save();
                tc.translate(dx + dw/2, dy + dh/2);
                tc.rotate(rot * Math.PI / 180);
                
                let drawW = isRotated ? dh : dw;
                let drawH = isRotated ? dw : dh;
                
                tc.drawImage(img, -drawW/2, -drawH/2, drawW, drawH);
                tc.restore();
                
                return tmp;
            }

            let photoIdx = 0;
            let pageNum = 1;
            const totalSheets = Math.ceil(photos.length / lay.perSheet);
            let zip = null;
            if (totalSheets > 1 && window.JSZip) {
                zip = new JSZip();
            }

            while (photoIdx < photos.length) {
                const tmpCanvas = document.createElement('canvas');
                tmpCanvas.width = renderW;
                tmpCanvas.height = renderH;
                const ctx = tmpCanvas.getContext('2d');

                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, renderW, renderH);

                const gridW = lay.cols * polW;
                const gridH = lay.rows * polH;
                const offsetX = (renderW - gridW) / 2;
                const offsetY = (renderH - gridH) / 2;

                for (let r = 0; r < lay.rows && photoIdx < photos.length; r++) {
                    for (let c = 0; c < lay.cols && photoIdx < photos.length; c++) {
                        const x = offsetX + c * polW;
                        const y = offsetY + r * polH;

                        ctx.fillStyle = '#FFFFFF';
                        ctx.fillRect(x, y, polW, polH);

                        const cLen = 20;
                        ctx.strokeStyle = '#9ca3af';
                        ctx.lineWidth = 1.5;
                        ctx.beginPath();
                        ctx.moveTo(x, y + cLen); ctx.lineTo(x, y); ctx.lineTo(x + cLen, y);
                        ctx.moveTo(x + polW - cLen, y); ctx.lineTo(x + polW, y); ctx.lineTo(x + polW, y + cLen);
                        ctx.moveTo(x, y + polH - cLen); ctx.lineTo(x, y + polH); ctx.lineTo(x + cLen, y + polH);
                        ctx.moveTo(x + polW - cLen, y + polH); ctx.lineTo(x + polW, y + polH); ctx.lineTo(x + polW, y + polH - cLen);
                        ctx.stroke();

                        const photo = photos[photoIdx];
                        const croppedCanvas = await getCroppedImage(photo);
                        if (croppedCanvas) {
                            ctx.drawImage(croppedCanvas, x + bSide, y + bTop, phW, phH);
                        }

                        if (photo.caption?.trim()) {
                            ctx.fillStyle = '#374151';
                            ctx.font = `italic ${Math.round(bBot * 0.38)}px "${captionFont}", sans-serif`;
                            ctx.textAlign = 'center';
                            ctx.textBaseline = 'middle';
                            ctx.fillText(photo.caption, x + polW / 2, y + bTop + phH + bBot * 0.55, polW - bSide * 2);
                        }
                        photoIdx++;
                    }
                }

                ctx.fillStyle = '#9ca3af';
                ctx.font = '24px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(`CetakPro – Polaroid Layout | Halaman ${pageNum}`, renderW / 2, renderH - 40);

                const dataUrl = tmpCanvas.toDataURL('image/jpeg', 0.95);
                
                if (zip) {
                    const base64Data = dataUrl.replace(/^data:image\/jpeg;base64,/, "");
                    zip.file(`polaroid-page-${pageNum}.jpg`, base64Data, {base64: true});
                } else {
                    const a = document.createElement('a');
                    a.href = dataUrl;
                    a.download = `polaroid-page-${pageNum}.jpg`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    await new Promise(r => setTimeout(r, 300));
                }
                
                pageNum++;
            }

            if (zip) {
                const content = await zip.generateAsync({type:"blob"});
                const a = document.createElement('a');
                a.href = URL.createObjectURL(content);
                a.download = `polaroid-${photos.length}pcs.zip`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            }
        } catch (err) {
            console.error(err);
            alert("Gagal men-generate JPG.");
        } finally {
            isGenerating = false;
            updateUI();
        }
    }

    btnGenerateJpg.addEventListener('click', generateJPG);

    // ── In-Frame Canvas Editing (Pan) ─────────────────────────────────────────────
    let inframeDrag = { active: false, photo: null, startX: 0, startY: 0, phW: 0, phH: 0, effW: 0, effH: 0 };

    function getCanvasCoords(e) {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const scaleX = 800 / rect.width;
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleX
        };
    }

    function onCanvasDown(e) {
        if (!window.renderedPhotos) return;
        const pos = getCanvasCoords(e);
        for (let i = window.renderedPhotos.length - 1; i >= 0; i--) {
            const rp = window.renderedPhotos[i];
            if (pos.x >= rp.x && pos.x <= rp.x + rp.w && pos.y >= rp.y && pos.y <= rp.y + rp.h) {
                inframeDrag.active = true;
                inframeDrag.photo = rp.photo;
                inframeDrag.startX = pos.x;
                inframeDrag.startY = pos.y;
                inframeDrag.phW = rp.w;
                inframeDrag.phH = rp.h;
                inframeDrag.effW = rp.effW;
                inframeDrag.effH = rp.effH;
                
                canvas.style.cursor = 'grabbing';
                if (e.cancelable) e.preventDefault();
                break;
            }
        }
    }

    function onCanvasMove(e) {
        if (!inframeDrag.active) {
            if (!window.renderedPhotos) return;
            const pos = getCanvasCoords(e);
            let hover = false;
            for (let rp of window.renderedPhotos) {
                if (pos.x >= rp.x && pos.x <= rp.x + rp.w && pos.y >= rp.y && pos.y <= rp.y + rp.h) {
                    hover = true; break;
                }
            }
            canvas.style.cursor = hover ? 'grab' : 'default';
            return;
        }

        if (e.cancelable) e.preventDefault();

        const pos = getCanvasCoords(e);
        const dx = pos.x - inframeDrag.startX;
        const dy = pos.y - inframeDrag.startY;

        const photo = inframeDrag.photo;
        
        const base = Math.max(inframeDrag.phW / inframeDrag.effW, inframeDrag.phH / inframeDrag.effH);
        const dw = inframeDrag.effW * base * (photo.crop.zoom || 1);
        const dh = inframeDrag.effH * base * (photo.crop.zoom || 1);
        const overflowX = Math.max(1, dw - inframeDrag.phW);
        const overflowY = Math.max(1, dh - inframeDrag.phH);

        photo.crop.panNormX += (dx / overflowX) * 2;
        photo.crop.panNormY += (dy / overflowY) * 2;

        photo.crop.panNormX = Math.max(-1, Math.min(1, photo.crop.panNormX));
        photo.crop.panNormY = Math.max(-1, Math.min(1, photo.crop.panNormY));

        inframeDrag.startX = pos.x;
        inframeDrag.startY = pos.y;

        if (!window.isDrawingPreview) {
            window.isDrawingPreview = true;
            requestAnimationFrame(() => {
                drawPreview().then(() => {
                    window.isDrawingPreview = false;
                });
            });
        }
    }

    function onCanvasUp() {
        if (inframeDrag.active) {
            inframeDrag.active = false;
            canvas.style.cursor = 'grab';
        }
    }

    canvas.addEventListener('mousedown', onCanvasDown);
    canvas.addEventListener('touchstart', onCanvasDown, {passive: false});
    document.addEventListener('mousemove', onCanvasMove, {passive: false});
    document.addEventListener('touchmove', onCanvasMove, {passive: false});
    document.addEventListener('mouseup', onCanvasUp);
    document.addEventListener('touchend', onCanvasUp);

    canvas.addEventListener('wheel', (e) => {
        if (!window.renderedPhotos) return;
        const pos = getCanvasCoords(e);
        let targetPhoto = null;
        for (let rp of window.renderedPhotos) {
            if (pos.x >= rp.x && pos.x <= rp.x + rp.w && pos.y >= rp.y && pos.y <= rp.y + rp.h) {
                targetPhoto = rp.photo;
                break;
            }
        }
        if (targetPhoto) {
            if (e.cancelable) e.preventDefault();
            const delta = e.deltaY > 0 ? -0.1 : 0.1;
            targetPhoto.crop.zoom = Math.max(1, Math.min(3, (targetPhoto.crop.zoom || 1) + delta));
            
            if (!window.isDrawingPreview) {
                window.isDrawingPreview = true;
                requestAnimationFrame(() => {
                    drawPreview().then(() => {
                        window.isDrawingPreview = false;
                    });
                });
            }
        }
    }, {passive: false});

    // Initial render
    updateUI();
    drawPreview();
});
