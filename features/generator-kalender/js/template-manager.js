// template-manager.js - Handles multiple calendar layout templates

const CALENDAR_TEMPLATES = {
    'wall-1': {
        name: 'Kalender Dinding 1 Lembar',
        canvasWidth: 800,
        canvasHeight: 1131, // A4 ratio
        totalPages: 1,
        monthsPerPage: 12,
        frames: [
            { id: 'f1', left: 20, top: 20, width: 760, height: 300 }
        ],
        title: { left: 400, top: 350, fontSize: 32 },
        gridStart: { x: 30, y: 380 },
        gridCell: { colW: 240, rowH: 180 },
        layout: { cols: 3, rows: 4 }
    },
    'wall-2': {
        name: 'Kalender Dinding 2 Lembar',
        canvasWidth: 800,
        canvasHeight: 1131,
        totalPages: 2,
        monthsPerPage: 6,
        frames: [
            { id: 'f1', left: 20, top: 20, width: 760, height: 600 }
        ],
        title: { left: 400, top: 650, fontSize: 36 },
        gridStart: { x: 30, y: 690 },
        gridCell: { colW: 240, rowH: 210 },
        layout: { cols: 3, rows: 2 }
    },
    'wall-6': {
        name: 'Kalender Dinding 6 Lembar',
        canvasWidth: 800,
        canvasHeight: 1131,
        totalPages: 6,
        monthsPerPage: 2,
        frames: [
            { id: 'f1', left: 20, top: 20, width: 760, height: 740 }
        ],
        title: { left: 400, top: 790, fontSize: 40 },
        gridStart: { x: 40, y: 840 },
        gridCell: { colW: 360, rowH: 270 },
        layout: { cols: 2, rows: 1 }
    },
    'wall-12': {
        name: 'Kalender Dinding 12 Lembar',
        canvasWidth: 800,
        canvasHeight: 1131,
        totalPages: 12,
        monthsPerPage: 1,
        frames: [
            { id: 'f1', left: 20, top: 20, width: 760, height: 500 }
        ],
        title: { left: 400, top: 550, fontSize: 44 },
        gridStart: { x: 20, y: 600 },
        gridCell: { colW: 760, rowH: 520 },
        layout: { cols: 1, rows: 1 }
    },
    'desk-landscape': {
        name: 'Kalender Meja Landscape',
        canvasWidth: 800,
        canvasHeight: 600,
        totalPages: 13, // 1 Cover + 12 Months
        monthsPerPage: 1,
        frames: [
            { id: 'f1', left: 20, top: 20, width: 360, height: 560 }
        ],
        title: { left: 590, top: 70, fontSize: 24 },
        gridStart: { x: 420, y: 120 },
        gridCell: { colW: 340, rowH: 340 },
        layout: { cols: 1, rows: 1 }
    }
};

function getTemplate(id) {
    return CALENDAR_TEMPLATES[id] || CALENDAR_TEMPLATES['wall-1'];
}

function applyTemplateLayout(templateId, canvas, monthsData, year, placedImages = {}, customPageFrames = {}, gapPercent = 5, pageIndex = 0, bgConfig = null) {
    return new Promise(async (resolve) => {
        const tpl = getTemplate(templateId);
        
        canvas.setWidth(tpl.canvasWidth);
        canvas.setHeight(tpl.canvasHeight);
        canvas.clear();

        // Utility konversi Hex ke RGBA untuk transparansi
        const hexToRgba = (hex, alpha) => {
            if (!hex || hex.length !== 7) return `rgba(255,255,255,${alpha})`;
            let r = parseInt(hex.slice(1, 3), 16),
                g = parseInt(hex.slice(3, 5), 16),
                b = parseInt(hex.slice(5, 7), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        };

        // 1. Terapkan Background Kalender
        await new Promise((resolveBg) => {
            const opacity = bgConfig ? (bgConfig.opacity !== undefined ? bgConfig.opacity : 1) : 1;
            
            // Reset background image agar tidak tertinggal jika berubah ke solid
            canvas.backgroundImage = null;

            if (!bgConfig || bgConfig.type === 'solid') {
                const color = bgConfig ? hexToRgba(bgConfig.solidColor, opacity) : '#ffffff';
                canvas.setBackgroundColor(color, resolveBg);
            } else if (bgConfig.type === 'gradient') {
                const grad = new fabric.Gradient({
                    type: 'linear',
                    coords: bgConfig.gradDir === 'vertical' 
                        ? { x1: 0, y1: 0, x2: 0, y2: canvas.height }
                        : { x1: 0, y1: 0, x2: canvas.width, y2: 0 },
                    colorStops: [
                        { offset: 0, color: hexToRgba(bgConfig.gradStart, opacity) },
                        { offset: 1, color: hexToRgba(bgConfig.gradEnd, opacity) }
                    ]
                });
                canvas.setBackgroundColor(grad, resolveBg);
            } else if (bgConfig.type === 'image' && bgConfig.imageObj) {
                // Untuk gambar, set canvas putih terlebih dahulu sebagai dasarnya jika transparan
                canvas.setBackgroundColor('#ffffff', () => {
                    fabric.Image.fromURL(bgConfig.imageObj, (img) => {
                        if (img) {
                            const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
                            img.set({
                                originX: 'center', originY: 'center',
                                left: canvas.width / 2, top: canvas.height / 2,
                                scaleX: scale, scaleY: scale,
                                opacity: opacity
                            });
                            canvas.setBackgroundImage(img, resolveBg);
                        } else {
                            resolveBg();
                        }
                    });
                });
            } else {
                canvas.setBackgroundColor('#ffffff', resolveBg);
            }
        });

        let imagesToLoad = 0;
        let imagesLoaded = 0;

        const checkFinish = () => {
            if (imagesLoaded >= imagesToLoad) {
                canvas.renderAll();
                
                // Adjust wrapper scale so canvas fits on screen
                const wrapper = document.getElementById('canvas-scroll-container');
                if (wrapper) {
                    const scale = Math.min(
                        (wrapper.clientWidth - 64) / canvas.width,
                        1
                    );
                    document.getElementById('canvas-container').style.transform = `scale(${scale})`;
                    document.getElementById('zoom-level').textContent = `${Math.round(scale * 100)}%`;
                }
                resolve();
            }
        };

        // Draw Frames (Collage)
        // If Desk Landscape Cover (page 0), we might adjust frame sizes
        let isCover = (templateId === 'desk-landscape' && pageIndex === 0);
        
        let framesToDraw = tpl.frames;
        if (isCover) {
            framesToDraw = [
                { id: 'f1', left: 20, top: 20, width: 760, height: 560 }
            ];
        }

        // Terapkan frame kustom dari Random Collage (jika ada)
        if (customPageFrames && customPageFrames[pageIndex]) {
            framesToDraw = customPageFrames[pageIndex];
        }

        framesToDraw.forEach(frame => {
            const frameKey = `page${pageIndex}_${frame.id}`;
            const photoUrl = placedImages[frameKey];

            if (photoUrl) {
                imagesToLoad++;
                fabric.Image.fromURL(photoUrl, (img) => {
                    if (img) {
                        // Fit image into frame (Cover/Contain logic)
                        const scale = Math.max(frame.width / img.width, frame.height / img.height);
                        img.set({
                            left: frame.left + frame.width/2, 
                            top: frame.top + frame.height/2,
                            originX: 'center', originY: 'center',
                            scaleX: scale, scaleY: scale,
                            clipPath: new fabric.Rect({ 
                                left: frame.left, top: frame.top, 
                                width: frame.width, height: frame.height, 
                                absolutePositioned: true 
                            }),
                            selectable: true,
                            evented: true,
                            isPhotoFrame: true,
                            frameId: frame.id
                        });
                        canvas.add(img);
                        canvas.sendToBack(img);
                    }
                    imagesLoaded++;
                    checkFinish();
                });
            } else {
                // Empty frame placeholder
                const bg = new fabric.Rect({ 
                    left: frame.left, top: frame.top, 
                    width: frame.width, height: frame.height, 
                    fill: '#f1f5f9', rx: 10, ry: 10,
                    stroke: '#cbd5e1', strokeWidth: 2, strokeDashArray: [5, 5],
                    selectable: false,
                    isPhotoFrame: true,
                    frameId: frame.id
                });
                const text = new fabric.Text('Drag & Drop\nFoto Ke Sini', { 
                    left: frame.left + frame.width/2, 
                    top: frame.top + frame.height/2, 
                    originX: 'center', originY: 'center', 
                    fill: '#94a3b8', fontSize: 20, fontFamily: 'Inter', textAlign: 'center',
                    selectable: false
                });
                canvas.add(bg, text);
            }
        });

        // Draw Title
        if (isCover) {
            const title = new fabric.IText(`KALENDER ${year}`, {
                left: 400, top: 300, originX: 'center', originY: 'center',
                fontFamily: 'Inter', fontWeight: 'bold', fontSize: 64, fill: '#ffffff',
                shadow: new fabric.Shadow({ color: 'rgba(0,0,0,0.5)', blur: 10 })
            });
            canvas.add(title);
        } else {
            const titleText = isCover ? `KALENDER TAHUN ${year}` : `KALENDER TAHUN ${year}`;
            const title = new fabric.IText(titleText, {
                left: tpl.title.left, top: tpl.title.top, originX: 'center', originY: 'center',
                fontFamily: 'Inter', fontWeight: 'bold', fontSize: tpl.title.fontSize, fill: '#1e293b'
            });
            canvas.add(title);
        }

        // Draw Grid if not cover
        if (!isCover && monthsData && monthsData.length > 0) {
            // Determine which months to draw on this page
            let startMonthIdx = 0;
            if (tpl.totalPages === 13) {
                // Desk landscape has page 0 as cover, so page 1 is month 0
                startMonthIdx = (pageIndex - 1) * tpl.monthsPerPage;
            } else {
                startMonthIdx = pageIndex * tpl.monthsPerPage;
            }
            
            const monthsToDraw = monthsData.slice(startMonthIdx, startMonthIdx + tpl.monthsPerPage);

            monthsToDraw.forEach((mData, idx) => {
                const c = idx % tpl.layout.cols;
                const r = Math.floor(idx / tpl.layout.cols);
                const mx = tpl.gridStart.x + c * tpl.gridCell.colW;
                const my = tpl.gridStart.y + r * tpl.gridCell.rowH;
                
                const scaleFact = (tpl.gridCell.colW * (1 - (gapPercent / 100))) / 240; 
                const baseWidth = 238 * scaleFact; 
                const offsetX = (tpl.gridCell.colW - baseWidth) / 2;
                const offsetY = 5; 

                const monthGroup = drawScaledMonthGrid(mx + offsetX, my + offsetY, mData.monthIndex, mData.grid, scaleFact);
                canvas.add(monthGroup);
            });
        }

        // Final check if no images were loading
        checkFinish();
    });
}

function drawScaledMonthGrid(x, y, monthIndex, grid, scaleFact = 1) {
    const objs = [];
    const monthName = window.CalUtils.getMonthName(monthIndex);
    
    // 1. Gather all non-null days to find Hijri/Javanese months and Holidays
    let firstDay = null;
    let lastDay = null;
    let holidays = [];
    let year = "";
    
    grid.forEach(week => {
        week.forEach(day => {
            if (day) {
                if (!firstDay) firstDay = day;
                lastDay = day;
                year = day.dateString.split('-')[0];
                if (day.isHoliday && day.holidayName) {
                    holidays.push({ date: day.masehi, name: day.holidayName });
                }
            }
        });
    });

    const hRange = `${firstDay.hijriDate} ${firstDay.hijriMonth.toUpperCase()} ${firstDay.hijriYear} - ${lastDay.hijriDate} ${lastDay.hijriMonth.toUpperCase()} ${lastDay.hijriYear}`;
    const jRange = `${firstDay.hijriDate} ${firstDay.javaneseMonth.toUpperCase()} ${firstDay.javaneseYear} - ${lastDay.hijriDate} ${lastDay.javaneseMonth.toUpperCase()} ${lastDay.javaneseYear}`;

    // --- TOP HEADER ---
    const headerHeight = 24 * scaleFact;
    const fullWidth = 7 * 34 * scaleFact; // approx 238
    
    // Month number box
    const numBoxW = 28 * scaleFact;
    const numBox = new fabric.Rect({
        left: 0, top: 0, width: numBoxW, height: headerHeight, fill: '#57534e'
    });
    const numText = new fabric.Text(String(monthIndex + 1).padStart(2, '0'), {
        left: numBoxW/2, top: headerHeight/2, originX: 'center', originY: 'center',
        fontFamily: 'Times New Roman', fontWeight: 'bold', fontSize: 14 * scaleFact, fill: '#ffffff'
    });
    objs.push(numBox, numText);
    
    // Middle Hijri/Java range
    const rangeBox = new fabric.Rect({
        left: numBoxW, top: 0, width: fullWidth - numBoxW, height: headerHeight, fill: '#e7e5e4'
    });
    const hText = new fabric.Text(hRange, {
        left: numBoxW + 6 * scaleFact, top: 7 * scaleFact, originY: 'center',
        fontFamily: 'Inter', fontWeight: 'bold', fontSize: 4.5 * scaleFact, fill: '#1c1917'
    });
    const jText = new fabric.Text(jRange, {
        left: numBoxW + 6 * scaleFact, top: 17 * scaleFact, originY: 'center',
        fontFamily: 'Inter', fontWeight: 'bold', fontSize: 4.5 * scaleFact, fill: '#1c1917'
    });
    objs.push(rangeBox, hText, jText);
    
    // Month Name (JANUARI)
    const mNameText = new fabric.Text(monthName.toUpperCase(), {
        left: fullWidth - 4 * scaleFact, top: headerHeight/2, originX: 'right', originY: 'center',
        fontFamily: 'Times New Roman', fontWeight: 'bold', fontSize: 16 * scaleFact, fill: '#064e3b'
    });
    objs.push(mNameText);

    // --- DAYS HEADER ---
    const days = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jum\'at', 'Sabtu'];
    const cellW = fullWidth / 7;
    const dHeaderH = 12 * scaleFact;
    const startY = headerHeight + 3 * scaleFact;
    
    days.forEach((d, i) => {
        const isAhad = i === 0;
        const box = new fabric.Rect({
            left: i * cellW, top: startY, width: cellW, height: dHeaderH,
            fill: isAhad ? '#e11d48' : '#f8fafc',
            stroke: '#cbd5e1', strokeWidth: 1 * scaleFact
        });
        const text = new fabric.Text(d, {
            left: (i * cellW) + (cellW/2), top: startY + (dHeaderH/2),
            originX: 'center', originY: 'center',
            fontFamily: 'Inter', fontSize: 6 * scaleFact,
            fill: isAhad ? '#ffffff' : '#334155'
        });
        objs.push(box, text);
    });

    // --- DATES GRID ---
    const gridStartY = startY + dHeaderH;
    const cellH = 19 * scaleFact;
    let currY = gridStartY;
    
    grid.forEach(week => {
        week.forEach((day, i) => {
            if (day) {
                const px = i * cellW;
                
                // Color Logic
                let mainColor = '#1e293b'; // Mon-Thu
                if (i === 0 || day.isHoliday) mainColor = '#e11d48'; // Sun/Holiday
                else if (i === 5) mainColor = '#16a34a'; // Fri
                else if (i === 6) mainColor = '#2563eb'; // Sat

                const cx = px + (cellW/2);
                const cy = currY + (cellH/2);
                
                // Masehi (Big center)
                const mText = new fabric.Text(String(day.masehi), {
                    left: cx, top: cy - (1 * scaleFact), originX: 'center', originY: 'center',
                    fontFamily: 'Inter', fontWeight: 'bold', fontSize: 13 * scaleFact,
                    fill: mainColor
                });
                
                // Hijri (Small top right)
                const hijriArabic = window.CalUtils.toArabicDigits(day.hijriDate);
                const hText = new fabric.Text(hijriArabic, {
                    left: px + cellW - (2 * scaleFact), top: currY + (4 * scaleFact),
                    originX: 'right', originY: 'center',
                    fontFamily: 'Inter', fontSize: 5 * scaleFact,
                    fill: '#64748b'
                });
                
                // Pasaran (Small bottom center)
                const pText = new fabric.Text(`${day.hijriDate} ${day.pasaran.toUpperCase()}`, {
                    left: cx, top: currY + cellH - (3 * scaleFact),
                    originX: 'center', originY: 'center',
                    fontFamily: 'Inter', fontSize: 4 * scaleFact,
                    fill: mainColor
                });
                
                objs.push(mText, hText, pText);
            }
        });
        currY += cellH;
    });

    // --- HOLIDAYS FOOTER ---
    let holidayY = currY + 3 * scaleFact;
    holidays.forEach(h => {
        const hText = new fabric.Text(`${h.date} ${monthName} ${year} : ${h.name}`, {
            left: 0, top: holidayY, originY: 'top',
            fontFamily: 'Inter', fontWeight: 'bold', fontSize: 4.5 * scaleFact, fill: '#e11d48'
        });
        objs.push(hText);
        holidayY += 6 * scaleFact;
    });

    return new fabric.Group(objs, { left: x, top: y });
}

function generateRandomCollage(x, y, w, h) {
    const gap = 12;
    let frames = [{ left: x, top: y, width: w, height: h }];
    
    // Tentukan jumlah bingkai acak (antara 3 hingga 10 bingkai)
    const targetCount = Math.floor(Math.random() * 8) + 3; 

    while (frames.length < targetCount) {
        // Cari area terbesar untuk dipecah
        let maxArea = -1;
        let splitIdx = -1;
        for (let i = 0; i < frames.length; i++) {
            const area = frames[i].width * frames[i].height;
            // Hanya pecah jika ukuran masih memadai
            if (area > maxArea && frames[i].width > 100 && frames[i].height > 100) {
                maxArea = area;
                splitIdx = i;
            }
        }

        if (splitIdx === -1) break; // Tidak ada yang cukup besar untuk dipecah lagi

        const f = frames[splitIdx];
        frames.splice(splitIdx, 1);

        const ratio = f.width / f.height;
        // Jika sangat lebar, potong vertikal (sehingga menjadi 2 berdampingan kiri-kanan)
        let splitVertical = false; 
        
        if (ratio > 1.3) splitVertical = true;
        else if (ratio < 0.7) splitVertical = false;
        else splitVertical = Math.random() > 0.5;

        // Tentukan titik potong secara acak (antara 35% hingga 65% area)
        const splitRatio = 0.35 + (Math.random() * 0.3);

        if (splitVertical) {
            const splitW = Math.floor((f.width - gap) * splitRatio);
            frames.push({ left: f.left, top: f.top, width: splitW, height: f.height });
            frames.push({ left: f.left + splitW + gap, top: f.top, width: f.width - splitW - gap, height: f.height });
        } else {
            const splitH = Math.floor((f.height - gap) * splitRatio);
            frames.push({ left: f.left, top: f.top, width: f.width, height: splitH });
            frames.push({ left: f.left, top: f.top + splitH + gap, width: f.width, height: f.height - splitH - gap });
        }
    }

    // Beri ID unik pada masing-masing frame
    return frames.map((fr, idx) => ({ ...fr, id: 'cf' + idx }));
}

window.TemplateManager = {
    CALENDAR_TEMPLATES,
    getTemplate,
    applyTemplateLayout,
    generateRandomCollage
};
