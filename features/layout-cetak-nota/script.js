document.addEventListener('DOMContentLoaded', () => {
    // ─── KONSTANTA & STATE ────────────────────────────────────────────────────────
    const PAPER_W = 210; // mm (21 cm)
    const PAPER_H = 320; // mm (32 cm)
    const MARGIN = 0;    // Margin pinggir bisa diatur jika perlu, default 0 agar pas

    const LAYOUT_SPECS = {
        '1':    { cols: 1, rows: 1, w: 210, h: 320 },
        '1/2H': { cols: 1, rows: 2, w: 210, h: 160 }, 
        '1/2V': { cols: 2, rows: 1, w: 105, h: 320 }, 
        '1/3H': { cols: 1, rows: 3, w: 210, h: 106.67 }, 
        '1/3V': { cols: 2, rows: 1, w: 105, h: 210 },
        '1/4A': { cols: 2, rows: 2, w: 105, h: 160 }, 
        '1/4B': { cols: 1, rows: 4, w: 210, h: 80 },  
        '1/6':  { cols: 2, rows: 3, w: 105, h: 106.67 }, 
        '1/8':  { cols: 2, rows: 4, w: 105, h: 80 },  
        '1/10': { cols: 2, rows: 5, w: 105, h: 64 }   
    };

    let currentLayout = '1/2H';
    let showCropMarks = true;
    
    // Image State
    let uploadedImageObj = null;
    let imageTransform = { scale: 1, x: 0, y: 0 };
    
    // Canvas & Drag State
    let isDragging = false;
    let lastMouseX = 0;
    let lastMouseY = 0;
    let isProcessing = false;

    // ─── DOM ELEMENTS ─────────────────────────────────────────────────────────────
    const canvas = document.getElementById('preview-canvas');
    const ctx = canvas.getContext('2d');
    
    const fileInput = document.getElementById('file-input');
    const uploadArea = document.getElementById('upload-area');
    const previewArea = document.getElementById('preview-area');
    const thumbnailImg = document.getElementById('thumbnail-img');
    const btnChangeImage = document.getElementById('btn-change-image');
    
    const selectLayout = document.getElementById('select-layout');
    const scaleInput = document.getElementById('scale-input');
    const showCropMarksCheckbox = document.getElementById('show-crop-marks');
    
    const btnPrint = document.getElementById('btn-print');
    const btnDownloadJpg = document.getElementById('btn-download-jpg');
    const btnDownloadPdf = document.getElementById('btn-download-pdf');

    // ─── INIT CANVAS SIZE ─────────────────────────────────────────────────────────
    // Skala resolusi canvas: 3 (sekitar 300dpi untuk layar, cukup tajam)
    let SCALE = 3; 
    canvas.width = PAPER_W * SCALE;
    canvas.height = PAPER_H * SCALE;

    // ─── INIT ────────────────────────────────────────────────────────────────
    
    // Cek apakah ada desain terusan dari Generator Desain Nota
    const savedImage = localStorage.getItem('tempNotaImage');
    if (savedImage) {
        const savedLayout = localStorage.getItem('tempNotaLayout');
        if (savedLayout && LAYOUT_SPECS[savedLayout]) {
            currentLayout = savedLayout;
            selectLayout.value = savedLayout;
        }
        
        const img = new Image();
        img.onload = () => {
            uploadedImageObj = img;
            resetTransform();
            updateUI();
            
            // Hapus cache agar tidak nyangkut saat buka halaman normal
            localStorage.removeItem('tempNotaImage');
            localStorage.removeItem('tempNotaLayout');
        };
        img.src = savedImage;
    } else {
        updateUI();
    }

    // ─── RENDER LOGIC ─────────────────────────────────────────────────────────────
    function renderCanvas(targetCtx = ctx, isExport = false) {
        const cWidth = PAPER_W * SCALE;
        const cHeight = PAPER_H * SCALE;
        
        // Background Putih
        targetCtx.fillStyle = '#ffffff';
        targetCtx.fillRect(0, 0, cWidth, cHeight);

        const spec = LAYOUT_SPECS[currentLayout];
        const cellWPx = spec.w * SCALE;
        const cellHPx = spec.h * SCALE;

        // Draw Images
        if (uploadedImageObj) {
            for (let row = 0; row < spec.rows; row++) {
                for (let col = 0; col < spec.cols; col++) {
                    const x = col * cellWPx;
                    const y = row * cellHPx;
                    
                    targetCtx.save();
                    targetCtx.beginPath();
                    targetCtx.rect(x, y, cellWPx, cellHPx);
                    targetCtx.clip();
                    
                    // Kalkulasi ukuran dasar cover/contain
                    const imgAspect = uploadedImageObj.width / uploadedImageObj.height;
                    const cellAspect = cellWPx / cellHPx;
                    
                    let baseW = cellWPx;
                    let baseH = cellHPx;
                    
                    if (imgAspect > cellAspect) {
                        baseW = cellHPx * imgAspect;
                    } else {
                        baseH = cellWPx / imgAspect;
                    }
                    
                    // Aplikasikan transform & skala user
                    const finalW = baseW * imageTransform.scale;
                    const finalH = baseH * imageTransform.scale;
                    
                    const drawX = x + (cellWPx - finalW) / 2 + (imageTransform.x * SCALE);
                    const drawY = y + (cellHPx - finalH) / 2 + (imageTransform.y * SCALE);
                    
                    targetCtx.drawImage(uploadedImageObj, drawX, drawY, finalW, finalH);
                    targetCtx.restore();
                }
            }
        } else {
            // Draw Placeholder
            targetCtx.fillStyle = '#f8fafc';
            targetCtx.fillRect(0, 0, cWidth, cHeight);
            targetCtx.fillStyle = '#cbd5e1';
            targetCtx.font = `${10 * SCALE}px Inter`;
            targetCtx.textAlign = 'center';
            targetCtx.textBaseline = 'middle';
            targetCtx.fillText('Silakan unggah desain nota terlebih dahulu', cWidth/2, cHeight/2);
        }

        // Draw Lines / Crop Marks
        if (showCropMarks && uploadedImageObj) {
            targetCtx.save();
            targetCtx.beginPath();
            targetCtx.setLineDash([10 * (SCALE/3), 10 * (SCALE/3)]); // Putus-putus
            targetCtx.strokeStyle = isExport ? '#94a3b8' : '#3b82f6'; // Biru di preview, abu-abu saat export
            targetCtx.lineWidth = Math.max(1, 1 * (SCALE/3));
            
            // Garis vertikal
            for (let col = 1; col < spec.cols; col++) {
                const x = col * cellWPx;
                targetCtx.moveTo(x, 0);
                targetCtx.lineTo(x, cHeight);
            }
            
            // Garis horizontal
            for (let row = 1; row < spec.rows; row++) {
                const y = row * cellHPx;
                targetCtx.moveTo(0, y);
                targetCtx.lineTo(cWidth, y);
            }
            targetCtx.stroke();
            
            // Garis bingkai luar
            targetCtx.beginPath();
            targetCtx.setLineDash([]);
            targetCtx.strokeStyle = '#cbd5e1';
            targetCtx.strokeRect(0, 0, cWidth, cHeight);
            
            targetCtx.restore();
        }
    }

    function updateUI() {
        if (uploadedImageObj) {
            uploadArea.classList.add('hidden');
            previewArea.classList.remove('hidden');
            thumbnailImg.src = uploadedImageObj.src;
            
            btnPrint.disabled = false;
            btnDownloadJpg.disabled = false;
            btnDownloadPdf.disabled = false;
        } else {
            uploadArea.classList.remove('hidden');
            previewArea.classList.add('hidden');
            
            btnPrint.disabled = true;
            btnDownloadJpg.disabled = true;
            btnDownloadPdf.disabled = true;
        }
        renderCanvas();
    }

    function resetTransform() {
        imageTransform = { scale: 1, x: 0, y: 0 };
        scaleInput.value = 1;
    }

    function handleFile(file) {
        if (!file || !file.type.startsWith('image/')) {
            alert('Pilih file gambar (JPG/PNG).');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                uploadedImageObj = img;
                resetTransform();
                updateUI();
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    // ─── EVENT LISTENERS ──────────────────────────────────────────────────────────
    
    // Upload & Drag Drop
    uploadArea.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('border-blue-400', 'bg-blue-50');
    });
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('border-blue-400', 'bg-blue-50');
    });
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('border-blue-400', 'bg-blue-50');
        if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
    });

    btnChangeImage.addEventListener('click', () => {
        uploadedImageObj = null;
        fileInput.value = '';
        updateUI();
    });

    // Controls
    selectLayout.addEventListener('change', (e) => {
        currentLayout = e.target.value;
        resetTransform();
        renderCanvas();
    });

    scaleInput.addEventListener('input', (e) => {
        imageTransform.scale = parseFloat(e.target.value);
        renderCanvas();
    });

    showCropMarksCheckbox.addEventListener('change', (e) => {
        showCropMarks = e.target.checked;
        renderCanvas();
    });

    // Canvas Drag to Pan
    canvas.addEventListener('mousedown', (e) => {
        if (!uploadedImageObj) return;
        isDragging = true;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        
        const rect = canvas.getBoundingClientRect();
        const displayScaleX = canvas.width / rect.width;
        const displayScaleY = canvas.height / rect.height;

        // Hitung delta dalam pixel kanvas
        const deltaX = (e.clientX - lastMouseX) * displayScaleX;
        const deltaY = (e.clientY - lastMouseY) * displayScaleY;

        // Ubah pixel ke satuan mm untuk transform.x (karena render logika mengalikan dengan SCALE)
        imageTransform.x += deltaX / SCALE;
        imageTransform.y += deltaY / SCALE;

        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        
        renderCanvas();
    });

    window.addEventListener('mouseup', () => {
        isDragging = false;
    });

    // ─── EXPORT LOGIC ─────────────────────────────────────────────────────────────
    
    async function generateOffscreenCanvas() {
        const offscreen = document.createElement('canvas');
        // Kualitas HD 300 DPI untuk Export
        const EXPORT_SCALE = 300 / 25.4; 
        offscreen.width = PAPER_W * EXPORT_SCALE;
        offscreen.height = PAPER_H * EXPORT_SCALE;
        
        // Render menggunakan konteks offscreen
        const offCtx = offscreen.getContext('2d');
        
        // Simpan nilai SCALE asli, timpa sementara
        const tempScale = SCALE;
        SCALE = EXPORT_SCALE;
        renderCanvas(offCtx, true);
        SCALE = tempScale; // Kembalikan
        
        return offscreen;
    }

    btnDownloadJpg.addEventListener('click', async () => {
        if (isProcessing) return;
        isProcessing = true;
        const oldText = btnDownloadJpg.innerHTML;
        btnDownloadJpg.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Proses...';
        
        try {
            const offscreen = await generateOffscreenCanvas();
            const url = offscreen.toDataURL('image/jpeg', 0.95);
            
            const link = document.createElement('a');
            link.download = `CetakPro_Layout_Nota_${currentLayout.replace('/','_')}.jpg`;
            link.href = url;
            link.click();
        } catch (e) {
            alert('Gagal membuat JPG: ' + e);
        } finally {
            btnDownloadJpg.innerHTML = oldText;
            isProcessing = false;
        }
    });

    btnDownloadPdf.addEventListener('click', async () => {
        if (isProcessing) return;
        isProcessing = true;
        const oldText = btnDownloadPdf.innerHTML;
        btnDownloadPdf.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Proses...';
        
        try {
            const offscreen = await generateOffscreenCanvas();
            const imgData = offscreen.toDataURL('image/jpeg', 0.95);
            
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({
                orientation: 'p',
                unit: 'mm',
                format: [PAPER_W, PAPER_H]
            });
            
            doc.addImage(imgData, 'JPEG', 0, 0, PAPER_W, PAPER_H);
            doc.save(`CetakPro_Layout_Nota_${currentLayout.replace('/','_')}.pdf`);
        } catch (e) {
            alert('Gagal membuat PDF: ' + e);
        } finally {
            btnDownloadPdf.innerHTML = oldText;
            isProcessing = false;
        }
    });

    btnPrint.addEventListener('click', async () => {
        if (isProcessing) return;
        isProcessing = true;
        const oldText = btnPrint.innerHTML;
        btnPrint.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Proses...';
        
        try {
            const offscreen = await generateOffscreenCanvas();
            const dataUrl = offscreen.toDataURL('image/jpeg', 1.0);
            
            const printWindow = window.open('', '_blank');
            if (printWindow) {
                printWindow.document.write(`
                    <html>
                        <head>
                            <title>Cetak Layout Nota</title>
                            <style>
                                @page { size: ${PAPER_W}mm ${PAPER_H}mm; margin: 0; }
                                body { margin: 0; padding: 0; background: #fff; display: flex; justify-content: center; align-items: center; }
                                img { width: ${PAPER_W}mm; height: ${PAPER_H}mm; object-fit: contain; }
                            </style>
                        </head>
                        <body onload="setTimeout(function(){ window.print(); window.close(); }, 500);">
                            <img src="${dataUrl}" />
                        </body>
                    </html>
                `);
                printWindow.document.close();
            } else {
                alert('Pop-up diblokir. Harap izinkan pop-up untuk mencetak.');
            }
        } catch (e) {
            alert('Gagal memproses cetak: ' + e);
        } finally {
            btnPrint.innerHTML = oldText;
            isProcessing = false;
        }
    });

    // Inisialisasi awal
    updateUI();
});
