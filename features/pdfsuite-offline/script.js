const { useState, useRef, useEffect } = React;
        
        // Lucide React Wrapper
        const Icon = ({ name, size = 24, className = "" }) => {
            const iconRef = useRef(null);
            useEffect(() => {
                if (iconRef.current) {
                    iconRef.current.innerHTML = `<i data-lucide="${name}"></i>`;
                    lucide.createIcons({
                        root: iconRef.current,
                        nameAttr: 'data-lucide',
                        attrs: {
                            class: className,
                            "stroke-width": 2,
                            width: size,
                            height: size
                        }
                    });
                }
            }, [name, size, className]);
            return <span ref={iconRef} className="inline-flex items-center justify-center"></span>;
        };

        const FileText = (p) => <Icon name="file-text" {...p} />;
        const ImageIcon = (p) => <Icon name="image" {...p} />;
        const Scissors = (p) => <Icon name="scissors" {...p} />;
        const Layers = (p) => <Icon name="layers" {...p} />;
        const ArrowRight = (p) => <Icon name="arrow-right" {...p} />;
        const UploadCloud = (p) => <Icon name="upload-cloud" {...p} />;
        const Trash2 = (p) => <Icon name="trash-2" {...p} />;
        const Download = (p) => <Icon name="download" {...p} />;
        const Settings = (p) => <Icon name="settings" {...p} />;
        const ChevronLeft = (p) => <Icon name="chevron-left" {...p} />;
        const X = (p) => <Icon name="x" {...p} />;
        const ShieldCheck = (p) => <Icon name="shield-check" {...p} />;
        const Zap = (p) => <Icon name="zap" {...p} />;
        const Lock = (p) => <Icon name="lock" {...p} />;
        const RotateCw = (p) => <Icon name="rotate-cw" {...p} />;
        const ArrowUp = (p) => <Icon name="arrow-up" {...p} />;
        const ArrowDown = (p) => <Icon name="arrow-down" {...p} />;
        const AlertCircle = (p) => <Icon name="alert-circle" {...p} />;
        const Loader2 = (p) => <Icon name="loader-2" {...p} className={`animate-spin ${p.className || ''}`} />;
        const CheckCircle = (p) => <Icon name="check-circle" {...p} />;
        const Check = (p) => <Icon name="check" {...p} />;
const TOOLS = [
  {
    id: 'image-to-pdf',
    title: 'Image to PDF',
    description: 'Convert JPG, PNG, or SVG images to PDF document. Easily adjust orientation and margins.',
    icon: ImageIcon,
    color: 'bg-blue-500',
    hoverColor: 'hover:bg-blue-600',
    active: true
  },
  {
    id: 'merge-pdf',
    title: 'Merge PDF',
    description: 'Menggabungkan beberapa file PDF menjadi satu file secara berurutan.',
    icon: Layers,
    color: 'bg-red-500',
    hoverColor: 'hover:bg-red-600',
    active: true
  },
  {
    id: 'split-pdf',
    title: 'Split PDF',
    description: 'Memecah atau mengambil rentang halaman tertentu dari sebuah PDF.',
    icon: Scissors,
    color: 'bg-orange-500',
    hoverColor: 'hover:bg-orange-600',
    active: true
  },
  {
    id: 'delete-pages',
    title: 'Hapus Halaman',
    description: 'Memilih dan membuang halaman yang tidak diperlukan dari dokumen PDF.',
    icon: Trash2,
    color: 'bg-pink-500',
    hoverColor: 'hover:bg-pink-600',
    active: true
  },
  {
    id: 'rotate-pdf',
    title: 'Rotate PDF',
    description: 'Memutar orientasi halaman (90, 180, atau 270 derajat) yang terbalik.',
    icon: RotateCw,
    color: 'bg-purple-500',
    hoverColor: 'hover:bg-purple-600',
    active: true
  },
  {
    id: 'watermark-pdf',
    title: 'Add Watermark',
    description: 'Menambahkan teks watermark (seperti "RAHASIA") secara melintang di setiap halaman dokumen.',
    icon: ShieldCheck,
    color: 'bg-indigo-500',
    hoverColor: 'hover:bg-indigo-600',
    active: true
  },
  {
    id: 'pdf-to-image',
    title: 'PDF to Image',
    description: 'Convert each PDF page into a high-quality JPG image.',
    icon: FileText,
    color: 'bg-green-500',
    hoverColor: 'hover:bg-green-600',
    active: true
  }
];

const downloadBlob = (data, filename, type) => {
  const blob = new Blob([data], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const ImageToPdfTool = ({ onBack }) => {
  const [images, setImages] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [draggedItemIndex, setDraggedItemIndex] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [settings, setSettings] = useState({
    orientation: 'p', 
    format: 'a4',
    margin: 0 
  });
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!window.jspdf) {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => { setIsDragging(false); };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
    processFiles(files);
  };
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files).filter(file => file.type.startsWith('image/'));
    processFiles(files);
    e.target.value = null;
  };

  const processFiles = (files) => {
    setErrorMsg("");
    const newImages = files.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          resolve({ id: Math.random().toString(36).substr(2, 9), file: file, preview: e.target.result, name: file.name });
        };
        reader.readAsDataURL(file);
      });
    });
    Promise.all(newImages).then(results => setImages(prev => [...prev, ...results]));
  };

  const removeImage = (idToRemove) => setImages(images.filter(img => img.id !== idToRemove));

  const generatePDF = async () => {
    if (images.length === 0 || !window.jspdf) return;
    setIsGenerating(true);
    setErrorMsg("");

    try {
      const { jsPDF } = window.jspdf;
      const m = Number(settings.margin);
      let pdf;

      for (let i = 0; i < images.length; i++) {
        const imgData = images[i].preview;
        const imgProps = await new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve({ width: img.width, height: img.height });
          img.src = imgData;
        });

        let finalWidth, finalHeight, xOffset, yOffset, pageWidth, pageHeight, pageOrientation;

        if (settings.format === 'fit') {
          // Convert px to mm (approx 96 DPI -> 1px = 0.264583 mm)
          const imgMmWidth = imgProps.width * 0.264583;
          const imgMmHeight = imgProps.height * 0.264583;
          
          pageWidth = imgMmWidth + (m * 2);
          pageHeight = imgMmHeight + (m * 2);
          pageOrientation = pageWidth > pageHeight ? 'landscape' : 'portrait';
          
          finalWidth = imgMmWidth;
          finalHeight = imgMmHeight;
          xOffset = m;
          yOffset = m;
          
          if (i === 0) {
            pdf = new jsPDF({ orientation: pageOrientation, unit: 'mm', format: [pageWidth, pageHeight] });
          } else {
            pdf.addPage([pageWidth, pageHeight], pageOrientation);
          }
        } else {
          if (i === 0) {
            pdf = new jsPDF({ orientation: settings.orientation, unit: 'mm', format: settings.format });
          } else {
            pdf.addPage(settings.format, settings.orientation);
          }

          pageWidth = pdf.internal.pageSize.getWidth();
          pageHeight = pdf.internal.pageSize.getHeight();
          const maxWidth = pageWidth - (m * 2);
          const maxHeight = pageHeight - (m * 2);

          const imgRatio = imgProps.width / imgProps.height;
          const pageRatio = maxWidth / maxHeight;

          if (imgRatio > pageRatio) {
            finalWidth = maxWidth;
            finalHeight = maxWidth / imgRatio;
          } else {
            finalHeight = maxHeight;
            finalWidth = maxHeight * imgRatio;
          }

          xOffset = m + (maxWidth - finalWidth) / 2;
          yOffset = m + (maxHeight - finalHeight) / 2;
        }

        pdf.addImage(imgData, 'JPEG', xOffset, yOffset, finalWidth, finalHeight);
      }
      pdf.save('images-converted.pdf');
    } catch (error) {
      console.error("Error generating PDF:", error);
      setErrorMsg("Gagal memproses PDF. Pastikan format gambar didukung.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 min-h-screen">
      <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between sticky top-0 z-10 gap-4 sm:gap-0">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><ChevronLeft size={24} className="text-gray-600" /></button>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Image to PDF</h2>
            <p className="text-sm text-gray-500">Konversi gambar menjadi PDF</p>
          </div>
        </div>
        {images.length > 0 && (
          <button onClick={generatePDF} disabled={isGenerating} className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-white shadow-md transition-all ${isGenerating ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}>
            {isGenerating ? 'Converting...' : 'Convert to PDF'}
            {!isGenerating && <ArrowRight size={20} />}
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 m-4 rounded flex items-center gap-2">
          <AlertCircle size={20}/> {errorMsg}
        </div>
      )}

      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
        <div className="flex-1 p-6 overflow-y-auto relative">
          <input type="file" ref={fileInputRef} onChange={handleFileSelect} multiple accept="image/jpeg, image/png, image/svg+xml" className="hidden" />
          
          {images.length === 0 ? (
            <div className={`h-full min-h-[400px] border-4 border-dashed rounded-2xl flex flex-col items-center justify-center transition-colors ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white hover:border-blue-400 hover:bg-gray-50'}`} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
              <div className="bg-blue-100 p-6 rounded-full mb-6"><UploadCloud size={48} className="text-blue-600" /></div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Pilih Gambar</h3>
              <p className="text-gray-500 mb-8">atau drag & drop di sini</p>
              <button onClick={() => fileInputRef.current.click()} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-10 rounded-xl shadow-lg transition-transform transform hover:scale-105">Pilih File</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
              {images.map((img, index) => (
                <div 
                  key={img.id} 
                  draggable={true}
                  onDragStart={(e) => {
                    setDraggedItemIndex(index);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggedItemIndex === null || draggedItemIndex === index) return;
                    const newImages = [...images];
                    const draggedItem = newImages[draggedItemIndex];
                    newImages.splice(draggedItemIndex, 1);
                    newImages.splice(index, 0, draggedItem);
                    setImages(newImages);
                    setDraggedItemIndex(null);
                  }}
                  onDragEnd={() => setDraggedItemIndex(null)}
                  className={`relative group bg-white rounded-lg shadow-sm border ${draggedItemIndex === index ? 'opacity-50 border-blue-500' : 'border-gray-200'} aspect-square flex flex-col items-center justify-center overflow-hidden hover:shadow-md transition-all cursor-move`}
                >
                  <img src={img.preview} alt={img.name} className="max-h-full max-w-full object-contain p-2 pointer-events-none" />
                  <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                    <div className="flex justify-end">
                      <button onClick={() => removeImage(img.id)} className="p-1.5 bg-red-500 text-white rounded-md hover:bg-red-600"><Trash2 size={16} /></button>
                    </div>
                    <div className="flex justify-between items-center text-white text-xs truncate bg-black bg-opacity-60 rounded p-1">
                      <span className="truncate max-w-[70%]">{img.name}</span>
                      <span className="font-bold">{index + 1}</span>
                    </div>
                  </div>
                </div>
              ))}
              <div onClick={() => fileInputRef.current.click()} className="border-2 border-dashed border-gray-300 rounded-lg aspect-square flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 hover:border-blue-400 transition-all">
                <div className="bg-gray-100 p-3 rounded-full mb-2"><UploadCloud size={24} className="text-gray-500" /></div>
                <span className="text-sm font-medium text-gray-600">Tambah lagi</span>
              </div>
            </div>
          )}
        </div>

        {images.length > 0 && (
          <div className="w-full lg:w-80 bg-white border-l border-gray-200 flex flex-col flex-shrink-0">
            <div className="p-4 border-b border-gray-200 flex items-center gap-2">
              <Settings size={20} className="text-gray-600" />
              <h3 className="font-bold text-gray-800">Pengaturan PDF</h3>
            </div>
            <div className="p-6 space-y-6 overflow-y-auto">
              <div className={settings.format === 'fit' ? 'opacity-50 pointer-events-none' : ''}>
                <label className="block text-sm font-medium text-gray-700 mb-2">Orientasi Halaman</label>
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <button onClick={() => setSettings({...settings, orientation: 'p'})} className={`flex-1 py-2 px-3 text-sm rounded-md transition-colors ${settings.orientation === 'p' ? 'bg-white shadow-sm font-bold text-blue-600' : 'text-gray-600 hover:bg-gray-200'}`}>Portrait</button>
                  <button onClick={() => setSettings({...settings, orientation: 'l'})} className={`flex-1 py-2 px-3 text-sm rounded-md transition-colors ${settings.orientation === 'l' ? 'bg-white shadow-sm font-bold text-blue-600' : 'text-gray-600 hover:bg-gray-200'}`}>Landscape</button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ukuran Halaman</label>
                <select value={settings.format} onChange={(e) => setSettings({...settings, format: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2.5 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="a4">A4 (Standard)</option>
                  <option value="letter">US Letter</option>
                  <option value="a3">A3</option>
                  <option value="fit">Sesuai Ukuran Gambar (Fit to Image)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Margin (mm)</label>
                <div className="flex items-center gap-4">
                  <input type="range" min="0" max="50" value={settings.margin} onChange={(e) => setSettings({...settings, margin: e.target.value})} className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
                  <span className="text-sm font-bold w-8 text-right">{settings.margin}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const PdfModifierTool = ({ tool, onBack }) => {
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [settings, setSettings] = useState({
    rotation: 90, // For rotate
    watermarkText: 'SANGAT RAHASIA',
    watermarkColor: '#000000',
    watermarkOpacity: 30,
    imageScale: 2, // For PDF to Image (1, 2, 3)
    imageFormat: 'jpeg' // For PDF to Image ('jpeg', 'png')
  });
  const [draggedFileIndex, setDraggedFileIndex] = useState(null);
  
  // New States for Thumbnails and Selection
  const [thumbnails, setThumbnails] = useState([]);
  const [isLoadingPreviews, setIsLoadingPreviews] = useState(false);
  const [selectedPages, setSelectedPages] = useState(new Set());
  
  const fileInputRef = useRef(null);

  const isMultiFile = tool.id === 'merge-pdf';
  const needsPreview = tool.id === 'split-pdf' || tool.id === 'delete-pages' || tool.id === 'pdf-to-image';

  // Load libraries dynamically
  useEffect(() => {
    // Load pdf-lib for manipulation
    if (!window.PDFLib) {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
      script.async = true;
      document.body.appendChild(script);
    }
    // Load pdf.js for visual rendering unconditionally
    if (!window.pdfjsLib) {
      const scriptPdfJs = document.createElement('script');
      scriptPdfJs.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      scriptPdfJs.async = true;
      scriptPdfJs.onload = () => {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      };
      document.body.appendChild(scriptPdfJs);
    }
  }, []);

  const generateThumbnails = async (fileBuffer) => {
    if (!window.pdfjsLib) return;
    setIsLoadingPreviews(true);
    try {
      const pdf = await window.pdfjsLib.getDocument({ data: fileBuffer }).promise;
      const numPages = pdf.numPages;
      const newThumbs = [];
      
      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 0.5 }); // Scale down for speed & memory
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        
        await page.render({ canvasContext: ctx, viewport }).promise;
        newThumbs.push({
          pageIndex: i - 1, // 0-based for pdf-lib compatibility
          src: canvas.toDataURL('image/jpeg', 0.8)
        });
      }
      setThumbnails(newThumbs);
      setSelectedPages(new Set()); // Reset selection
    } catch (e) {
      console.error("Error generating thumbnails:", e);
      setErrorMsg("Gagal memuat pratinjau halaman visual.");
    } finally {
      setIsLoadingPreviews(false);
    }
  };

  const processSelectedFiles = async (selectedFiles) => {
    setErrorMsg("");
    if (!window.PDFLib || (!window.pdfjsLib)) {
      setErrorMsg("Library sedang dimuat. Harap tunggu 1-2 detik lalu coba lagi.");
      return;
    }
    
    setIsProcessing(true);
    try {
      const { PDFDocument } = window.PDFLib;
      const newFiles = [];

      for (const file of selectedFiles) {
        const arrayBuffer = await file.arrayBuffer();
        try {
          const pdfDoc = await PDFDocument.load(arrayBuffer);
          const pageCount = pdfDoc.getPageCount();
          let thumbSrc = null;
          if (isMultiFile && window.pdfjsLib) {
            try {
              const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer.slice(0) }).promise;
              const page = await pdf.getPage(1);
              const viewport = page.getViewport({ scale: 0.2 });
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d');
              canvas.width = viewport.width;
              canvas.height = viewport.height;
              await page.render({ canvasContext: ctx, viewport }).promise;
              thumbSrc = canvas.toDataURL('image/jpeg', 0.8);
            } catch (e) { console.error(e); }
          }

          newFiles.push({
            id: Math.random().toString(36).substr(2, 9),
            file: file,
            name: file.name,
            size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
            pageCount: pageCount,
            buffer: arrayBuffer,
            thumbSrc: thumbSrc
          });
          
          if (needsPreview && newFiles.length === 1) {
             generateThumbnails(arrayBuffer.slice(0));
          }
        } catch (e) {
          setErrorMsg(`File ${file.name} rusak atau terkunci password.`);
        }
      }

      if (isMultiFile) {
        setFiles(prev => [...prev, ...newFiles]);
      } else {
        setFiles(newFiles.slice(0, 1)); 
      }
    } catch (e) {
      setErrorMsg("Gagal membaca file PDF.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files).filter(file => file.type === 'application/pdf');
    processSelectedFiles(selectedFiles);
    e.target.value = null;
  };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const selectedFiles = Array.from(e.dataTransfer.files).filter(file => file.type === 'application/pdf');
    processSelectedFiles(selectedFiles);
  };

  const moveFile = (index, direction) => {
    const newFiles = [...files];
    if (direction === 'up' && index > 0) {
      [newFiles[index - 1], newFiles[index]] = [newFiles[index], newFiles[index - 1]];
    } else if (direction === 'down' && index < newFiles.length - 1) {
      [newFiles[index], newFiles[index + 1]] = [newFiles[index + 1], newFiles[index]];
    }
    setFiles(newFiles);
  };

  const removeFile = (idToRemove) => {
    setFiles(files.filter(f => f.id !== idToRemove));
    if (!isMultiFile) setThumbnails([]);
  };

  const togglePage = (index) => {
    setSelectedPages(prev => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const selectAll = () => setSelectedPages(new Set(thumbnails.map(t => t.pageIndex)));
  const clearSelection = () => setSelectedPages(new Set());

  const executeAction = async () => {
    if (files.length === 0 || !window.PDFLib) return;
    setIsProcessing(true);
    setErrorMsg("");

    try {
      const { PDFDocument, degrees } = window.PDFLib;
      let finalPdfBytes;

      if (tool.id === 'merge-pdf') {
        const mergedPdf = await PDFDocument.create();
        for (const f of files) {
          const pdf = await PDFDocument.load(f.buffer);
          const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
          copiedPages.forEach((page) => mergedPdf.addPage(page));
        }
        finalPdfBytes = await mergedPdf.save();
      } 
      else if (tool.id === 'split-pdf') {
        if (selectedPages.size === 0) throw new Error("Pilih setidaknya satu halaman untuk diekstrak.");
        const f = files[0];
        const sourcePdf = await PDFDocument.load(f.buffer);
        const pagesToKeep = Array.from(selectedPages).sort((a, b) => a - b);
        
        const newPdf = await PDFDocument.create();
        const copiedPages = await newPdf.copyPages(sourcePdf, pagesToKeep);
        copiedPages.forEach((page) => newPdf.addPage(page));
        finalPdfBytes = await newPdf.save();
      }
      else if (tool.id === 'delete-pages') {
        if (selectedPages.size === 0) throw new Error("Pilih setidaknya satu halaman untuk dihapus.");
        const f = files[0];
        const sourcePdf = await PDFDocument.load(f.buffer);
        const maxPages = sourcePdf.getPageCount();
        
        const pagesToKeep = [];
        for (let i = 0; i < maxPages; i++) {
          if (!selectedPages.has(i)) pagesToKeep.push(i);
        }

        if (pagesToKeep.length === 0) throw new Error("Anda tidak bisa menghapus semua halaman. Sisakan setidaknya satu.");

        const newPdf = await PDFDocument.create();
        const copiedPages = await newPdf.copyPages(sourcePdf, pagesToKeep);
        copiedPages.forEach((page) => newPdf.addPage(page));
        finalPdfBytes = await newPdf.save();
      }
      else if (tool.id === 'pdf-to-image') {
        if (!window.JSZip) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
          });
        }
        
        const zip = new window.JSZip();
        const f = files[0];
        
        // Use PDF.js to render pages
        const pdf = await window.pdfjsLib.getDocument({ data: f.buffer.slice(0) }).promise;
        const numPages = pdf.numPages;
        
        let pagesToConvert = [];
        if (selectedPages.size > 0) {
          pagesToConvert = Array.from(selectedPages).map(idx => idx + 1); // 1-based index
        } else {
          for (let i = 1; i <= numPages; i++) pagesToConvert.push(i);
        }
        
        for (const i of pagesToConvert) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: settings.imageScale }); // Use settings
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          
          await page.render({ canvasContext: ctx, viewport }).promise;
          const mimeType = settings.imageFormat === 'png' ? 'image/png' : 'image/jpeg';
          const dataUrl = canvas.toDataURL(mimeType, 0.95);
          const base64Data = dataUrl.replace(/^data:image\/(png|jpeg);base64,/, "");
          const ext = settings.imageFormat === 'png' ? 'png' : 'jpg';
          zip.file(`${f.name.replace('.pdf', '')}_page-${i}.${ext}`, base64Data, {base64: true});
        }
        
        const zipContent = await zip.generateAsync({type:"uint8array"});
        downloadBlob(zipContent, `${f.name.replace('.pdf', '')}_images.zip`, 'application/zip');
        setIsProcessing(false);
        return; // Early return since we already downloaded the zip
      }
      else if (tool.id === 'rotate-pdf') {
        const f = files[0];
        const pdfDoc = await PDFDocument.load(f.buffer);
        const pages = pdfDoc.getPages();
        pages.forEach((page) => {
          const currentRotation = page.getRotation().angle;
          page.setRotation(degrees(currentRotation + settings.rotation));
        });
        finalPdfBytes = await pdfDoc.save();
      }
      else if (tool.id === 'watermark-pdf') {
        const f = files[0];
        const pdfDoc = await PDFDocument.load(f.buffer);
        const pages = pdfDoc.getPages();
        const font = await pdfDoc.embedFont(window.PDFLib.StandardFonts.HelveticaBold);
        
        const hexToRgb = (hex) => {
          const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
          return result ? {
            r: parseInt(result[1], 16) / 255,
            g: parseInt(result[2], 16) / 255,
            b: parseInt(result[3], 16) / 255
          } : { r: 0, g: 0, b: 0 };
        };
        const colorRgb = hexToRgb(settings.watermarkColor);
        const { rgb } = window.PDFLib;
        
        pages.forEach((page) => {
          const { width, height } = page.getSize();
          const text = settings.watermarkText || 'WATERMARK';
          const fontSize = 60;
          const textWidth = font.widthOfTextAtSize(text, fontSize);
          const textHeight = font.heightAtSize(fontSize);
          
          const x = width / 2 - (textWidth / 2) * 0.7071 + (textHeight / 2) * 0.7071;
          const y = height / 2 - (textWidth / 2) * 0.7071 - (textHeight / 2) * 0.7071;
          
          page.drawText(text, {
            x: x,
            y: y,
            size: fontSize,
            font: font,
            color: rgb(colorRgb.r, colorRgb.g, colorRgb.b),
            opacity: settings.watermarkOpacity / 100,
            rotate: degrees(45),
          });
        });
        finalPdfBytes = await pdfDoc.save();
      }

      downloadBlob(finalPdfBytes, `modified-${tool.id}.pdf`, 'application/pdf');
    } catch (error) {
      console.error(error);
      setErrorMsg(error.message || "Terjadi kesalahan saat memproses PDF.");
    } finally {
      setIsProcessing(false);
    }
  };

  const ToolIcon = tool.icon;

  return (
    <div className="flex flex-col h-full bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between sticky top-0 z-10 gap-4 sm:gap-0">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><ChevronLeft size={24} className="text-gray-600" /></button>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg text-white ${tool.color}`}>
              <ToolIcon size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">{tool.title}</h2>
              <p className="text-sm text-gray-500">{tool.description}</p>
            </div>
          </div>
        </div>
        {files.length > 0 && (
          <button 
            onClick={executeAction} 
            disabled={isProcessing} 
            className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-white shadow-md transition-all ${isProcessing ? 'bg-gray-400 cursor-not-allowed' : `${tool.color} ${tool.hoverColor}`}`}
          >
            {isProcessing ? 'Processing...' : 'Eksekusi PDF'}
            {!isProcessing && <ArrowRight size={20} />}
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 m-4 rounded flex items-center gap-2">
          <AlertCircle size={20}/> {errorMsg}
        </div>
      )}

      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
        {/* Workspace */}
        <div className="flex-1 p-6 overflow-y-auto relative">
          <input type="file" ref={fileInputRef} onChange={handleFileSelect} multiple={isMultiFile} accept="application/pdf" className="hidden" />
          
          {files.length === 0 ? (
            <div 
              className={`h-full min-h-[400px] border-4 border-dashed rounded-2xl flex flex-col items-center justify-center transition-colors ${isDragging ? `border-${tool.color.split('-')[1]}-500 bg-gray-100` : 'border-gray-300 bg-white hover:border-gray-400'}`} 
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }} 
              onDragLeave={() => setIsDragging(false)} 
              onDrop={handleDrop}
            >
              <div className={`${tool.color} bg-opacity-10 p-6 rounded-full mb-6`}>
                <UploadCloud size={48} className={tool.color.replace('bg-', 'text-')} />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Pilih File PDF</h3>
              <p className="text-gray-500 mb-8">{isMultiFile ? 'Pilih beberapa file atau drag & drop di sini' : 'Pilih satu file atau drag & drop di sini'}</p>
              <button onClick={() => fileInputRef.current.click()} className={`${tool.color} hover:brightness-110 text-white font-bold py-4 px-10 rounded-xl shadow-lg transition-transform transform hover:scale-105`}>
                Pilih Dokumen
              </button>
            </div>
          ) : (
            <div className={`mx-auto ${needsPreview ? 'w-full' : 'max-w-4xl mt-6'}`}>
              
              {/* Common File Header for single file tools */}
              {!isMultiFile && (
                <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between shadow-sm mb-6">
                   <div className="flex items-center gap-4">
                     <div className={`${tool.color} p-3 rounded-lg text-white`}>
                       <FileText size={24} />
                     </div>
                     <div>
                       <h4 className="font-bold text-gray-800">{files[0].name}</h4>
                       <p className="text-sm text-gray-500">{files[0].pageCount} Halaman • {files[0].size}</p>
                     </div>
                   </div>
                   <button onClick={() => removeFile(files[0].id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                     <Trash2 size={20} />
                   </button>
                </div>
              )}

              {/* Rendering logic based on tool type */}
              {needsPreview ? (
                 <div className="w-full">
                    {isLoadingPreviews ? (
                      <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                        <Loader2 size={48} className="animate-spin mb-4 text-blue-500" />
                        <p className="font-medium text-lg">Memuat pratinjau halaman...</p>
                        <p className="text-sm">Ini memakan waktu beberapa detik untuk file besar.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                        {thumbnails.map((t) => {
                          const isSelected = selectedPages.has(t.pageIndex);
                          const selectionColor = tool.id === 'delete-pages' ? 'border-pink-500 bg-pink-50' : (tool.id === 'pdf-to-image' ? 'border-green-500 bg-green-50' : 'border-orange-500 bg-orange-50');
                          const checkColor = tool.id === 'delete-pages' ? 'bg-pink-500' : (tool.id === 'pdf-to-image' ? 'bg-green-500' : 'bg-orange-500');
                          
                          return (
                            <div 
                              key={t.pageIndex} 
                              onClick={() => togglePage(t.pageIndex)}
                              className={`relative cursor-pointer bg-white rounded-lg overflow-hidden transition-all duration-200 shadow-sm hover:shadow-md border-[3px] ${isSelected ? selectionColor : 'border-transparent hover:border-gray-300'}`}
                            >
                              <div className="p-2">
                                <img src={t.src} alt={`Page ${t.pageIndex + 1}`} className="w-full h-auto object-contain bg-gray-100 rounded" />
                              </div>
                              <div className="text-center py-2 bg-gray-50 text-sm font-medium text-gray-700 border-t border-gray-100">
                                Hal {t.pageIndex + 1}
                              </div>
                              
                              {isSelected && (
                                <div className={`absolute top-2 right-2 p-1 rounded-full text-white shadow-sm ${checkColor}`}>
                                   <Check size={16} strokeWidth={3} />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                 </div>
              ) : isMultiFile ? (
                 <div className="space-y-4">
                   {files.map((file, index) => (
                      <div 
                        key={file.id} 
                        draggable={true}
                        onDragStart={(e) => {
                          setDraggedFileIndex(index);
                          e.dataTransfer.effectAllowed = 'move';
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (draggedFileIndex === null || draggedFileIndex === index) return;
                          const newFiles = [...files];
                          const draggedItem = newFiles[draggedFileIndex];
                          newFiles.splice(draggedFileIndex, 1);
                          newFiles.splice(index, 0, draggedItem);
                          setFiles(newFiles);
                          setDraggedFileIndex(null);
                        }}
                        onDragEnd={() => setDraggedFileIndex(null)}
                        className={`bg-white border ${draggedFileIndex === index ? 'opacity-50 border-blue-500' : 'border-gray-200'} rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow cursor-move`}
                      >
                        <div className="flex items-center gap-4 overflow-hidden pointer-events-none">
                          <div className={`p-1 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 border border-gray-200`} style={{width: "48px", height: "64px"}}>
                            {file.thumbSrc ? <img src={file.thumbSrc} alt="thumbnail" className="w-full h-full object-contain" /> : <FileText size={24} className="text-gray-400" />}
                          </div>
                          <div className="truncate">
                            <h4 className="font-bold text-gray-800 truncate" title={file.name}>{file.name}</h4>
                            <p className="text-sm text-gray-500">{file.pageCount} Halaman • {file.size}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex bg-gray-100 rounded-lg p-1 mr-2">
                            <button disabled={index === 0} onClick={() => moveFile(index, 'up')} className="p-1.5 text-gray-600 hover:bg-white hover:shadow-sm rounded disabled:opacity-30"><ArrowUp size={18} /></button>
                            <button disabled={index === files.length - 1} onClick={() => moveFile(index, 'down')} className="p-1.5 text-gray-600 hover:bg-white hover:shadow-sm rounded disabled:opacity-30"><ArrowDown size={18} /></button>
                          </div>
                          <button onClick={() => removeFile(file.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={20} /></button>
                        </div>
                      </div>
                    ))}
                    <button onClick={() => fileInputRef.current.click()} className="w-full border-2 border-dashed border-gray-300 rounded-xl py-6 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors text-gray-600 font-medium">
                      <UploadCloud size={24} className="mb-2 text-gray-400" />
                      Tambah PDF Lainnya
                    </button>
                 </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Sidebar Settings */}
        {files.length > 0 && !isMultiFile && (
          <div className="w-full lg:w-80 bg-white border-l border-gray-200 flex flex-col flex-shrink-0">
            <div className="p-4 border-b border-gray-200 flex items-center gap-2">
              <Settings size={20} className="text-gray-600" />
              <h3 className="font-bold text-gray-800">Pengaturan</h3>
            </div>
            
            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              
              {needsPreview && (
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-2">
                    {tool.id === 'split-pdf' ? 'Halaman yang Diekstrak' : (tool.id === 'pdf-to-image' ? 'Halaman yang Dikonversi' : 'Halaman yang Dihapus')}
                  </label>
                  <p className="text-sm text-gray-500 mb-4">
                    {tool.id === 'pdf-to-image' ? 'Pilih halaman tertentu untuk dikonversi. Biarkan kosong jika ingin semua halaman.' : 'Klik thumbnail pada area pratinjau untuk memilih halaman.'}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-2 mb-4">
                     <button onClick={selectAll} className="py-2 px-3 text-sm font-medium bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 transition-colors">
                       Pilih Semua
                     </button>
                     <button onClick={clearSelection} className="py-2 px-3 text-sm font-medium bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 transition-colors">
                       Hapus Pilihan
                     </button>
                  </div>

                  <div className={`p-4 rounded-xl border ${tool.id === 'split-pdf' ? 'bg-orange-50 border-orange-100' : (tool.id === 'pdf-to-image' ? 'bg-green-50 border-green-100' : 'bg-pink-50 border-pink-100')}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle size={18} className={tool.id === 'split-pdf' ? 'text-orange-600' : (tool.id === 'pdf-to-image' ? 'text-green-600' : 'text-pink-600')} />
                      <span className="font-bold text-gray-800">{selectedPages.size} halaman dipilih</span>
                    </div>
                    <p className={`text-sm mt-2 ${tool.id === 'split-pdf' ? 'text-orange-800' : (tool.id === 'pdf-to-image' ? 'text-green-800' : 'text-pink-800')}`}>
                      {tool.id === 'split-pdf' 
                        ? 'Hanya halaman yang ditandai yang akan disimpan di PDF baru.' 
                        : (tool.id === 'pdf-to-image' 
                           ? (selectedPages.size === 0 ? 'Semua halaman akan dikonversi karena tidak ada yang dipilih.' : 'Hanya halaman yang ditandai yang akan dikonversi menjadi gambar.')
                           : 'Halaman yang ditandai akan dibuang dari dokumen PDF.')}
                    </p>
                  </div>
                </div>
              )}

              {tool.id === 'rotate-pdf' && (
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-4">Arah Putaran</label>
                  <div className="grid grid-cols-1 gap-3">
                    <button onClick={() => setSettings({...settings, rotation: 90})} className={`py-3 px-4 rounded-lg font-medium transition-colors border ${settings.rotation === 90 ? 'bg-purple-50 border-purple-500 text-purple-700' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}>Putar Kanan (90°)</button>
                    <button onClick={() => setSettings({...settings, rotation: 180})} className={`py-3 px-4 rounded-lg font-medium transition-colors border ${settings.rotation === 180 ? 'bg-purple-50 border-purple-500 text-purple-700' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}>Putar Balik (180°)</button>
                    <button onClick={() => setSettings({...settings, rotation: 270})} className={`py-3 px-4 rounded-lg font-medium transition-colors border ${settings.rotation === 270 ? 'bg-purple-50 border-purple-500 text-purple-700' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}>Putar Kiri (270°)</button>
                  </div>
                </div>
              )}

              {tool.id === 'pdf-to-image' && (
                <div>
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-800 mb-4">Kualitas / Resolusi</label>
                    <div className="grid grid-cols-1 gap-3">
                      <button onClick={() => setSettings({...settings, imageScale: 1})} className={`py-2 px-4 rounded-lg font-medium transition-colors border ${settings.imageScale === 1 ? 'bg-green-50 border-green-500 text-green-700' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}>Rendah (Cepat)</button>
                      <button onClick={() => setSettings({...settings, imageScale: 2})} className={`py-2 px-4 rounded-lg font-medium transition-colors border ${settings.imageScale === 2 ? 'bg-green-50 border-green-500 text-green-700' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}>Standar (Rekomendasi)</button>
                      <button onClick={() => setSettings({...settings, imageScale: 3})} className={`py-2 px-4 rounded-lg font-medium transition-colors border ${settings.imageScale === 3 ? 'bg-green-50 border-green-500 text-green-700' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}>Tinggi (Lambat)</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-800 mb-4">Format Gambar</label>
                    <div className="flex bg-gray-100 rounded-lg p-1">
                      <button onClick={() => setSettings({...settings, imageFormat: 'jpeg'})} className={`flex-1 py-2 px-3 text-sm rounded-md transition-colors ${settings.imageFormat === 'jpeg' ? 'bg-white shadow-sm font-bold text-green-600' : 'text-gray-600 hover:bg-gray-200'}`}>JPG</button>
                      <button onClick={() => setSettings({...settings, imageFormat: 'png'})} className={`flex-1 py-2 px-3 text-sm rounded-md transition-colors ${settings.imageFormat === 'png' ? 'bg-white shadow-sm font-bold text-green-600' : 'text-gray-600 hover:bg-gray-200'}`}>PNG</button>
                    </div>
                  </div>
                </div>
              )}

              {tool.id === 'watermark-pdf' && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-800 mb-2">Teks Watermark</label>
                    <input type="text" value={settings.watermarkText} onChange={(e) => setSettings({...settings, watermarkText: e.target.value})} className="w-full border border-gray-300 rounded-lg p-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Contoh: RAHASIA" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-800 mb-2">Warna Teks</label>
                    <div className="flex items-center gap-3 border border-gray-300 rounded-lg p-2 bg-white">
                      <input type="color" value={settings.watermarkColor} onChange={(e) => setSettings({...settings, watermarkColor: e.target.value})} className="w-8 h-8 rounded cursor-pointer border-0 p-0" />
                      <span className="text-gray-600 font-mono text-sm uppercase">{settings.watermarkColor}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-800 mb-2">Tingkat Transparansi ({settings.watermarkOpacity}%)</label>
                    <input type="range" min="10" max="100" value={settings.watermarkOpacity} onChange={(e) => setSettings({...settings, watermarkOpacity: parseInt(e.target.value)})} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Transparan</span>
                      <span>Jelas</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="mt-auto p-6 bg-gray-50 border-t border-gray-200">
              <button 
                onClick={executeAction}
                disabled={isProcessing || (needsPreview && selectedPages.size === 0)}
                className={`w-full flex justify-center items-center gap-2 py-4 rounded-xl font-bold text-white shadow-lg transition-all ${isProcessing || (needsPreview && selectedPages.size === 0) ? 'bg-gray-400 cursor-not-allowed' : `${tool.color} hover:brightness-110 hover:scale-[1.02]`}`}
              >
                {isProcessing ? 'Processing...' : 'Terapkan & Unduh'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function App() {
  const [activeToolId, setActiveToolId] = useState(null);

  if (activeToolId) {
    if (activeToolId === 'image-to-pdf') {
      return <div className="h-screen w-full font-sans"><ImageToPdfTool onBack={() => setActiveToolId(null)} /></div>;
    } else {
      const tool = TOOLS.find(t => t.id === activeToolId);
      return <div className="h-screen w-full font-sans"><PdfModifierTool tool={tool} onBack={() => setActiveToolId(null)} /></div>;
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      <header className="bg-white shadow-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveToolId(null)}>
            <div className="bg-red-500 p-2 rounded-lg text-white">
              <FileText size={24} />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-gray-900">
              Pdf <span className="text-red-500">Suite</span>
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 text-center">
        <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 leading-tight">
          Tools PDF Super Cepat di Browser Anda
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-16">
          100% Gratis dan aman. Dokumen Anda tidak pernah diunggah ke server. Proses merge, split, putar, dan konversi PDF instan.
        </p>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {TOOLS.map((tool) => (
            <div 
              key={tool.id}
              onClick={() => tool.active ? setActiveToolId(tool.id) : null}
              className={`group relative bg-white rounded-2xl p-6 shadow-sm border border-gray-100 transition-all duration-300 flex flex-col items-center text-center ${
                tool.active ? 'cursor-pointer hover:-translate-y-1 hover:shadow-xl hover:border-gray-300' : 'opacity-60 cursor-not-allowed'
              }`}
            >
              {!tool.active && (
                <div className="absolute top-3 right-3 bg-gray-100 text-gray-500 text-xs font-bold px-2 py-1 rounded">
                  Coming Soon
                </div>
              )}
              
              <div className={`p-4 rounded-2xl text-white mb-6 transition-colors duration-300 ${tool.color} ${tool.active ? tool.hoverColor : ''}`}>
                <tool.icon size={36} strokeWidth={1.5} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{tool.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed flex-1">
                {tool.description}
              </p>
            </div>
          ))}
        </div>


      </main>
    </div>
  );
}

        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(<App />);