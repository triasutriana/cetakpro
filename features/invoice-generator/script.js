const { useState, useEffect } = React;

// Komponen Helper Ikon Lucide
const Icon = ({ name, size = 18, className = "" }) => {
    useEffect(() => {
        if (window.lucide) window.lucide.createIcons();
    }, [name]);
    return <i data-lucide={name} style={{ width: size, height: size }} className={`inline-block ${className}`}></i>;
};

const App = () => {
    const [activeTab, setActiveTab] = useState('editor');

    const [commonInfo, setCommonInfo] = useState({
        clientName: 'PT. Jendela Konsultax Indonesia (Pak Satria Wibawa)',
        clientAddress: 'Graha Mampang, Suite 101, RT.2/RW.1, Duren Tiga, Kec. Pancoran,\nKota Jakarta Selatan, Daerah Khusus Ibukota Jakarta 12760',
        companySubName: 'Trastin Digital (Jasa Website & Desain)',
        companyAddress: 'Kadugede, Kuningan, Jawa Barat',
    });

    const [invoices, setInvoices] = useState([
        {
            id: 1,
            invoiceNumber: 'Invoice #ID-PAID-20260428',
            invoiceDate: '21/04/2026',
            dueDate: '21/04/2026',
            status: 'PAID',
            tableStatus: 'Paid',
            paymentNote: 'Done for payment\n(21 April (2026))',
            items: [
                { id: 1, description: 'Carousel Flyer Design (3 Desain)', amount: 100000 }
            ]
        },
        {
            id: 2,
            invoiceNumber: 'Invoice #ID-PAID-20260428',
            invoiceDate: '27/04/2026',
            dueDate: '27/04/2026',
            status: 'PAID',
            tableStatus: 'Paid',
            paymentNote: 'Done for payment\n(27 April (2026))',
            items: [
                { id: 1, description: 'Flyer Design (1 Desain)', amount: 50000 }
            ]
        }
    ]);

    const [logoUrl, setLogoUrl] = useState(null);
    const [isDownloading, setIsDownloading] = useState(false);

    // Zoom state
    const [zoomLevel, setZoomLevel] = useState(1);

    useEffect(() => {
        const handleResize = () => {
            // Auto scale based on window width for mobile
            if (window.innerWidth < 1024) {
                const scale = (window.innerWidth - 32) / 794; // 794px is roughly 210mm
                setZoomLevel(Math.min(Math.max(scale, 0.3), 1));
            } else {
                setZoomLevel(1);
            }
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleCommonChange = (e) => {
        const { name, value } = e.target;
        setCommonInfo({ ...commonInfo, [name]: value });
    };

    const handleInvoiceChange = (index, e) => {
        const { name, value } = e.target;
        const newInvoices = [...invoices];
        newInvoices[index][name] = value;
        setInvoices(newInvoices);
    };

    const handleItemChange = (invIndex, itemIndex, field, value) => {
        const newInvoices = [...invoices];
        newInvoices[invIndex].items[itemIndex][field] = value;
        setInvoices(newInvoices);
    };

    const addItem = (invIndex) => {
        const newInvoices = [...invoices];
        newInvoices[invIndex].items.push({ id: Date.now(), description: '', amount: 0 });
        setInvoices(newInvoices);
    };

    const removeItem = (invIndex, itemIndex) => {
        const newInvoices = [...invoices];
        newInvoices[invIndex].items = newInvoices[invIndex].items.filter((_, i) => i !== itemIndex);
        setInvoices(newInvoices);
    };

    const addInvoice = () => {
        setInvoices([...invoices, {
            id: Date.now(),
            invoiceNumber: `Invoice #ID-PAID-${Date.now().toString().slice(-6)}`,
            invoiceDate: '',
            dueDate: '',
            status: 'UNPAID',
            tableStatus: 'Paid',
            paymentNote: '',
            items: [{ id: Date.now(), description: '', amount: 0 }]
        }]);
    };

    const removeInvoice = (invIndex) => {
        if (invoices.length > 1) {
            setInvoices(invoices.filter((_, i) => i !== invIndex));
        } else {
            alert("Minimal harus ada 1 invoice!");
        }
    };

    const calculateTotal = (items) => {
        return items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    };

    const formatRupiah = (number) => {
        return `Rp${new Intl.NumberFormat('id-ID').format(number)}`;
    };

    const handleLogoUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoUrl(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeLogo = () => {
        setLogoUrl(null);
    };

    const handleDownloadPDF = () => {
        setIsDownloading(true);
        const element = document.getElementById('invoice-preview');

        // Set zoom to 1 to ensure full resolution print
        const oldZoom = element.style.transform;
        element.style.transform = 'none';

        const generatePDF = () => {
            const opt = {
                margin:       0,
                filename:     `Invoices-${commonInfo.clientName.substring(0,10)}.pdf`,
                image:        { type: 'jpeg', quality: 0.98 },
                html2canvas:  { scale: 2, useCORS: true },
                jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
                pagebreak:    { mode: ['css', 'legacy'] }
            };
            
            window.html2pdf().set(opt).from(element).save().then(() => {
                element.style.transform = oldZoom;
                setIsDownloading(false);
            }).catch(err => {
                console.error("Error generating PDF", err);
                element.style.transform = oldZoom;
                setIsDownloading(false);
            });
        };

        if (window.html2pdf) {
            generatePDF();
        } else {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
            script.onload = () => generatePDF();
            document.body.appendChild(script);
        }
    };

    const handlePrintBrowser = () => {
        const element = document.getElementById('invoice-preview');
        const oldZoom = element.style.transform;
        element.style.transform = 'none';
        window.print();
        setTimeout(() => {
            element.style.transform = oldZoom;
        }, 1000);
    };

    return (
        <div className="flex flex-col lg:flex-row h-screen bg-slate-50 overflow-hidden font-sans text-slate-800 selection:bg-amber-200">
            
            {/* Mobile Tabs */}
            <div className="lg:hidden flex border-b border-slate-200 bg-white shrink-0 shadow-sm z-30">
                <button 
                    onClick={() => setActiveTab('editor')} 
                    className={`flex-1 py-3.5 text-sm font-bold flex items-center justify-center gap-2 transition-all ${activeTab === 'editor' ? 'text-amber-600 border-b-2 border-amber-500 bg-amber-50/30' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    <Icon name="edit-3" size={16} /> Edit Data
                </button>
                <button 
                    onClick={() => setActiveTab('preview')} 
                    className={`flex-1 py-3.5 text-sm font-bold flex items-center justify-center gap-2 transition-all ${activeTab === 'preview' ? 'text-amber-600 border-b-2 border-amber-500 bg-amber-50/30' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    <Icon name="eye" size={16} /> Preview
                </button>
            </div>

            {/* Panel Kiri: Editor Form */}
            <div className={`w-full lg:w-[480px] xl:w-[540px] bg-white flex flex-col h-[calc(100vh-53px)] lg:h-screen shrink-0 relative z-20 border-r border-slate-200 shadow-xl lg:shadow-[10px_0_30px_-10px_rgba(0,0,0,0.1)] ${activeTab !== 'editor' ? 'hidden lg:flex' : 'flex'}`}>
                
                {/* Header Editor */}
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
                    <div className="flex items-center gap-4">
                        <a href="../../dashboard" className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-amber-600 transition-colors">
                            <Icon name="arrow-left" size={18} />
                        </a>
                        <div>
                            <h1 className="font-extrabold text-slate-800 text-xl flex items-center gap-2 tracking-tight">
                                <Icon name="file-invoice-dollar" className="text-amber-500" size={22} />
                                Invoice Generator
                            </h1>
                            <p className="text-[11px] text-slate-500 font-medium tracking-wide uppercase mt-0.5">Studio Workspace Edition</p>
                        </div>
                    </div>
                </div>

                {/* Form Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth custom-scrollbar">
                    
                    {/* Header Umum */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                            <div className="w-6 h-6 rounded bg-amber-100 flex items-center justify-center text-amber-600">
                                <Icon name="building-2" size={14} />
                            </div>
                            <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Informasi Header</h2>
                        </div>

                        <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                            <label className="block text-xs font-bold text-slate-600 mb-2">Logo Perusahaan</label>
                            {logoUrl ? (
                                <div className="relative w-24 h-24 group">
                                    <img src={logoUrl} alt="Logo" className="w-full h-full object-contain border border-slate-200 p-2 rounded-xl bg-white shadow-sm" />
                                    <button onClick={removeLogo} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-all shadow-md scale-0 group-hover:scale-100 origin-center">
                                        <Icon name="trash-2" size={14} />
                                    </button>
                                </div>
                            ) : (
                                <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:bg-amber-50 hover:border-amber-400 transition-colors bg-white">
                                    <Icon name="image-plus" className="text-slate-400 mb-1" size={24} />
                                    <span className="text-[11px] text-slate-500 font-medium">Klik untuk upload logo</span>
                                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                                </label>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3 p-4 border border-slate-200 rounded-2xl bg-white shadow-sm">
                                <h3 className="text-xs font-bold text-amber-600 bg-amber-50 w-fit px-2 py-0.5 rounded-md">Invoice To (Klien)</h3>
                                <div>
                                    <input type="text" name="clientName" value={commonInfo.clientName} onChange={handleCommonChange} className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 text-sm text-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all font-semibold" placeholder="Nama Klien" />
                                </div>
                                <div>
                                    <textarea name="clientAddress" value={commonInfo.clientAddress} onChange={handleCommonChange} className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 text-sm text-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all min-h-[80px]" placeholder="Alamat Klien"></textarea>
                                </div>
                            </div>

                            <div className="space-y-3 p-4 border border-slate-200 rounded-2xl bg-white shadow-sm">
                                <h3 className="text-xs font-bold text-emerald-600 bg-emerald-50 w-fit px-2 py-0.5 rounded-md">Pay To (Kita)</h3>
                                <div>
                                    <input type="text" name="companySubName" value={commonInfo.companySubName} onChange={handleCommonChange} className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 text-sm text-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all font-semibold" placeholder="Nama / Jasa" />
                                </div>
                                <div>
                                    <textarea name="companyAddress" value={commonInfo.companyAddress} onChange={handleCommonChange} className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 text-sm text-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all min-h-[80px]" placeholder="Alamat Perusahaan"></textarea>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Data Invoice */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                            <div className="w-6 h-6 rounded bg-indigo-100 flex items-center justify-center text-indigo-600">
                                <Icon name="receipt" size={14} />
                            </div>
                            <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Daftar Invoice</h2>
                        </div>

                        {invoices.map((inv, index) => (
                            <div key={inv.id} className="border border-slate-200 rounded-2xl bg-white shadow-sm relative overflow-hidden group">
                                <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-amber-400 to-orange-500"></div>
                                
                                <button onClick={() => removeInvoice(index)} className="absolute top-3 right-3 text-slate-300 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-all" title="Hapus Invoice Ini">
                                    <Icon name="trash-2" size={16} />
                                </button>

                                <div className="p-5 pl-6 space-y-5">
                                    <h3 className="text-sm font-extrabold text-slate-800 border-b border-dashed border-slate-200 pb-2">Halaman #{index + 1}</h3>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nomor Invoice</label>
                                            <input type="text" name="invoiceNumber" value={inv.invoiceNumber} onChange={(e) => handleInvoiceChange(index, e)} className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 text-sm text-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none font-semibold" placeholder="INV-001" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tgl Invoice</label>
                                                <input type="text" name="invoiceDate" value={inv.invoiceDate} onChange={(e) => handleInvoiceChange(index, e)} className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 text-xs text-slate-800 focus:border-amber-500 outline-none" placeholder="DD/MM/YY" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Jatuh Tempo</label>
                                                <input type="text" name="dueDate" value={inv.dueDate} onChange={(e) => handleInvoiceChange(index, e)} className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 text-xs text-slate-800 focus:border-amber-500 outline-none" placeholder="DD/MM/YY" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Stempel</label>
                                            <select name="status" value={inv.status} onChange={(e) => handleInvoiceChange(index, e)} className={`w-full border border-slate-200 rounded-lg p-2 text-xs font-bold outline-none focus:ring-1 ${inv.status === 'PAID' ? 'bg-emerald-50 text-emerald-700 focus:border-emerald-500' : 'bg-red-50 text-red-700 focus:border-red-500'}`}>
                                                <option value="PAID">PAID</option>
                                                <option value="UNPAID">UNPAID</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status Tabel</label>
                                            <input type="text" name="tableStatus" value={inv.tableStatus || ''} onChange={(e) => handleInvoiceChange(index, e)} className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 text-xs font-bold text-slate-800 focus:border-amber-500 outline-none" placeholder="Paid / Lunas" />
                                        </div>
                                        <div className="space-y-1.5 sm:col-span-3">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Catatan Pembayaran</label>
                                            <textarea name="paymentNote" value={inv.paymentNote} onChange={(e) => handleInvoiceChange(index, e)} className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 text-xs text-slate-800 focus:border-amber-500 outline-none min-h-[60px]" placeholder="Instruksi transfer..."></textarea>
                                        </div>
                                    </div>

                                    {/* Items */}
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                        <div className="flex justify-between items-center mb-3">
                                            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Rincian Item</h4>
                                            <button onClick={() => addItem(index)} className="text-[10px] font-bold flex items-center gap-1 bg-white border border-slate-200 text-amber-600 px-2 py-1 rounded-md hover:bg-amber-50 hover:border-amber-200 transition-colors shadow-sm">
                                                <Icon name="plus" size={12} /> Tambah
                                            </button>
                                        </div>
                                        
                                        <div className="space-y-2">
                                            {inv.items.map((item, itemIndex) => (
                                                <div key={item.id} className="flex gap-2 items-center group/item">
                                                    <input type="text" value={item.description} onChange={(e) => handleItemChange(index, itemIndex, 'description', e.target.value)} className="w-full border border-slate-200 bg-white rounded-md p-1.5 text-xs text-slate-800 focus:border-amber-500 outline-none" placeholder="Deskripsi" />
                                                    <input type="number" value={item.amount} onChange={(e) => handleItemChange(index, itemIndex, 'amount', e.target.value)} className="w-28 border border-slate-200 bg-white rounded-md p-1.5 text-xs text-slate-800 focus:border-amber-500 outline-none font-mono" placeholder="Harga" />
                                                    <button onClick={() => removeItem(index, itemIndex)} className="text-slate-300 hover:text-red-500 p-1.5 hover:bg-red-50 rounded-md transition-colors opacity-0 group-hover/item:opacity-100">
                                                        <Icon name="x" size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="mt-3 pt-2 border-t border-slate-200 flex justify-between items-center text-xs">
                                            <span className="font-bold text-slate-500">Total:</span>
                                            <span className="font-mono font-bold text-amber-600">{formatRupiah(calculateTotal(inv.items))}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <button onClick={addInvoice} className="w-full py-4 border-2 border-dashed border-amber-300 text-amber-600 rounded-2xl flex flex-col items-center justify-center gap-1 hover:bg-amber-50 hover:border-amber-400 font-bold transition-all bg-white shadow-sm">
                            <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center mb-1">
                                <Icon name="plus" size={16} />
                            </div>
                            <span className="text-sm">Tambah Halaman Invoice Baru</span>
                        </button>
                        <div className="h-20"></div> {/* Spacing */}
                    </div>

                </div>
            </div>

            {/* Panel Kanan: Preview Kertas */}
            <div className={`flex-1 flex-col h-[calc(100vh-53px)] lg:h-screen relative bg-slate-900/5 lg:bg-slate-100/50 z-10 ${activeTab !== 'preview' ? 'hidden lg:flex' : 'flex'}`}>
                
                {/* Toolbar Preview */}
                <div className="h-16 bg-white/80 backdrop-blur-xl border-b border-slate-200 flex items-center justify-between px-4 lg:px-8 shrink-0 z-30 shadow-sm">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-500">
                            <Icon name="eye" size={16} />
                        </div>
                        <div className="hidden sm:block">
                            <div className="text-sm font-extrabold text-slate-800">Live Preview A4</div>
                            <div className="text-[10px] text-slate-500 font-medium">Diperbarui secara real-time</div>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <button onClick={handlePrintBrowser} className="h-9 px-4 bg-white border border-slate-300 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 hover:text-indigo-600 hover:border-indigo-200 transition-all flex items-center gap-2 shadow-sm">
                            <Icon name="printer" size={14} /> <span className="hidden sm:inline">Cetak Browser</span>
                        </button>
                        <button onClick={handleDownloadPDF} disabled={isDownloading} className="h-9 px-5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-amber-500/20 flex items-center gap-2 disabled:opacity-50 active:scale-95">
                            {isDownloading ? <Icon name="loader-2" size={14} className="animate-spin" /> : <Icon name="download" size={14} />}
                            <span className="hidden sm:inline">Unduh PDF</span>
                            <span className="sm:hidden">Unduh</span>
                        </button>
                    </div>
                </div>

                {/* Area Kertas Scrollable */}
                <div className="flex-1 overflow-auto p-4 md:p-8 flex justify-center items-start custom-scrollbar">
                    
                    {/* Skala Kertas agar muat di layar kecil */}
                    <div style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top center', transition: 'transform 0.2s ease-out' }}>
                        
                        <div id="invoice-preview" className="shadow-2xl bg-white flex flex-col mx-auto" style={{ width: '210mm', fontFamily: 'Arial, Helvetica, sans-serif' }}>
                            {invoices.map((inv, idx) => (
                                <React.Fragment key={inv.id}>
                                    {/* Container 1 Lembar A4 */}
                                    <div className="bg-white pt-10 px-8 pb-8 flex flex-col justify-start text-black box-border relative print:break-after-page" style={{ width: '210mm', minHeight: '296mm' }}>
                                        
                                        {/* Header / Logo dan Status Stamp */}
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="w-24 h-24 flex items-center justify-start">
                                                {logoUrl ? (
                                                    <img src={logoUrl} alt="Company Logo" className="max-w-full max-h-full object-contain" />
                                                ) : (
                                                    <div className="w-20 h-20 bg-[#E0F2F1] rounded-full flex items-center justify-center p-1">
                                                        <div className="w-full h-full bg-[#00838F] rounded-full flex flex-col items-center justify-center text-white border-2 border-white shadow-sm">
                                                            <span className="font-bold text-[22px] leading-none tracking-tighter">TSA</span>
                                                            <span className="text-[7px] mt-[1px] tracking-tight">TSA Digital</span>
                                                            <span className="text-[4px] text-center leading-tight mt-[1px] scale-90">Jasa Website &<br/>Desain</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Status Kanan Atas (Stempel) */}
                                            <div className="mt-4 mr-10">
                                                <div className={`inline-block px-4 py-1 border-[4px] rounded text-3xl font-black uppercase tracking-wider transform -rotate-12 opacity-80 ${inv.status === 'PAID' ? 'border-red-600 text-red-600' : 'border-gray-800 text-gray-800'}`}>
                                                    {inv.status}
                                                </div>
                                            </div>
                                        </div>

                                        {/* 4 Kolom Informasi */}
                                        <div className="grid grid-cols-4 gap-[2px] mb-4 text-[10px] leading-relaxed">
                                            
                                            <div className="border border-[#5B9BD5] flex flex-col">
                                                <div className="bg-[#5B9BD5] text-white p-1 px-2 border-b border-[#5B9BD5]">Invoice To:</div>
                                                <div className="p-2 flex-grow">
                                                    <p>{commonInfo.clientName}</p>
                                                    <p className="whitespace-pre-line mt-3">{commonInfo.clientAddress}</p>
                                                </div>
                                            </div>

                                            <div className="border border-[#5B9BD5] flex flex-col">
                                                <div className="bg-[#5B9BD5] text-white p-1 px-2 border-b border-[#5B9BD5]">Pay To:</div>
                                                <div className="p-2 flex-grow">
                                                    <p>{commonInfo.companySubName}</p>
                                                    <p className="whitespace-pre-line mt-3">{commonInfo.companyAddress}</p>
                                                </div>
                                            </div>

                                            <div className="border border-[#5B9BD5] flex flex-col">
                                                <div className="bg-[#5B9BD5] text-white p-1 px-2 border-b border-[#5B9BD5]">Information Invoice:</div>
                                                <div className="p-2 flex-grow">
                                                    <p className="font-bold">{inv.invoiceNumber}</p>
                                                    <p className="mt-1">
                                                        Invoice Date: {inv.invoiceDate} Due Date:<br/>
                                                        {inv.dueDate}
                                                    </p>
                                                    <p className="font-bold mt-1">Invoice Status:</p>
                                                    <p className={`${inv.tableStatus?.toUpperCase() === 'UNPAID' ? 'text-gray-800' : 'text-red-600'}`}>
                                                        {inv.tableStatus}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="border border-[#5B9BD5] flex flex-col">
                                                <div className="bg-[#5B9BD5] text-white p-1 px-2 border-b border-[#5B9BD5]">Make Payment:</div>
                                                <div className="p-2 flex-grow flex flex-col items-center justify-center text-center mt-2">
                                                    <p className={`text-[16px] font-bold ${inv.tableStatus?.toUpperCase() === 'UNPAID' ? 'text-gray-800' : 'text-red-600'}`}>
                                                        {inv.tableStatus}
                                                    </p>
                                                    <p className="whitespace-pre-line mt-1">{inv.paymentNote}</p>
                                                </div>
                                            </div>

                                        </div>

                                        {/* Tabel Item */}
                                        <div className="border border-black text-[10px]">
                                            <div className="bg-[#5B9BD5] text-white p-1 px-2 border-b border-black">Invoiced Items:</div>
                                            <table className="w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="border-b border-black bg-gray-50/50">
                                                        <th className="p-1 px-2 border-r border-black font-normal">Description</th>
                                                        <th className="p-1 px-2 font-normal text-center w-32">Amount</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {inv.items.map((item) => (
                                                        <tr key={item.id} className="border-b border-black">
                                                            <td className="p-1 px-2 border-r border-black">{item.description}</td>
                                                            <td className="p-1 px-2 text-center">{formatRupiah(item.amount)}</td>
                                                        </tr>
                                                    ))}
                                                    {/* Baris Total */}
                                                    <tr className="border-b border-black bg-gray-50/50">
                                                        <td className="p-1 px-2 border-r border-black text-right font-bold">Total</td>
                                                        <td className="p-1 px-2 text-center font-bold">{formatRupiah(calculateTotal(inv.items))}</td>
                                                    </tr>
                                                    {/* Footer Tabel */}
                                                    <tr>
                                                        <td colSpan="2" className="p-1 px-2 italic text-[9px]">
                                                            * Indicates a taxed item.
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>

                                    </div>
                                    
                                    {/* Pemisah Halaman (Page Break) untuk Print & PDF */}
                                    {idx < invoices.length - 1 && (
                                        <div className="html2pdf__page-break" style={{ width: '100%', borderBottom: '2px dashed #cbd5e1' }}></div>
                                    )}
                                </React.Fragment>
                            ))}
                        </div>

                    </div>
                </div>
            </div>

            {/* Global Print Styles */}
            <style dangerouslySetInnerHTML={{__html: `
                @media print {
                    body { 
                        background-color: white !important; 
                        margin: 0 !important; 
                        padding: 0 !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    @page { 
                        size: A4; 
                        margin: 0; 
                    }
                    #invoice-preview {
                        box-shadow: none !important;
                    }
                }
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                    height: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: #cbd5e1;
                    border-radius: 10px;
                }
                .custom-scrollbar:hover::-webkit-scrollbar-thumb {
                    background-color: #94a3b8;
                }
            `}} />
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);