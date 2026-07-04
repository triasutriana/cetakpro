const { useState, useRef, useEffect } = React;

const Icon = ({ name, size = 24, className = "" }) => {
    const iconRef = useRef(null);
    useEffect(() => {
        if (iconRef.current) {
            iconRef.current.innerHTML = `<i data-lucide="${name}"></i>`;
            lucide.createIcons({
                root: iconRef.current,
                nameAttr: 'data-lucide',
                attrs: { class: className, "stroke-width": 2, width: size, height: size }
            });
        }
    }, [name, size, className]);
    return <span ref={iconRef} className="inline-flex items-center justify-center"></span>;
};

const Crop = (p) => <Icon name="crop" {...p} />;
const UploadCloud = (p) => <Icon name="upload-cloud" {...p} />;
const Download = (p) => <Icon name="download" {...p} />;
const Trash2 = (p) => <Icon name="trash-2" {...p} />;
const ChevronLeft = (p) => <Icon name="chevron-left" {...p} />;
const AlertCircle = (p) => <Icon name="alert-circle" {...p} />;

const App = () => {
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [originalSize, setOriginalSize] = useState({ w: 0, h: 0 });
    const [displayScale, setDisplayScale] = useState(1);
    
    // Extends dalam piksel asli (maks 2000)
    const [extendsPx, setExtendsPx] = useState({ top: 0, bottom: 0, left: 0, right: 0 });
    
    const [isProcessing, setIsProcessing] = useState(false);
    const [resultImage, setResultImage] = useState(null);
    const [errorMsg, setErrorMsg] = useState("");
    
    const fileInputRef = useRef(null);
    const imgRef = useRef(null);
    
    // Status Dragging
    const [dragging, setDragging] = useState(null); // 'n', 's', 'e', 'w', or null
    const dragStartRef = useRef({ x: 0, y: 0, initialExtends: {} });

    const handleFile = (file) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setErrorMsg("Harap pilih file gambar (JPG/PNG).");
            return;
        }
        
        const previewUrl = URL.createObjectURL(file);
        setImageFile(file);
        setImagePreview(previewUrl);
        setResultImage(null);
        setErrorMsg("");
        setExtendsPx({ top: 0, bottom: 0, left: 0, right: 0 });
    };

    const handleImageLoad = (e) => {
        const natW = e.target.naturalWidth;
        const natH = e.target.naturalHeight;
        setOriginalSize({ w: natW, h: natH });
        
        // Hitung skala tampilan
        const rect = e.target.getBoundingClientRect();
        setDisplayScale(natW / rect.width);
    };

    // --- Drag Logic ---
    const handlePointerDown = (e, dir) => {
        e.preventDefault();
        setDragging(dir);
        dragStartRef.current = {
            x: e.clientX,
            y: e.clientY,
            initialExtends: { ...extendsPx }
        };
    };

    useEffect(() => {
        const handlePointerMove = (e) => {
            if (!dragging) return;
            
            const dx = e.clientX - dragStartRef.current.x;
            const dy = e.clientY - dragStartRef.current.y;
            
            // Konversi pergerakan layar ke piksel asli
            const deltaPxX = Math.round(dx * displayScale);
            const deltaPxY = Math.round(dy * displayScale);
            
            let newExtends = { ...dragStartRef.current.initialExtends };
            
            if (dragging === 'n') newExtends.top = Math.max(0, Math.min(2000, newExtends.top - deltaPxY));
            if (dragging === 's') newExtends.bottom = Math.max(0, Math.min(2000, newExtends.bottom + deltaPxY));
            if (dragging === 'w') newExtends.left = Math.max(0, Math.min(2000, newExtends.left - deltaPxX));
            if (dragging === 'e') newExtends.right = Math.max(0, Math.min(2000, newExtends.right + deltaPxX));
            
            setExtendsPx(newExtends);
        };

        const handlePointerUp = () => {
            if (dragging) setDragging(null);
        };

        if (dragging) {
            window.addEventListener('mousemove', handlePointerMove);
            window.addEventListener('mouseup', handlePointerUp);
        }
        return () => {
            window.removeEventListener('mousemove', handlePointerMove);
            window.removeEventListener('mouseup', handlePointerUp);
        };
    }, [dragging, displayScale]);

    // Recalculate scale on window resize
    useEffect(() => {
        const handleResize = () => {
            if (imgRef.current && originalSize.w > 0) {
                const rect = imgRef.current.getBoundingClientRect();
                setDisplayScale(originalSize.w / rect.width);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [originalSize]);

    const executeAI = async () => {
        setErrorMsg("");
        setResultImage(null);
        
        if (!imageFile) {
            setErrorMsg("Gambar harus diunggah terlebih dahulu.");
            return;
        }

        if (extendsPx.top === 0 && extendsPx.bottom === 0 && extendsPx.left === 0 && extendsPx.right === 0) {
            setErrorMsg("Anda belum menarik bingkai pemandu untuk memperluas gambar.");
            return;
        }

        setIsProcessing(true);

        try {
            const form = new FormData();
            form.append('image_file', imageFile);
            form.append('extend_top', extendsPx.top);
            form.append('extend_bottom', extendsPx.bottom);
            form.append('extend_left', extendsPx.left);
            form.append('extend_right', extendsPx.right);

            const res = await fetch('api.php', { method: 'POST', body: form });
            
            if (!res.ok) {
                const contentType = res.headers.get("content-type");
                if (contentType && contentType.includes("application/json")) {
                    const errJson = await res.json();
                    throw new Error(errJson.error || "Gagal memperluas gambar.");
                } else {
                    throw new Error(`Gagal terhubung ke server (HTTP ${res.status}).`);
                }
            }

            const buffer = await res.arrayBuffer();
            const blob = new Blob([buffer], { type: 'image/jpeg' });
            setResultImage(URL.createObjectURL(blob));
            
        } catch (err) {
            setErrorMsg(err.message || "Terjadi kesalahan sistem.");
        } finally {
            setIsProcessing(false);
        }
    };

    // Kalkulasi tampilan bingkai (bounding box) di layar
    // Menggunakan nilai negatif margin/padding untuk menarik box keluar dari gambar
    const boxStyle = {
        top: `-${extendsPx.top / displayScale || 0}px`,
        bottom: `-${extendsPx.bottom / displayScale || 0}px`,
        left: `-${extendsPx.left / displayScale || 0}px`,
        right: `-${extendsPx.right / displayScale || 0}px`,
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white border-b px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
                <div className="flex items-center gap-4">
                    <a href="../../dashboard" className="p-2 hover:bg-gray-100 rounded-full"><ChevronLeft size={24} /></a>
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-600 text-white p-2 rounded-lg"><Crop size={20} /></div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-800">Expand Image AI</h1>
                            <p className="text-sm text-gray-500">Perluas area (Outpainting) dengan menarik bingkai biru.</p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="flex-1 p-4 md:p-8 max-w-6xl mx-auto w-full">
                {errorMsg && (
                    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-r-lg flex items-center gap-3 shadow-sm">
                        <AlertCircle size={24} className="shrink-0" /> <span className="font-medium">{errorMsg}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-8 flex flex-col gap-6">
                        {!resultImage ? (
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col min-h-[500px]">
                                {!imagePreview ? (
                                    <div 
                                        className="flex-1 border-4 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center hover:bg-gray-50 hover:border-blue-400 transition-colors cursor-pointer p-8"
                                        onDragOver={e => e.preventDefault()}
                                        onDrop={e => { e.preventDefault(); if(e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); }}
                                        onClick={() => fileInputRef.current.click()}
                                    >
                                        <div className="bg-blue-100 p-5 rounded-full mb-4 text-blue-500"><UploadCloud size={40} /></div>
                                        <h3 className="text-xl font-bold text-gray-800 mb-2">Upload Gambar Asli</h3>
                                        <p className="text-gray-500 text-center">Tarik gambar ke sini atau klik untuk memilih</p>
                                        <input type="file" ref={fileInputRef} onChange={e => handleFile(e.target.files[0])} accept="image/jpeg, image/png, image/webp" className="hidden" />
                                    </div>
                                ) : (
                                    <div className="flex-1 flex flex-col items-center justify-center relative bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
                                        
                                        {/* Area Kerja Interaktif */}
                                        <div className="relative p-16 m-auto">
                                            
                                            {/* Container Gambar */}
                                            <div className="relative inline-block select-none shadow-md">
                                                <img 
                                                    ref={imgRef}
                                                    src={imagePreview} 
                                                    onLoad={handleImageLoad}
                                                    draggable={false}
                                                    className="max-w-full max-h-[50vh] object-contain block relative z-10" 
                                                />
                                                
                                                {/* Bounding Box Interaktif */}
                                                {originalSize.w > 0 && (
                                                    <div 
                                                        className="absolute border-2 border-blue-500 z-20 checkerboard"
                                                        style={boxStyle}
                                                    >
                                                        {/* Efek transparan pada bagian tengah gambar asli agar gambar asli tetap terlihat jelas */}
                                                        <div className="absolute inset-0 z-30" style={{
                                                            top: `${extendsPx.top / displayScale}px`,
                                                            bottom: `${extendsPx.bottom / displayScale}px`,
                                                            left: `${extendsPx.left / displayScale}px`,
                                                            right: `${extendsPx.right / displayScale}px`,
                                                            backgroundColor: 'transparent',
                                                            boxShadow: '0 0 0 9999px rgba(59, 130, 246, 0.1)' // Memberi sedikit warna biru pada area perluasan
                                                        }}></div>

                                                        {/* Handles */}
                                                        <div className="resize-handle handle-n" onMouseDown={(e) => handlePointerDown(e, 'n')}></div>
                                                        <div className="resize-handle handle-s" onMouseDown={(e) => handlePointerDown(e, 's')}></div>
                                                        <div className="resize-handle handle-e" onMouseDown={(e) => handlePointerDown(e, 'e')}></div>
                                                        <div className="resize-handle handle-w" onMouseDown={(e) => handlePointerDown(e, 'w')}></div>
                                                    </div>
                                                )}
                                            </div>

                                        </div>

                                        <div className="absolute top-3 right-3 z-50">
                                            <button onClick={() => { setImageFile(null); setImagePreview(null); }} className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 shadow text-sm font-medium flex gap-2"><Trash2 size={16}/> Hapus</button>
                                        </div>
                                        
                                        <div className="absolute bottom-4 left-0 right-0 text-center text-sm font-bold text-gray-500 z-40 bg-white/80 backdrop-blur mx-auto w-max px-4 py-1 rounded-full shadow-sm">
                                            Tarik titik biru ke arah luar untuk memperluas (Max 2000px)
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
                                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2 border-b pb-4">
                                    <Crop size={20} className="text-blue-500" /> Hasil Gambar Diperluas
                                </h3>
                                <div className="bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center p-4">
                                    <img src={resultImage} className="max-w-full max-h-[60vh] shadow-sm" />
                                </div>
                                <div className="mt-6 flex justify-between items-center">
                                    <button onClick={() => { setResultImage(null); }} className="text-gray-600 font-medium hover:text-gray-900 px-4 py-2 border rounded-lg">Kembali ke Edit</button>
                                    <a href={resultImage} download="expanded-image.jpg" className="bg-blue-600 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
                                        <Download size={20} /> Unduh Hasil
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-4 flex flex-col gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-4">Detail Perluasan</h3>
                            
                            {imagePreview ? (
                                <div className="space-y-4 mb-6">
                                    <div className="bg-gray-50 p-4 rounded-xl text-sm border border-gray-100 space-y-2">
                                        <p className="flex justify-between items-center"><span className="text-gray-500">Ukuran Asli:</span> <span className="font-bold text-gray-800">{originalSize.w} x {originalSize.h} px</span></p>
                                        <div className="border-t border-gray-200 my-2 pt-2 space-y-1">
                                            <p className="flex justify-between items-center"><span className="text-gray-500">Atas (Top):</span> <span className="font-medium text-blue-600">+{extendsPx.top} px</span></p>
                                            <p className="flex justify-between items-center"><span className="text-gray-500">Bawah (Bottom):</span> <span className="font-medium text-blue-600">+{extendsPx.bottom} px</span></p>
                                            <p className="flex justify-between items-center"><span className="text-gray-500">Kiri (Left):</span> <span className="font-medium text-blue-600">+{extendsPx.left} px</span></p>
                                            <p className="flex justify-between items-center"><span className="text-gray-500">Kanan (Right):</span> <span className="font-medium text-blue-600">+{extendsPx.right} px</span></p>
                                        </div>
                                        <div className="border-t border-blue-200 bg-blue-50 -mx-4 -mb-4 mt-2 p-4 rounded-b-xl">
                                            <p className="flex justify-between items-center font-bold text-blue-800">
                                                <span>Hasil Akhir:</span> 
                                                <span>{originalSize.w + extendsPx.left + extendsPx.right} x {originalSize.h + extendsPx.top + extendsPx.bottom} px</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500 mb-6 italic">Unggah gambar terlebih dahulu.</p>
                            )}

                            {!resultImage && (
                                <button 
                                    onClick={executeAI} disabled={isProcessing || !imageFile || (extendsPx.top===0 && extendsPx.bottom===0 && extendsPx.left===0 && extendsPx.right===0)}
                                    className={`w-full py-4 rounded-xl font-bold text-white shadow-md flex justify-center items-center gap-2 transition-all ${(isProcessing || !imageFile || (extendsPx.top===0 && extendsPx.bottom===0 && extendsPx.left===0 && extendsPx.right===0)) ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                                >
                                    {isProcessing ? 'Server AI sedang melukis...' : <><Crop size={20} /> Eksekusi AI Outpainting</>}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
