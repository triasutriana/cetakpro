document.addEventListener('DOMContentLoaded', () => {
    // ─── STATE ─────────────────────────────────────────────────────────────
    let storeName = "SURYA PRINTING";
    let storeAddress = "Jakarta Pusat";
    let storePhone = "0813 15000 100";
    let themeColor = "#000000";
    let numRows = 10;
    
    // Default size 1/2 Folio Horizontal (210 x 160 mm)
    let paperW = 210;
    let paperH = 160;
    
    let logoImg = null;

    // ─── DOM ELEMENTS ──────────────────────────────────────────────────────
    const inputNama = document.getElementById('input-nama');
    const inputAlamat = document.getElementById('input-alamat');
    const inputKontak = document.getElementById('input-kontak');
    const inputLogo = document.getElementById('input-logo');
    const inputColor = document.getElementById('input-color');
    const colorHex = document.getElementById('color-hex');
    const selectSize = document.getElementById('select-size');
    const inputRows = document.getElementById('input-rows');
    const inputSignLeft = document.getElementById('input-sign-left');
    const inputSignRight = document.getElementById('input-sign-right');
    const inputNote = document.getElementById('input-note');
    const btnDownload = document.getElementById('btn-download');
    const btnToLayout = document.getElementById('btn-to-layout');
    const canvas = document.getElementById('preview-canvas');
    const ctx = canvas.getContext('2d');
    
    // Zoom Elements
    const zoomSlider = document.getElementById('zoom-slider');
    const btnZoomIn = document.getElementById('btn-zoom-in');
    const btnZoomOut = document.getElementById('btn-zoom-out');
    let currentZoom = 1;

    // ─── INIT CANVAS ───────────────────────────────────────────────────────
    const SCALE = 10; // 1 mm = 10 px untuk resolusi HD (sekitar 254 dpi)

    function renderCanvas() {
        canvas.width = paperW * SCALE;
        canvas.height = paperH * SCALE;
        
        const W = canvas.width;
        const H = canvas.height;
        
        // Background Putih
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
        
        // Setup default styling
        ctx.fillStyle = themeColor;
        ctx.strokeStyle = themeColor;
        ctx.textBaseline = 'top';

        // Padding dinamis (sekitar 5-10mm)
        const padX = Math.min(W, H) * 0.05; 
        const padY = Math.min(W, H) * 0.05;

        // --- DRAW HEADER ---
        let currentY = padY;
        
        // LOGO
        let headerLeftOffset = padX;
        if (logoImg) {
            const logoH = 15 * SCALE; 
            const logoW = logoH * (logoImg.width / logoImg.height);
            ctx.drawImage(logoImg, headerLeftOffset, currentY, logoW, logoH);
            headerLeftOffset += logoW + (3 * SCALE);
        }

        // STORE INFO
        ctx.textAlign = 'left';
        
        // Skala font dinamis (menggunakan lebar kertas sebagai patokan utama agar teks selalu muat di kolom)
        let baseRef = paperW * SCALE;
        
        // Nama Toko (Tebal & Besar)
        let fontSizeTitle = Math.max(16, (baseRef * 0.025));
        ctx.font = `bold ${fontSizeTitle}px sans-serif`;
        ctx.fillText(storeName.toUpperCase(), headerLeftOffset, currentY);
        
        // Alamat & Kontak
        currentY += fontSizeTitle + (2 * SCALE);
        let fontSizeSub = Math.max(10, (baseRef * 0.015));
        ctx.font = `bold ${fontSizeSub}px sans-serif`;
        ctx.fillText(storeAddress, headerLeftOffset, currentY);
        currentY += fontSizeSub + (1 * SCALE);
        ctx.fillText(storePhone, headerLeftOffset, currentY);

        // KANAN HEADER (Tanggal & Kepada)
        ctx.textAlign = 'left';
        ctx.font = `${fontSizeSub}px sans-serif`;
        let headerRightStart = W * 0.55;
        let rightY = padY;
        
        ctx.fillText("Jakarta, ............................................", headerRightStart, rightY);
        rightY += fontSizeSub + (4 * SCALE);
        ctx.fillText("Kepada Yth:", headerRightStart, rightY);
        rightY += fontSizeSub + (1 * SCALE);
        ctx.fillText("Tuan / Toko .....................................................", headerRightStart, rightY);
        rightY += fontSizeSub + (4 * SCALE);
        ctx.fillText("........................................................................", headerRightStart, rightY);

        // --- NOTA NO ---
        currentY = Math.max(currentY, rightY) + (5 * SCALE);
        let fontSizeNota = Math.max(14, (baseRef * 0.02));
        ctx.font = `bold ${fontSizeNota}px sans-serif`;
        ctx.fillText("NOTA NO. ........................", padX, currentY);

        currentY += fontSizeNota + (4 * SCALE);

        // --- TABEL ---
        // Proporsi Kolom: No(5%), Banyaknya(15%), NAMA BARANG(40%), Harga Satuan(20%), Jumlah(20%)
        const tableW = W - (2 * padX);
        const colNoW = tableW * 0.06;
        const colQtyW = tableW * 0.14;
        const colNameW = tableW * 0.40;
        const colPriceW = tableW * 0.20;
        const colTotalW = tableW * 0.20;

        const colX = [
            padX,
            padX + colNoW,
            padX + colNoW + colQtyW,
            padX + colNoW + colQtyW + colNameW,
            padX + colNoW + colQtyW + colNameW + colPriceW,
            padX + tableW
        ];

        // Hitung ruang tabel agar footer selalu pas di bawah
        // Footer butuh tempat untuk 3 baris total & area tanda tangan
        let singleRowH = fontSizeSub + (8 * SCALE);
        let bottomBarH = Math.max(singleRowH * 3, fontSizeSub * 7); 
        let footerSpace = bottomBarH + (5 * SCALE); // Space kecil di bawah tabel
        
        let availableTableH = (H - padY - currentY - footerSpace);
        let tableTotalH = availableTableH;
        let tableHeaderH = fontSizeSub + (6 * SCALE);
        
        let rowH = (tableTotalH - tableHeaderH) / numRows;
        // Tidak ada batas minimal tinggi baris agar tabel selalu fixed.
        // Jika barisnya sangat pendek, teks dalam baris akan dikecilkan.
        let rowFontSize = Math.min(fontSizeSub, rowH * 0.75);

        // Gambar border luar tabel
        ctx.lineWidth = 1.5;
        ctx.strokeRect(padX, currentY, tableW, tableTotalH);

        // Gambar header background opsional (garis bawah header)
        ctx.beginPath();
        ctx.moveTo(padX, currentY + tableHeaderH);
        ctx.lineTo(padX + tableW, currentY + tableHeaderH);
        ctx.stroke();

        // Teks Header Tabel
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `bold ${fontSizeSub}px sans-serif`;
        
        let headerYCenter = currentY + (tableHeaderH / 2);
        ctx.fillText("No.", colX[0] + (colNoW/2), headerYCenter);
        ctx.fillText("Banyaknya", colX[1] + (colQtyW/2), headerYCenter);
        ctx.fillText("NAMA BARANG", colX[2] + (colNameW/2), headerYCenter);
        ctx.fillText("Harga Satuan", colX[3] + (colPriceW/2), headerYCenter);
        ctx.fillText("Jumlah", colX[4] + (colTotalW/2), headerYCenter);

        // Garis Kolom Vertikal
        for (let i = 1; i <= 4; i++) {
            ctx.beginPath();
            ctx.moveTo(colX[i], currentY);
            ctx.lineTo(colX[i], currentY + tableTotalH);
            ctx.stroke();
        }

        // Gambar Baris & Nomor
        ctx.font = `${rowFontSize}px sans-serif`;
        let rowStartY = currentY + tableHeaderH;
        for (let r = 1; r <= numRows; r++) {
            let rowCenterY = rowStartY + ((r-1) * rowH) + (rowH/2);
            // Angka No.
            ctx.fillText(r.toString(), colX[0] + (colNoW/2), rowCenterY);
            
            // Garis horizontal antar baris
            if (r < numRows) {
                ctx.beginPath();
                ctx.moveTo(padX, rowStartY + (r * rowH));
                ctx.lineTo(padX + tableW, rowStartY + (r * rowH));
                ctx.lineWidth = 1;
                ctx.stroke();
            }
        }

        currentY += tableTotalH;

        // --- BOTTOM / FOOTER ---
        
        // Kotak Kanan (Total 3 Baris)
        ctx.lineWidth = 1.5;
        ctx.strokeRect(colX[3], currentY, colPriceW + colTotalW, bottomBarH);
        
        // Garis pemisah vertikal antara colPrice dan colTotal
        ctx.beginPath();
        ctx.moveTo(colX[4], currentY);
        ctx.lineTo(colX[4], currentY + bottomBarH);
        ctx.stroke();

        let rowHBottom = bottomBarH / 3;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        let totalFontSize = Math.min(fontSizeSub, rowHBottom * 0.6);
        ctx.font = `bold ${totalFontSize}px sans-serif`;
        
        let labels = ["Gross Total Rp.", "Diskon          %", "Net Total    Rp."];
        for (let i = 0; i < 3; i++) {
            let rowY = currentY + (i * rowHBottom);
            if (i > 0) {
                // Garis horizontal pemisah antar baris
                ctx.beginPath();
                ctx.moveTo(colX[3], rowY);
                ctx.lineTo(W - padX, rowY);
                ctx.stroke();
            }
            ctx.fillText(labels[i], colX[3] + (2*SCALE), rowY + (rowHBottom/2));
        }

        // Kembalikan textBaseline ke top untuk tulisan lainnya
        ctx.textBaseline = 'top';
        ctx.font = `${fontSizeSub}px sans-serif`;

        let signLeftTxt = inputSignLeft.value || "Yang Memesan";
        let signRightTxt = inputSignRight.value || "Terima kasih";
        let noteTxt = inputNote.value;
        
        let boxY = currentY + bottomBarH; // Default jika tidak ada note
        let boxW = colX[2] - padX + (colNameW * 0.4); 
        let maxTextW = boxW - (6 * SCALE);
        let noteFontSize = Math.max(6, fontSizeSub * 0.55);

        // Pre-calculate note box height to position signatures correctly
        if (noteTxt) {
            function getWrappedLines(text, maxWidth) {
                let words = text.split(" ");
                let lines = [];
                let currentLine = words[0] || "";

                for (let i = 1; i < words.length; i++) {
                    let word = words[i];
                    let width = ctx.measureText(currentLine + " " + word).width;
                    if (width < maxWidth) {
                        currentLine += " " + word;
                    } else {
                        lines.push(currentLine);
                        currentLine = word;
                    }
                }
                if (currentLine) lines.push(currentLine);
                return lines;
            }
            
            ctx.font = `${noteFontSize}px sans-serif`;
            let rawLines = noteTxt.split('\n');
            let finalLines = [];
            rawLines.forEach(rl => {
                finalLines.push(...getWrappedLines(rl, maxTextW));
            });

            let boxH = finalLines.length * (noteFontSize + (2*SCALE)) + (4*SCALE);
            boxY = currentY + bottomBarH - boxH;
        }

        // Tanda Tangan Kiri
        ctx.font = `${fontSizeSub}px sans-serif`;
        ctx.textAlign = 'center';
        let leftSignX = padX + ((colNoW + colQtyW)/2) + (5*SCALE);
        ctx.fillText(signLeftTxt, leftSignX, currentY + (2 * SCALE));
        // Taruh titik-titik tanda tangan agak bawah (tepat di atas kotak catatan atau di bawah tabel)
        let signLineY = boxY - (8 * SCALE);
        // Pastikan tidak menabrak teks atas
        signLineY = Math.max(signLineY, currentY + (12 * SCALE));
        ctx.fillText("(___________________)", leftSignX, signLineY);

        // Tanda Tangan Tengah/Kanan
        let midSignX = colX[2] + (colNameW/2);
        ctx.fillText(signRightTxt, midSignX, currentY + (2 * SCALE));
        ctx.fillText("(___________________)", midSignX, signLineY);

        // Kotak Catatan (Warning Box)
        if (noteTxt) {
            ctx.font = `${noteFontSize}px sans-serif`;
            
            // Fungsi getWrappedLines sudah didefinisikan di atas
            let rawLines = noteTxt.split('\n');
            let finalLines = [];
            rawLines.forEach(rl => {
                let words = rl.split(" ");
                let currentLine = words[0] || "";
                for (let i = 1; i < words.length; i++) {
                    let word = words[i];
                    if (ctx.measureText(currentLine + " " + word).width < maxTextW) {
                        currentLine += " " + word;
                    } else {
                        finalLines.push(currentLine);
                        currentLine = word;
                    }
                }
                if (currentLine) finalLines.push(currentLine);
            });

            let boxH = finalLines.length * (noteFontSize + (2*SCALE)) + (4*SCALE);
            
            ctx.lineWidth = 1.5; 
            ctx.strokeRect(padX, boxY, boxW, boxH);
            
            ctx.textAlign = 'left';
            let textY = boxY + (3*SCALE);
            finalLines.forEach(l => {
                ctx.fillText(l, padX + (3*SCALE), textY);
                textY += noteFontSize + (2*SCALE);
            });
        }

        // Bingkai Luar Kertas (Optional, border tipis)
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#e2e8f0';
        ctx.strokeRect(0, 0, W, H);
    }

    // ─── EVENT LISTENERS ───────────────────────────────────────────────────
    inputNama.addEventListener('input', (e) => { storeName = e.target.value; renderCanvas(); });
    inputAlamat.addEventListener('input', (e) => { storeAddress = e.target.value; renderCanvas(); });
    inputKontak.addEventListener('input', (e) => { storePhone = e.target.value; renderCanvas(); });
    
    inputColor.addEventListener('input', (e) => { 
        themeColor = e.target.value; 
        colorHex.textContent = themeColor;
        renderCanvas(); 
    });

    [inputSignLeft, inputSignRight, inputNote].forEach(el => {
        el.addEventListener('input', renderCanvas);
        el.addEventListener('change', renderCanvas);
    });

    inputRows.addEventListener('input', (e) => {
        let val = parseInt(e.target.value);
        if(!isNaN(val) && val > 0) {
            numRows = val;
            renderCanvas();
        }
    });

    selectSize.addEventListener('change', (e) => {
        const selected = e.target.options[e.target.selectedIndex];
        paperW = parseFloat(selected.getAttribute('data-w'));
        paperH = parseFloat(selected.getAttribute('data-h'));
        
        numRows = parseInt(selected.getAttribute('data-rows')) || 10;
        inputRows.value = numRows;
        
        renderCanvas();
    });

    inputLogo.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                const img = new Image();
                img.onload = () => {
                    logoImg = img;
                    renderCanvas();
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        } else {
            logoImg = null;
            renderCanvas();
        }
    });

    btnDownload.addEventListener('click', () => {
        const url = canvas.toDataURL('image/jpeg', 1.0);
        const link = document.createElement('a');
        link.download = `Desain_Nota_${storeName.replace(/\s+/g, '_')}_${paperW}x${paperH}.jpg`;
        link.href = url;
        link.click();
    });

    btnToLayout.addEventListener('click', () => {
        try {
            const url = canvas.toDataURL('image/jpeg', 1.0);
            localStorage.setItem('tempNotaImage', url);
            localStorage.setItem('tempNotaLayout', selectSize.value);
            window.location.href='../layout-cetak-nota/index';
        } catch (e) {
            alert('Gagal meneruskan desain (mungkin file terlalu besar untuk browser). Silakan gunakan tombol Unduh manual lalu upload di fitur Layout.');
        }
    });

    // --- ZOOM LOGIC ---
    const canvasWrapper = document.getElementById('canvas-wrapper');
    
    function applyZoom() {
        if (currentZoom === 1) {
            canvas.style.maxWidth = '100%';
            canvas.style.maxHeight = '100%';
            canvas.style.width = '';
            canvas.style.height = '';
            canvas.style.transform = '';
            canvas.style.marginBottom = '';
            canvas.style.marginRight = '';
            canvasWrapper.classList.add('items-center');
            canvasWrapper.classList.remove('items-start');
        } else {
            canvas.style.maxWidth = 'none';
            canvas.style.maxHeight = 'none';
            canvas.style.transform = '';
            canvas.style.marginBottom = '';
            canvas.style.marginRight = '';
            
            // Ubah ukuran canvas dengan persentase (width) agar scrollbar mengikuti secara alami
            // 100% berarti seukuran kontainer penuh
            canvas.style.width = `${currentZoom * 100}%`;
            canvas.style.height = 'auto';
            
            // Saat di-zoom, alignment diatur ke start (pojok kiri atas) agar scroll mulus
            canvasWrapper.classList.remove('items-center');
            canvasWrapper.classList.add('items-start');
        }
    }

    zoomSlider.addEventListener('input', (e) => {
        currentZoom = parseFloat(e.target.value);
        applyZoom();
    });

    btnZoomIn.addEventListener('click', () => {
        currentZoom = Math.min(3, currentZoom + 0.1);
        zoomSlider.value = currentZoom;
        applyZoom();
    });

    btnZoomOut.addEventListener('click', () => {
        currentZoom = Math.max(0.5, currentZoom - 0.1);
        zoomSlider.value = currentZoom;
        applyZoom();
    });

    // Zoom dengan Mouse Wheel
    canvasWrapper.addEventListener('wheel', (e) => {
        // Cek jika menahan Ctrl/Cmd (standar zoom) atau langsung scroll saja
        if (e.ctrlKey || e.metaKey || true) { // Kita buat semua scroll di area canvas langsung jadi zoom
            e.preventDefault(); // Matikan scroll halaman bawaan
            
            if (e.deltaY < 0) {
                // Scroll Up = Zoom In
                currentZoom = Math.min(3, currentZoom + 0.1);
            } else {
                // Scroll Down = Zoom Out
                currentZoom = Math.max(0.5, currentZoom - 0.1);
            }
            
            // Bulatkan ke 1 desimal untuk menghindari angka float panjang
            currentZoom = Math.round(currentZoom * 10) / 10;
            zoomSlider.value = currentZoom;
            applyZoom();
        }
    }, { passive: false });

    // Initial Render
    // Force fonts to load first if possible by small delay
    setTimeout(() => {
        renderCanvas();
    }, 100);
});
