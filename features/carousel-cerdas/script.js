lucide.createIcons();

        const dropZone = document.getElementById('drop-zone');
        const fileInput = document.getElementById('file-input');
        const inputCols = document.getElementById('input-cols');
        const inputRows = document.getElementById('input-rows');
        const inputEnhance = document.getElementById('input-enhance');
        const inputFormat = document.getElementById('input-format');
        
        const previewSection = document.getElementById('preview-section');
        const previewCanvas = document.getElementById('preview-canvas');
        const gridOverlay = document.getElementById('grid-overlay');
        const imgInfo = document.getElementById('img-info');
        
        const btnProcess = document.getElementById('btn-process');
        const btnDownload = document.getElementById('btn-download');
        const resultsSection = document.getElementById('results-section');
        const resultsGrid = document.getElementById('results-grid');
        const loadingModal = document.getElementById('loading-modal');

        let currentImage = null;
        let croppedBlobs = [];
        
        // State for draggable lines (percentages 0.0 to 1.0)
        let vLines = []; 
        let hLines = [];

        // Drag state
        let isDragging = false;
        let dragType = null; // 'v' or 'h'
        let dragIndex = -1;
        let activeLineEl = null;

        // --- Event Listeners Drag/Drop Zone ---
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, e => {
                e.preventDefault(); e.stopPropagation();
            }, false);
        });
        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, () => dropZone.classList.add('dragover'), false);
        });
        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, () => dropZone.classList.remove('dragover'), false);
        });
        dropZone.addEventListener('drop', e => handleFiles(e.dataTransfer.files));
        fileInput.addEventListener('change', function() { handleFiles(this.files); });

        function handleFiles(files) {
            if (files.length === 0) return;
            const file = files[0];
            if (!file.type.startsWith('image/')) return alert('Unggah file gambar.');

            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    currentImage = img;
                    imgInfo.textContent = `${img.width} × ${img.height} px`;
                    previewSection.classList.remove('hidden'); // unhide first so clientWidth is valid
                    initGridLines();
                    drawPreview();
                    btnProcess.disabled = false;
                    dropZone.style.display = 'none';
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }

        // --- Setup Grid & Interactivity ---
        function initGridLines() {
            const cols = parseInt(inputCols.value) || 1;
            const rows = parseInt(inputRows.value) || 1;
            
            // Generate evenly distributed percentage arrays
            vLines = Array.from({length: cols - 1}, (_, i) => (i + 1) / cols);
            hLines = Array.from({length: rows - 1}, (_, i) => (i + 1) / rows);
            
            renderInteractiveGrid();
        }

        function drawPreview() {
            if (!currentImage) return;
            const containerWidth = document.getElementById('preview-container').clientWidth;
            const scale = containerWidth / currentImage.width;
            
            previewCanvas.width = containerWidth;
            previewCanvas.height = currentImage.height * scale;
            
            const ctx = previewCanvas.getContext('2d');
            ctx.drawImage(currentImage, 0, 0, previewCanvas.width, previewCanvas.height);
        }

        function renderInteractiveGrid() {
            gridOverlay.innerHTML = ''; // clear old lines
            
            // Draw Vertical Lines
            vLines.forEach((pct, idx) => {
                const line = document.createElement('div');
                line.className = 'drag-line vertical';
                line.style.left = `${pct * 100}%`;
                line.dataset.type = 'v';
                line.dataset.index = idx;
                gridOverlay.appendChild(line);
            });

            // Draw Horizontal Lines
            hLines.forEach((pct, idx) => {
                const line = document.createElement('div');
                line.className = 'drag-line horizontal';
                line.style.top = `${pct * 100}%`;
                line.dataset.type = 'h';
                line.dataset.index = idx;
                gridOverlay.appendChild(line);
            });

            updateGridNumbers();
        }

        function updateGridNumbers() {
            // Remove old numbers
            document.querySelectorAll('.grid-number').forEach(e => e.remove());
            
            // Full bounds including 0 and 1
            const xBounds = [0, ...vLines, 1];
            const yBounds = [0, ...hLines, 1];
            
            let counter = 1;
            for (let r = 0; r < yBounds.length - 1; r++) {
                for (let c = 0; c < xBounds.length - 1; c++) {
                    const num = document.createElement('div');
                    num.className = 'grid-number absolute flex items-center justify-center text-white/50 text-2xl font-bold pointer-events-none';
                    
                    // Box styling
                    num.style.left = `${xBounds[c] * 100}%`;
                    num.style.top = `${yBounds[r] * 100}%`;
                    num.style.width = `${(xBounds[c+1] - xBounds[c]) * 100}%`;
                    num.style.height = `${(yBounds[r+1] - yBounds[r]) * 100}%`;
                    
                    num.textContent = counter++;
                    gridOverlay.appendChild(num);
                }
            }
        }

        // Listen for input changes
        inputCols.addEventListener('change', () => { initGridLines(); renderInteractiveGrid(); });
        inputRows.addEventListener('change', () => { initGridLines(); renderInteractiveGrid(); });
        window.addEventListener('resize', drawPreview);

        // --- Drag Logic ---
        function onDragStart(e) {
            if (!e.target.classList.contains('drag-line')) return;
            e.preventDefault();
            isDragging = true;
            activeLineEl = e.target;
            dragType = activeLineEl.dataset.type;
            dragIndex = parseInt(activeLineEl.dataset.index);
            activeLineEl.classList.add('active');
            document.body.style.cursor = dragType === 'v' ? 'col-resize' : 'row-resize';
        }

        function onDragMove(e) {
            if (!isDragging) return;
            e.preventDefault();
            
            const rect = gridOverlay.getBoundingClientRect();
            const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
            const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
            
            // Minimum distance between lines (2%)
            const minGap = 0.02;

            if (dragType === 'v') {
                let pct = (clientX - rect.left) / rect.width;
                let minBound = dragIndex > 0 ? vLines[dragIndex - 1] + minGap : minGap;
                let maxBound = dragIndex < vLines.length - 1 ? vLines[dragIndex + 1] - minGap : 1 - minGap;
                
                pct = Math.max(minBound, Math.min(maxBound, pct));
                vLines[dragIndex] = pct;
                activeLineEl.style.left = `${pct * 100}%`;
                
            } else {
                let pct = (clientY - rect.top) / rect.height;
                let minBound = dragIndex > 0 ? hLines[dragIndex - 1] + minGap : minGap;
                let maxBound = dragIndex < hLines.length - 1 ? hLines[dragIndex + 1] - minGap : 1 - minGap;
                
                pct = Math.max(minBound, Math.min(maxBound, pct));
                hLines[dragIndex] = pct;
                activeLineEl.style.top = `${pct * 100}%`;
            }
            
            updateGridNumbers();
        }

        function onDragEnd() {
            if (!isDragging) return;
            isDragging = false;
            if (activeLineEl) activeLineEl.classList.remove('active');
            activeLineEl = null;
            document.body.style.cursor = 'default';
        }

        // Mouse Events
        gridOverlay.addEventListener('mousedown', onDragStart);
        document.addEventListener('mousemove', onDragMove);
        document.addEventListener('mouseup', onDragEnd);
        
        // Touch Events (Mobile Support)
        gridOverlay.addEventListener('touchstart', onDragStart, {passive: false});
        document.addEventListener('touchmove', onDragMove, {passive: false});
        document.addEventListener('touchend', onDragEnd);


        // --- Process Image ---
        btnProcess.addEventListener('click', async () => {
            if (!currentImage) return;

            const enhance = inputEnhance.checked;
            const format = inputFormat.value;
            const ext = format === 'image/jpeg' ? 'jpg' : 'png';
            const scaleFactor = enhance ? 2 : 1; 

            showLoading(true);
            resultsGrid.innerHTML = '';
            croppedBlobs = [];
            resultsSection.classList.remove('hidden');

            setTimeout(async () => {
                // Get bounds arrays [0.0, ...lines, 1.0]
                const xBounds = [0, ...vLines, 1];
                const yBounds = [0, ...hLines, 1];
                
                let counter = 1;

                for (let r = 0; r < yBounds.length - 1; r++) {
                    for (let c = 0; c < xBounds.length - 1; c++) {
                        
                        // Calculate real pixel coordinates based on image actual size
                        const startX = xBounds[c] * currentImage.width;
                        const startY = yBounds[r] * currentImage.height;
                        const sliceWidth = (xBounds[c+1] - xBounds[c]) * currentImage.width;
                        const sliceHeight = (yBounds[r+1] - yBounds[r]) * currentImage.height;

                        const tempCanvas = document.createElement('canvas');
                        tempCanvas.width = sliceWidth * scaleFactor;
                        tempCanvas.height = sliceHeight * scaleFactor;
                        
                        const ctx = tempCanvas.getContext('2d');
                        ctx.imageSmoothingEnabled = true;
                        ctx.imageSmoothingQuality = 'high';

                        // Draw portion
                        ctx.drawImage(
                            currentImage, 
                            startX, startY, sliceWidth, sliceHeight, // Source
                            0, 0, tempCanvas.width, tempCanvas.height // Dest
                        );

                        const dataUrl = tempCanvas.toDataURL(format, 0.95);
                        
                        // Create UI Card
                        const div = document.createElement('div');
                        div.className = 'bg-slate-800 p-2 rounded-xl border border-slate-700 relative group overflow-hidden';
                        
                        const imgEl = document.createElement('img');
                        imgEl.src = dataUrl;
                        imgEl.className = 'w-full h-auto rounded-lg';
                        
                        const badge = document.createElement('div');
                        badge.className = 'absolute top-4 left-4 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-md shadow z-10';
                        badge.textContent = `Part ${counter}`;
                        
                        const dlBtn = document.createElement('button');
                        dlBtn.className = 'absolute inset-0 bg-black/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg text-white font-medium gap-2 z-20';
                        dlBtn.innerHTML = '<i data-lucide="download"></i> Download';
                        
                        const currentCounter = counter;
                        dlBtn.onclick = () => saveAs(dataUrl, `carousel_part_${currentCounter}.${ext}`);

                        div.appendChild(imgEl);
                        div.appendChild(badge);
                        div.appendChild(dlBtn);
                        resultsGrid.appendChild(div);

                        // Save blob for ZIP
                        await new Promise(resolve => {
                            tempCanvas.toBlob(blob => {
                                croppedBlobs.push({
                                    name: `carousel_part_${currentCounter}.${ext}`,
                                    blob: blob
                                });
                                resolve();
                            }, format, 0.95);
                        });

                        counter++;
                    }
                }

                lucide.createIcons();
                showLoading(false);
                btnDownload.style.display = 'flex';
                resultsSection.scrollIntoView({ behavior: 'smooth' });

            }, 100);
        });

        // --- Download ZIP ---
        btnDownload.addEventListener('click', () => {
            if (croppedBlobs.length === 0) return;
            const zip = new JSZip();
            const folder = zip.folder("Carousel_Images");
            croppedBlobs.forEach(item => folder.file(item.name, item.blob));
            
            showLoading(true, "Membuat file ZIP...");
            zip.generateAsync({ type: "blob" }).then(content => {
                saveAs(content, "Carousel_Terpotong.zip");
                showLoading(false);
            });
        });

        function showLoading(show, text = "Memotong & Meningkatkan Kualitas...") {
            document.getElementById('loading-text').textContent = text;
            if (show) {
                loadingModal.classList.remove('hidden');
                loadingModal.classList.add('flex');
            } else {
                loadingModal.classList.add('hidden');
                loadingModal.classList.remove('flex');
            }
        }