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

const Eraser = (p) => <Icon name="eraser" {...p} />;
const Sparkles = (p) => <Icon name="sparkles" {...p} />;
const UploadCloud = (p) => <Icon name="upload-cloud" {...p} />;
const Download = (p) => <Icon name="download" {...p} />;
const Trash2 = (p) => <Icon name="trash-2" {...p} />;
const ChevronLeft = (p) => <Icon name="chevron-left" {...p} />;
const AlertCircle = (p) => <Icon name="alert-circle" {...p} />;

const App = () => {
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [resultImage, setResultImage] = useState(null);
    const [errorMsg, setErrorMsg] = useState("");
    
    // Masking states
    const canvasRef = useRef(null);
    const imageRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [brushSize, setBrushSize] = useState(30);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (imagePreview && canvasRef.current && imageRef.current) {
            const img = imageRef.current;
            const canvas = canvasRef.current;
            img.onload = () => {
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = 'black';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            };
            if (img.complete && img.naturalWidth > 0) img.onload();
        }
    }, [imagePreview]);

    const handleFile = (file) => {
        if (!file.type.startsWith('image/')) {
            setErrorMsg("Harap pilih file gambar (JPG/PNG).");
            return;
        }
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        setResultImage(null);
        setErrorMsg("");
    };

    const getCoordinates = (e) => {
        if (!canvasRef.current || !imageRef.current) return null;
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        
        let clientX = e.clientX;
        let clientY = e.clientY;
        if (e.touches && e.touches.length > 0) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        }
        return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
    };

    const startDrawing = (e) => {
        const coords = getCoordinates(e);
        if (!coords) return;
        setIsDrawing(true);
        const ctx = canvasRef.current.getContext('2d');
        ctx.beginPath();
        ctx.moveTo(coords.x, coords.y);
        ctx.fillStyle = 'white';
        ctx.arc(coords.x, coords.y, brushSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(coords.x, coords.y);
    };

    const draw = (e) => {
        if (!isDrawing) return;
        const coords = getCoordinates(e);
        if (!coords) return;
        const ctx = canvasRef.current.getContext('2d');
        ctx.lineTo(coords.x, coords.y);
        ctx.strokeStyle = 'white';
        ctx.lineWidth = brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
    };

    const executeAI = async () => {
        setErrorMsg("");
        setResultImage(null);
        setIsProcessing(true);

        try {
            if (!imageFile) throw new Error("Gambar harus diunggah terlebih dahulu.");
            
            const ctx = canvasRef.current.getContext('2d');
            const imgData = ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height).data;
            let hasWhite = false;
            for (let i = 0; i < imgData.length; i += 4) {
                if (imgData[i] > 0 || imgData[i+1] > 0 || imgData[i+2] > 0) { hasWhite = true; break; }
            }
            if (!hasWhite) throw new Error("Tolong arsir / coret objek yang ingin dihapus pada gambar.");
            
            const form = new FormData();
            form.append('image_file', imageFile);
            
            const maskBlob = await new Promise(resolve => canvasRef.current.toBlob(resolve, 'image/png'));
            form.append('mask_file', maskBlob, 'mask.png');

            const response = await fetch('api.php', { method: 'POST', body: form });
            
            if (!response.ok) {
                const contentType = response.headers.get("content-type");
                if (contentType && contentType.includes("application/json")) {
                    const errJson = await response.json();
                    throw new Error(errJson.error || "Gagal memproses gambar.");
                } else {
                    throw new Error("Gagal terhubung ke server.");
                }
            }

            const buffer = await response.arrayBuffer();
            const blob = new Blob([buffer], { type: 'image/jpeg' });
            setResultImage(URL.createObjectURL(blob));
            
        } catch (err) {
            setErrorMsg(err.message || "Terjadi kesalahan.");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white border-b px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
                <div className="flex items-center gap-4">
                    <a href="../../dashboard" className="p-2 hover:bg-gray-100 rounded-full"><ChevronLeft size={24} /></a>
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-500 text-white p-2 rounded-lg"><Eraser size={20} /></div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-800">Clean Object AI</h1>
                            <p className="text-sm text-gray-500">Hapus objek pada gambar secara otomatis.</p>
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
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col min-h-[400px]">
                                {!imagePreview ? (
                                    <div 
                                        className="flex-1 border-4 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center hover:bg-gray-50 hover:border-indigo-400 transition-colors cursor-pointer p-8"
                                        onDragOver={e => e.preventDefault()}
                                        onDrop={e => { e.preventDefault(); if(e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); }}
                                        onClick={() => fileInputRef.current.click()}
                                    >
                                        <div className="bg-indigo-100 p-5 rounded-full mb-4 text-indigo-500"><UploadCloud size={40} /></div>
                                        <h3 className="text-xl font-bold text-gray-800 mb-2">Upload Gambar</h3>
                                        <p className="text-gray-500 text-center">Klik atau Drag & Drop gambar kesini</p>
                                        <input type="file" ref={fileInputRef} onChange={e => handleFile(e.target.files[0])} accept="image/*" className="hidden" />
                                    </div>
                                ) : (
                                    <div className="flex-1 flex flex-col items-center justify-center relative bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
                                        <div className="relative inline-block max-w-full max-h-[60vh]">
                                            <img ref={imageRef} src={imagePreview} className="max-w-full max-h-[60vh] object-contain pointer-events-none block" />
                                            <canvas
                                                ref={canvasRef}
                                                onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={() => setIsDrawing(false)} onMouseOut={() => setIsDrawing(false)}
                                                onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={() => setIsDrawing(false)}
                                                className="absolute top-0 left-0 w-full h-full cursor-crosshair opacity-60 mix-blend-screen"
                                                style={{ touchAction: 'none' }}
                                            />
                                        </div>
                                        <div className="absolute top-3 right-3 flex gap-2">
                                            <button onClick={() => {
                                                const ctx = canvasRef.current.getContext('2d');
                                                ctx.fillStyle = 'black'; ctx.fillRect(0,0, canvasRef.current.width, canvasRef.current.height);
                                            }} className="bg-gray-800 text-white p-2 rounded-lg hover:bg-gray-700 shadow text-sm font-medium flex gap-2"><Eraser size={16}/> Reset</button>
                                            <button onClick={() => { setImageFile(null); setImagePreview(null); }} className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 shadow text-sm font-medium flex gap-2"><Trash2 size={16}/> Ganti</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
                                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><Sparkles size={20} className="text-indigo-500" /> Hasil Akhir</h3>
                                <div className="bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center p-4">
                                    <img src={resultImage} className="max-w-full max-h-[60vh] shadow-sm" />
                                </div>
                                <div className="mt-6 flex justify-between items-center">
                                    <button onClick={() => setResultImage(null)} className="text-gray-600 font-medium hover:text-gray-900 px-4 py-2 flex items-center gap-2">Coba Lagi</button>
                                    <a href={resultImage} download={`clean-object-${Date.now()}.jpg`} className="bg-indigo-600 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:bg-indigo-700 transition-colors flex items-center gap-2">
                                        <Download size={20} /> Download
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-4 flex flex-col gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-4">Pengaturan</h3>
                            
                            {imagePreview && (
                                <div className="mb-6 bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                                    <p className="text-sm text-indigo-800 mb-3 font-medium">1. Arsir / warnai objek yang ingin dihapus pada gambar.</p>
                                    <label className="block text-sm font-bold text-indigo-900 mb-2">Ukuran Kuas: {brushSize}px</label>
                                    <input type="range" min="5" max="100" value={brushSize} onChange={(e) => setBrushSize(e.target.value)} className="w-full" />
                                </div>
                            )}

                            {!resultImage && (
                                <button 
                                    onClick={executeAI} disabled={isProcessing || !imageFile}
                                    className={`w-full py-4 rounded-xl font-bold text-white shadow-md flex justify-center items-center gap-2 transition-all ${isProcessing || !imageFile ? 'bg-gray-400' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                                >
                                    {isProcessing ? 'Memproses AI...' : <><Sparkles size={20} /> Eksekusi AI</>}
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
