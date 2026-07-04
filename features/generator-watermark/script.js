// DOM Elements
        const uploadInput = document.getElementById('image-upload');
        const uploadText = document.getElementById('upload-text');
        const canvas = document.getElementById('preview-canvas');
        const ctx = canvas.getContext('2d');
        const emptyState = document.getElementById('empty-state');
        const canvasContainer = document.getElementById('canvas-container');
        const settingsPanel = document.getElementById('settings-panel');
        const btnDownload = document.getElementById('btn-download');
        const btnDownloadMobile = document.getElementById('btn-download-mobile');
        const processingOverlay = document.getElementById('processing-overlay');
        const progressBar = document.getElementById('progress-bar');
        const progressText = document.getElementById('progress-text');

        // Batch Elements
        const batchControls = document.getElementById('batch-controls');
        const btnPrev = document.getElementById('btn-prev');
        const btnNext = document.getElementById('btn-next');
        const batchInfo = document.getElementById('batch-info');

        // Settings Elements
        const elText = document.getElementById('wm-text');
        const elFont = document.getElementById('wm-font');
        const elPosition = document.getElementById('wm-position');
        const elSize = document.getElementById('wm-size');
        const elOpacity = document.getElementById('wm-opacity');
        const elRotation = document.getElementById('wm-rotation');
        const elColor = document.getElementById('wm-color');
        const elShadow = document.getElementById('wm-shadow');

        // Value Displays
        const valSize = document.getElementById('val-size');
        const valOpacity = document.getElementById('val-opacity');
        const valRotation = document.getElementById('val-rotation');

        // Mode & Logo Elements
        const btnModeText = document.getElementById('btn-mode-text');
        const btnModeLogo = document.getElementById('btn-mode-logo');
        const textSettings = document.getElementById('text-settings');
        const logoSettings = document.getElementById('logo-settings');
        const colorSettings = document.getElementById('color-settings');
        const logoUploadInput = document.getElementById('logo-upload');
        const logoPreviewImg = document.getElementById('logo-preview-img');
        const logoPreviewContainer = document.getElementById('logo-preview-container');

        // State variables
        let currentImage = null;
        let isVideo = false;
        let sourceVideo = document.createElement('video');
        sourceVideo.crossOrigin = 'anonymous';
        sourceVideo.muted = true; // Muted for preview autoplay
        sourceVideo.playsInline = true;
        let renderAnimationId = null;
        
        let currentLogo = null;
        let watermarkMode = 'text';

        // Batch State
        let batchFiles = [];
        let currentBatchIndex = 0;
        let isBatch = false;

        // Render Loop for Video Preview
        function startRenderLoop() {
            if (renderAnimationId) cancelAnimationFrame(renderAnimationId);
            
            function loop() {
                if (isVideo && !sourceVideo.paused && !sourceVideo.ended) {
                    drawCanvas();
                }
                renderAnimationId = requestAnimationFrame(loop);
            }
            loop();
        }

        // Mode Switching Listeners
        btnModeText.addEventListener('click', () => {
            watermarkMode = 'text';
            btnModeText.classList.add('bg-white', 'shadow-sm', 'text-gray-800');
            btnModeText.classList.remove('text-gray-500');
            btnModeLogo.classList.remove('bg-white', 'shadow-sm', 'text-gray-800');
            btnModeLogo.classList.add('text-gray-500');
            
            textSettings.classList.remove('hidden');
            colorSettings.classList.remove('hidden');
            logoSettings.classList.add('hidden');
            drawCanvas();
        });

        btnModeLogo.addEventListener('click', () => {
            watermarkMode = 'logo';
            btnModeLogo.classList.add('bg-white', 'shadow-sm', 'text-gray-800');
            btnModeLogo.classList.remove('text-gray-500');
            btnModeText.classList.remove('bg-white', 'shadow-sm', 'text-gray-800');
            btnModeText.classList.add('text-gray-500');
            
            textSettings.classList.add('hidden');
            colorSettings.classList.add('hidden');
            logoSettings.classList.remove('hidden');
            drawCanvas();
        });

        // Logo Upload Listener
        logoUploadInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    currentLogo = img;
                    logoPreviewImg.src = img.src;
                    logoPreviewContainer.classList.remove('hidden');
                    drawCanvas();
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        });

        // Initialize Shared Control Listeners
        const controls = [elText, elFont, elPosition, elSize, elOpacity, elRotation, elColor, elShadow];
        controls.forEach(control => {
            control.addEventListener('input', () => {
                updateValueLabels();
                drawCanvas();
            });
        });

        elPosition.addEventListener('change', () => {
            drawCanvas();
        });

        // Handle Base Image/Video Upload
        uploadInput.addEventListener('change', (e) => {
            const files = Array.from(e.target.files);
            if (files.length === 0) return;

            const hasVideo = files.some(f => f.type.startsWith('video/'));

            // Update UI
            emptyState.classList.add('hidden');
            canvasContainer.classList.remove('hidden');
            canvasContainer.classList.add('flex');
            settingsPanel.style.opacity = '1';
            settingsPanel.style.pointerEvents = 'auto';
            btnDownload.disabled = false;
            btnDownloadMobile.disabled = false;

            if (hasVideo) {
                // Handling Single Video (Ignore multiples for video)
                isVideo = true;
                isBatch = false;
                batchFiles = [];
                currentImage = null;
                batchControls.classList.add('hidden');
                
                const file = files.find(f => f.type.startsWith('video/'));
                uploadText.textContent = file.name;
                
                sourceVideo.src = URL.createObjectURL(file);
                sourceVideo.onloadedmetadata = () => {
                    canvas.width = sourceVideo.videoWidth;
                    canvas.height = sourceVideo.videoHeight;
                    sourceVideo.loop = true;
                    sourceVideo.play();
                    startRenderLoop();
                };
            } else {
                // Handling Image(s)
                isVideo = false;
                if (renderAnimationId) cancelAnimationFrame(renderAnimationId);
                sourceVideo.pause();
                
                batchFiles = files.filter(f => f.type.startsWith('image/'));
                isBatch = batchFiles.length > 1;
                currentBatchIndex = 0;

                if (isBatch) {
                    batchControls.classList.remove('hidden');
                    uploadText.textContent = `${batchFiles.length} Gambar Terpilih`;
                } else {
                    batchControls.classList.add('hidden');
                    uploadText.textContent = batchFiles[0].name;
                }

                loadBatchImage(currentBatchIndex);
            }
        });

        function loadBatchImage(index) {
            if (!batchFiles[index]) return;
            const file = batchFiles[index];
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    currentImage = img;
                    canvas.width = img.width;
                    canvas.height = img.height;
                    if (isBatch) batchInfo.textContent = `Gambar ${index + 1} dari ${batchFiles.length}`;
                    drawCanvas();
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        }

        // Batch Navigation Listeners
        btnPrev.addEventListener('click', () => {
            if (isBatch && currentBatchIndex > 0) {
                currentBatchIndex--;
                loadBatchImage(currentBatchIndex);
            }
        });

        btnNext.addEventListener('click', () => {
            if (isBatch && currentBatchIndex < batchFiles.length - 1) {
                currentBatchIndex++;
                loadBatchImage(currentBatchIndex);
            }
        });

        // Draw onto Canvas
        function drawCanvas() {
            if (!currentImage && !isVideo) return;

            // 1. Clear & Draw Base Media
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (isVideo) {
                ctx.drawImage(sourceVideo, 0, 0, canvas.width, canvas.height);
            } else {
                ctx.drawImage(currentImage, 0, 0);
            }

            // 2. Apply Watermark
            applyWatermark(ctx, canvas.width, canvas.height);
        }

        // Apply watermark to any context
        function applyWatermark(targetCtx, w, h) {
            const position = elPosition.value;
            const opacity = parseFloat(elOpacity.value);
            const rotation = parseInt(elRotation.value) * (Math.PI / 180);

            targetCtx.save();
            targetCtx.globalAlpha = opacity;

            const paddingX = w * 0.03;
            const paddingY = h * 0.03;

            if (watermarkMode === 'text') {
                const text = elText.value || " ";
                const font = elFont.value;
                const baseScale = Math.max(w, h) / 1000;
                const size = parseInt(elSize.value) * baseScale; 
                const color = elColor.value;
                const hasShadow = elShadow.checked;

                targetCtx.font = `bold ${size}px "${font}"`;
                targetCtx.fillStyle = color;

                if (hasShadow) {
                    targetCtx.shadowColor = 'rgba(0, 0, 0, 0.7)';
                    targetCtx.shadowBlur = size * 0.1;
                    targetCtx.shadowOffsetX = size * 0.05;
                    targetCtx.shadowOffsetY = size * 0.05;
                }

                if (position === 'tiled') {
                    drawTiledWatermark(targetCtx, w, h, text, size, rotation);
                } else {
                    drawSingleWatermark(targetCtx, w, h, text, position, paddingX, paddingY, rotation);
                }

            } else if (watermarkMode === 'logo' && currentLogo) {
                const sizeFactor = parseInt(elSize.value) / 300; 
                let logoW = w * sizeFactor;
                
                if (logoW > h * sizeFactor) {
                    logoW = (h * sizeFactor) * (currentLogo.width / currentLogo.height);
                }
                const logoH = logoW * (currentLogo.height / currentLogo.width);

                if (position === 'tiled') {
                    drawTiledLogo(targetCtx, w, h, currentLogo, logoW, logoH, rotation);
                } else {
                    drawSingleLogo(targetCtx, w, h, currentLogo, position, logoW, logoH, paddingX, paddingY, rotation);
                }
            }

            targetCtx.restore();
        }

        // Helper: Draw Single Text
        function drawSingleWatermark(ctx, w, h, text, position, paddingX, paddingY, rotation) {
            let x = 0, y = 0;

            if (position.includes('left')) { ctx.textAlign = 'left'; x = paddingX; } 
            else if (position.includes('right')) { ctx.textAlign = 'right'; x = w - paddingX; } 
            else { ctx.textAlign = 'center'; x = w / 2; }

            if (position.includes('top')) { ctx.textBaseline = 'top'; y = paddingY; } 
            else if (position.includes('bottom')) { ctx.textBaseline = 'bottom'; y = h - paddingY; } 
            else { ctx.textBaseline = 'middle'; y = h / 2; }

            ctx.translate(x, y);
            ctx.rotate(rotation);
            ctx.fillText(text, 0, 0);
            ctx.translate(-x, -y); 
        }

        // Helper: Draw Tiled Text
        function drawTiledWatermark(ctx, w, h, text, size, rotation) {
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            
            const metrics = ctx.measureText(text);
            const textWidth = metrics.width || (text.length * size * 0.6); 
            
            const stepX = textWidth + (size * 3);
            const stepY = size * 4;

            ctx.translate(w / 2, h / 2);
            ctx.rotate(rotation);

            const maxDimension = Math.max(w, h) * 2;
            
            for (let i = -maxDimension; i < maxDimension; i += stepX) {
                let stagger = 0;
                for (let j = -maxDimension; j < maxDimension; j += stepY) {
                    stagger = (stagger === 0) ? stepX / 2 : 0;
                    ctx.fillText(text, i + stagger, j);
                }
            }
        }

        // Helper: Draw Single Logo
        function drawSingleLogo(ctx, w, h, img, position, logoW, logoH, paddingX, paddingY, rotation) {
            let x = 0, y = 0;

            if (position.includes('left')) x = paddingX + logoW/2;
            else if (position.includes('right')) x = w - paddingX - logoW/2;
            else x = w / 2;

            if (position.includes('top')) y = paddingY + logoH/2;
            else if (position.includes('bottom')) y = h - paddingY - logoH/2;
            else y = h / 2;

            ctx.translate(x, y);
            ctx.rotate(rotation);
            ctx.drawImage(img, -logoW/2, -logoH/2, logoW, logoH);
            ctx.translate(-x, -y);
        }

        // Helper: Draw Tiled Logo
        function drawTiledLogo(ctx, w, h, img, logoW, logoH, rotation) {
            const stepX = logoW + (logoW * 0.5);
            const stepY = logoH + (logoH * 0.5);

            ctx.translate(w / 2, h / 2);
            ctx.rotate(rotation);

            const maxDimension = Math.max(w, h) * 2;
            
            for (let i = -maxDimension; i < maxDimension; i += stepX) {
                let stagger = 0;
                for (let j = -maxDimension; j < maxDimension; j += stepY) {
                    stagger = (stagger === 0) ? stepX / 2 : 0;
                    ctx.drawImage(img, i + stagger - logoW/2, j - logoH/2, logoW, logoH);
                }
            }
        }

        function updateValueLabels() {
            valSize.textContent = elSize.value;
            valOpacity.textContent = Math.round(elOpacity.value * 100) + '%';
            valRotation.textContent = elRotation.value + '°';
        }

        // Processing Logic (Video & Batch ZIP)
        async function processBatchDownload() {
            processingOverlay.classList.remove('hidden');
            processingOverlay.classList.add('flex');
            
            const zip = new JSZip();

            for (let i = 0; i < batchFiles.length; i++) {
                const file = batchFiles[i];
                progressText.textContent = `Memproses gambar ${i + 1} dari ${batchFiles.length}...`;
                progressBar.style.width = `${(i / batchFiles.length) * 100}%`;
                
                const blob = await generateWatermarkedBlob(file);
                
                const originalName = file.name;
                const nameParts = originalName.split('.');
                nameParts.pop(); // buang ekstensi asli
                zip.file(`${nameParts.join('.')}_watermarked.png`, blob);
            }

            progressText.textContent = "Menyiapkan file ZIP...";
            progressBar.style.width = `100%`;

            const content = await zip.generateAsync({type: "blob"});
            const link = document.createElement('a');
            link.download = "Watermark_Batch_Result.zip";
            link.href = URL.createObjectURL(content);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            processingOverlay.classList.add('hidden');
            processingOverlay.classList.remove('flex');
            progressBar.style.width = `0%`;
            progressText.textContent = "0%";
        }

        function generateWatermarkedBlob(file) {
            return new Promise((resolve) => {
                const img = new Image();
                img.onload = () => {
                    const tempCanvas = document.createElement('canvas');
                    tempCanvas.width = img.width;
                    tempCanvas.height = img.height;
                    const tCtx = tempCanvas.getContext('2d');
                    
                    tCtx.drawImage(img, 0, 0);
                    // Aplikasikan watermark dengan resolusi asli gambar
                    applyWatermark(tCtx, tempCanvas.width, tempCanvas.height);
                    
                    tempCanvas.toBlob((blob) => {
                        resolve(blob);
                    }, 'image/png', 1.0);
                };
                img.src = URL.createObjectURL(file);
            });
        }

        function recordAndDownloadVideo() {
            processingOverlay.classList.remove('hidden');
            processingOverlay.classList.add('flex');
            progressBar.style.width = '0%';
            progressText.textContent = 'Memulai perekaman video...';
            
            sourceVideo.pause();
            sourceVideo.currentTime = 0;
            sourceVideo.loop = false;

            let audioTracks = [];
            try {
                const videoStream = sourceVideo.captureStream ? sourceVideo.captureStream() : 
                                   sourceVideo.mozCaptureStream ? sourceVideo.mozCaptureStream() : null;
                if (videoStream) audioTracks = videoStream.getAudioTracks();
            } catch (e) { console.warn('Audio capture not supported.'); }

            const canvasStream = canvas.captureStream(30);
            if (audioTracks.length > 0) canvasStream.addTrack(audioTracks[0]);

            let mimeType = 'video/webm;codecs=vp9';
            if (MediaRecorder.isTypeSupported('video/mp4')) mimeType = 'video/mp4';
            else if (!MediaRecorder.isTypeSupported(mimeType)) mimeType = 'video/webm';
            
            const recorder = new MediaRecorder(canvasStream, { mimeType: mimeType });
            const chunks = [];
            
            recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };

            recorder.onstop = () => {
                const blob = new Blob(chunks, { type: mimeType });
                const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
                const originalName = uploadInput.files[0]?.name || 'video.mp4';
                const nameParts = originalName.split('.');
                nameParts.pop();
                const newName = `${nameParts.join('.')}_watermarked.${ext}`; 

                const link = document.createElement('a');
                link.download = newName;
                link.href = URL.createObjectURL(blob);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                processingOverlay.classList.add('hidden');
                processingOverlay.classList.remove('flex');
                sourceVideo.loop = true;
                sourceVideo.play();
            };

            sourceVideo.ontimeupdate = () => {
                const progress = Math.min((sourceVideo.currentTime / sourceVideo.duration) * 100, 100);
                progressBar.style.width = `${progress}%`;
                progressText.textContent = `Perekaman: ${Math.round(progress)}%`;
            };

            sourceVideo.onended = () => recorder.stop();

            recorder.start();
            sourceVideo.play();
        }

        // Universal Download
        function downloadResult() {
            if (!currentImage && !isVideo && batchFiles.length === 0) return;
            
            if (isVideo) {
                recordAndDownloadVideo();
            } else if (isBatch) {
                // Batch Gambar (Unduh ke ZIP)
                processBatchDownload();
            } else {
                // Gambar Satuan
                const originalName = batchFiles[0]?.name || 'image.png';
                const nameParts = originalName.split('.');
                nameParts.pop();
                const newName = `${nameParts.join('.')}_watermarked.png`; 

                const link = document.createElement('a');
                link.download = newName;
                link.href = canvas.toDataURL('image/png', 1.0); 
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
        }

        btnDownload.addEventListener('click', downloadResult);
        btnDownloadMobile.addEventListener('click', downloadResult);

        // Initial setup
        btnDownload.disabled = true;
        updateValueLabels();