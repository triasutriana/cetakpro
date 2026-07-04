const { useState, useEffect, useRef } = React;

        // Accent Colors Presets
        const colorPresets = {
            blue: { primary: '#2563eb', secondary: '#0ea5e9', light: '#eff6ff', hover: 'ring-blue-500', bg: 'bg-blue-600', text: 'text-blue-600', name: 'Ocean Blue' },
            green: { primary: '#16a34a', secondary: '#10b981', light: '#f0fdf4', hover: 'ring-emerald-500', bg: 'bg-emerald-600', text: 'text-emerald-600', name: 'Emerald Green' },
            orange: { primary: '#ea580c', secondary: '#f97316', light: '#fff7ed', hover: 'ring-orange-500', bg: 'bg-orange-600', text: 'text-orange-600', name: 'Sunset Orange' },
            purple: { primary: '#7c3aed', secondary: '#a78bfa', light: '#f5f3ff', hover: 'ring-purple-500', bg: 'bg-purple-600', text: 'text-purple-600', name: 'Royal Purple' },
            red: { primary: '#dc2626', secondary: '#ef4444', light: '#fef2f2', hover: 'ring-red-500', bg: 'bg-red-600', text: 'text-red-600', name: 'Crimson Red' },
            gold: { primary: '#b45309', secondary: '#f59e0b', light: '#fffbeb', hover: 'ring-amber-500', bg: 'bg-amber-600', text: 'text-amber-600', name: 'Charcoal Gold' }
        };

        // Default Instansi Logo Component
        const DefaultLogoSVG = ({ primaryColor }) => (
            <div className="flex items-center gap-3">
                <svg className="w-12 h-12" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="32" cy="32" r="26" stroke={primaryColor} strokeWidth="3.5" strokeDasharray="6 3" opacity="0.6" />
                    <path d="M22 22 L42 42 M42 22 L22 42" stroke={primaryColor} strokeWidth="4" strokeLinecap="round" />
                    <circle cx="32" cy="32" r="8" fill={primaryColor} />
                </svg>
                <div className="text-left font-sans">
                    <div className="font-extrabold text-sm uppercase tracking-widest text-slate-800 leading-none">INSTITUSI</div>
                    <div className="text-[9px] font-bold text-gray-500 tracking-wider">PORTAL GENERATOR</div>
                </div>
            </div>
        );

        // App Component
        function App() {
            const [logo, setLogo] = useState(null);
            const [tahun, setTahun] = useState('2025');
            const [tema, setTema] = useState('LAPORAN STRATEGIS\nPENGEMBANGAN BISNIS');
            const [subJudul, setSubJudul] = useState('Evaluasi Kinerja Q3 & Rencana Ekspansi Pasar Digital');
            const [prodi, setProdi] = useState('Departemen Pemasaran Digital\nPT. Inovasi Cipta Nusantara');
            const [penulis, setPenulis] = useState('Disusun oleh:\nTIM STRATEGI & RISET\nNIP. 19283746 / 19283747');
            
            // Customize presets
            const [activeColor, setActiveColor] = useState('blue');
            const [activeTemplate, setActiveTemplate] = useState(5);
            const [isExporting, setIsExporting] = useState(false);
            const [scale, setScale] = useState(0.65);

            const printAreaRef = useRef(null);

            // Responsive Scaling for A4 preview based on window size
            useEffect(() => {
                const handleResize = () => {
                    const height = window.innerHeight;
                    // Dynamically calculate scale factor to fit A4 (1123px height) nicely in screen
                    const targetScale = Math.min((height - 180) / 1123, 0.75);
                    setScale(targetScale);
                };
                handleResize();
                window.addEventListener('resize', handleResize);
                return () => window.removeEventListener('resize', handleResize);
            }, []);

            // Handle Logo Upload
            const handleLogoUpload = (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        setLogo(reader.result);
                    };
                    reader.readAsDataURL(file);
                }
            };

            // Download PDF using html2pdf.js
            const handleDownloadPDF = async () => {
                setIsExporting(true);
                const element = document.getElementById('print-area');
                
                // Add scale-reset class
                element.classList.add('pdf-export-mode');

                const safeFileName = tema.split('\n')[0].replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
                const opt = {
                    margin:       0,
                    filename:     `cover_${safeFileName}_${tahun}.pdf`,
                    image:        { type: 'jpeg', quality: 1.0 },
                    html2canvas:  { scale: 2, useCORS: true, scrollY: 0 },
                    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
                };

                try {
                    await html2pdf().set(opt).from(element).save();
                } catch (err) {
                    console.error("Gagal mendownload PDF:", err);
                    alert("Terjadi kesalahan saat mengunduh PDF.");
                } finally {
                    element.classList.remove('pdf-export-mode');
                    setIsExporting(false);
                }
            };

            const colorHex = colorPresets[activeColor];

            // List 11 Template Names and Icons for display
            const templates = [
                { id: 2, name: 'Minimalist Bold', icon: 'fa-square' },
                { id: 3, name: 'Elegant Border', icon: 'fa-border-all' },
                { id: 4, name: 'Abstract Splash', icon: 'fa-circle-dot' },
                { id: 5, name: 'Corporate Wave', icon: 'fa-water' },
                { id: 6, name: 'Technical Grid', icon: 'fa-grip' },
                { id: 7, name: 'Dark Luxury', icon: 'fa-crown' },
                { id: 8, name: 'Editorial Mag', icon: 'fa-newspaper' },
                { id: 10, name: 'Corporate Banner', icon: 'fa-pager' }
            ];

            // RENDER ACTIVE TEMPLATE BACKGROUND SVG/HTML
            const renderTemplateBg = () => {
                switch (activeTemplate) {
                    case 1: // Geometric Tech
                        return (
                            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 794 1123" preserveAspectRatio="none">
                                <path d="M 450 0 L 550 0 L 550 250 L 794 494 L 794 650 L 400 250 Z" fill={colorHex.secondary} opacity="0.8" />
                                <path d="M 580 0 L 680 0 L 680 150 L 794 264 L 794 400 L 530 150 Z" fill={colorHex.primary} opacity="0.6" />
                                <path d="M 650 0 L 750 0 L 750 50 L 794 94 L 794 200 L 600 50 Z" fill="#e2e8f0" />
                                <path d="M 0 0 L 250 0 L 400 150 L 400 300 L 0 100 Z" fill={colorHex.primary} opacity="0.9" />
                                <path d="M 0 0 L 150 0 L 300 150 L 300 200 L 0 50 Z" fill={colorHex.secondary} opacity="0.75" />
                                <path d="M 0 0 L 50 0 L 150 100 L 150 150 L 0 0 Z" fill="#e2e8f0" />
                                <path d="M 0 950 L 150 1123 L 0 1123 Z" fill={colorHex.primary} />
                                <path d="M 0 1030 L 80 1123 L 0 1123 Z" fill={colorHex.secondary} />
                                <path d="M 680 1123 L 794 1009 L 794 1123 Z" fill="#e2e8f0" />
                            </svg>
                        );
                    case 2: // Minimalist Bold
                        return (
                            <div className="absolute inset-0 pointer-events-none z-0">
                                <div className="absolute left-0 top-0 bottom-0 w-8" style={{ backgroundColor: colorHex.primary }}></div>
                                <div className="absolute left-8 top-0 bottom-0 w-2 opacity-50" style={{ backgroundColor: colorHex.secondary }}></div>
                            </div>
                        );
                    case 3: // Elegant Border
                        return (
                            <div className="absolute inset-0 pointer-events-none z-0">
                                <div className="absolute inset-8 border border-slate-200"></div>
                                <div className="absolute inset-10 border-2" style={{ borderColor: colorHex.primary }}></div>
                                {/* Ornamental Corners */}
                                <div className="absolute top-9 left-9 w-6 h-6 border-b border-r border-slate-300"></div>
                                <div className="absolute top-9 right-9 w-6 h-6 border-b border-l border-slate-300"></div>
                                <div className="absolute bottom-9 left-9 w-6 h-6 border-t border-r border-slate-300"></div>
                                <div className="absolute bottom-9 right-9 w-6 h-6 border-t border-l border-slate-300"></div>
                            </div>
                        );
                    case 4: // Abstract Splash
                        return (
                            <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden bg-slate-50/50">
                                <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full filter blur-[100px] opacity-[0.14]" style={{ backgroundColor: colorHex.primary }}></div>
                                <div className="absolute -bottom-48 -right-48 w-[600px] h-[600px] rounded-full filter blur-[120px] opacity-[0.18]" style={{ backgroundColor: colorHex.secondary }}></div>
                                <svg className="absolute bottom-0 left-0 w-full h-40" viewBox="0 0 794 150" preserveAspectRatio="none">
                                    <path d="M 0 150 Q 300 0, 794 100 L 794 150 Z" fill={colorHex.primary} opacity="0.15" />
                                    <path d="M 0 150 Q 500 50, 794 130 L 794 150 Z" fill={colorHex.secondary} opacity="0.1" />
                                </svg>
                            </div>
                        );
                    case 5: // Corporate Wave
                        return (
                            <div className="absolute inset-0 pointer-events-none z-0">
                                <svg className="absolute top-0 left-0 w-full h-80 pointer-events-none z-0" viewBox="0 0 794 320" preserveAspectRatio="none">
                                    <path d="M 0 0 L 794 0 L 794 180 C 600 280, 350 120, 0 240 Z" fill={colorHex.primary} opacity="0.85" />
                                    <path d="M 0 0 L 794 0 L 794 130 C 500 220, 250 90, 0 170 Z" fill={colorHex.secondary} opacity="0.7" />
                                </svg>
                                <svg className="absolute bottom-0 left-0 w-full h-64 pointer-events-none z-0" viewBox="0 0 794 256" preserveAspectRatio="none">
                                    <path d="M 0 256 L 794 256 L 794 60 C 600 160, 300 30, 0 120 Z" fill={colorHex.primary} opacity="0.9" />
                                    <path d="M 0 256 L 794 256 L 794 100 C 550 180, 250 50, 0 160 Z" fill={colorHex.secondary} opacity="0.65" />
                                </svg>
                            </div>
                        );
                    case 6: // Technical Grid
                        return (
                            <div 
                                className="absolute inset-0 pointer-events-none z-0 border-[16px] border-slate-100"
                                style={{ 
                                    backgroundSize: '24px 24px', 
                                    backgroundImage: 'radial-gradient(circle, rgba(148, 163, 184, 0.12) 1.5px, transparent 1.5px)' 
                                }}
                            >
                                <div className="absolute top-6 left-6 w-10 h-10 border-l border-t" style={{ borderColor: colorHex.primary }}></div>
                                <div className="absolute top-6 right-6 w-10 h-10 border-r border-t" style={{ borderColor: colorHex.primary }}></div>
                                <div className="absolute bottom-6 left-6 w-10 h-10 border-l border-b" style={{ borderColor: colorHex.primary }}></div>
                                <div className="absolute bottom-6 right-6 w-10 h-10 border-r border-b" style={{ borderColor: colorHex.primary }}></div>
                                <div className="absolute top-12 left-12 text-[10px] font-mono text-gray-600 opacity-60">SYSTEM SPEC-11: COVERGEN</div>
                            </div>
                        );
                    case 7: // Dark Luxury (Premium Dark Theme)
                        return (
                            <div className="absolute inset-0 pointer-events-none z-0 bg-gray-100">
                                {/* Gold frame borders */}
                                <div className="absolute inset-8 border border-amber-600/30"></div>
                                <div className="absolute inset-10 border-2 border-amber-500/20"></div>
                                <div className="absolute top-[-200px] right-[-200px] w-[500px] h-[500px] rounded-full filter blur-[120px] opacity-[0.08]" style={{ backgroundColor: colorHex.primary }}></div>
                                <div className="absolute bottom-[-200px] left-[-200px] w-[500px] h-[500px] rounded-full filter blur-[120px] opacity-[0.08]" style={{ backgroundColor: colorHex.secondary }}></div>
                            </div>
                        );
                    case 8: // Editorial Magazine
                        return (
                            <div className="absolute inset-0 pointer-events-none z-0 bg-[#fbfaf7]">
                                <div className="absolute inset-x-12 top-12 h-[2px] bg-white"></div>
                                <div className="absolute inset-x-12 bottom-12 h-[2px] bg-white"></div>
                            </div>
                        );
                    case 9: // Diagonal Split
                        return (
                            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 794 1123" preserveAspectRatio="none">
                                <polygon points="0,0 794,0 794,540 0,380" fill={colorHex.primary} />
                                <polygon points="0,0 794,0 794,460 0,320" fill={colorHex.secondary} opacity="0.8" />
                                <path d="M 0 1000 L 794 1123 L 0 1123 Z" fill={colorHex.primary} opacity="0.1" />
                            </svg>
                        );
                    case 10: // Corporate Banner
                        return (
                            <div className="absolute inset-0 pointer-events-none z-0 bg-slate-50">
                                <div 
                                    className="absolute left-0 right-0 top-[380px] h-[340px] z-0 flex items-center justify-center shadow-lg" 
                                    style={{ background: `linear-gradient(135deg, ${colorHex.primary}, ${colorHex.secondary})` }}
                                ></div>
                                <div className="absolute inset-x-0 top-[374px] h-[6px] bg-slate-200"></div>
                                <div className="absolute inset-x-0 top-[720px] h-[6px] bg-slate-200"></div>
                            </div>
                        );
                    case 11: // Chevron Harmony
                        return (
                            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 794 1123" preserveAspectRatio="none">
                                {/* Top-Left Blue/Primary Chevron Stripes */}
                                <path d="M 0 0 L 280 0 L 440 160 L 440 240 L 0 70 Z" fill={colorHex.primary} opacity="0.9" />
                                <path d="M 0 0 L 160 0 L 320 160 L 320 240 L 0 50 Z" fill={colorHex.secondary} opacity="0.75" />
                                <path d="M 0 0 L 60 0 L 180 120 L 180 200 L 0 20 Z" fill="#e2e8f0" />

                                {/* Top-Right Orange/Secondary Chevron Stripes */}
                                <path d="M 440 0 L 580 0 L 794 214 L 794 330 L 530 66 Z" fill={colorHex.secondary} opacity="0.9" />
                                <path d="M 580 0 L 700 0 L 794 94 L 794 180 L 650 36 Z" fill={colorHex.primary} opacity="0.6" />
                                <path d="M 680 0 L 794 0 L 794 40 L 794 100 L 740 46 Z" fill="#e2e8f0" />

                                {/* Bottom-Left Small Matching Corner Stripes */}
                                <polygon points="0,980 143,1123 100,1123 0,1023" fill={colorHex.primary} opacity="0.9" />
                                <polygon points="0,1040 83,1123 50,1123 0,1073" fill={colorHex.secondary} opacity="0.75" />
                                <polygon points="0,1090 33,1123 10,1123 0,1100" fill="#e2e8f0" />
                            </svg>
                        );
                    default:
                        return null;
                }
            };

            // RENDER ACTIVE TEMPLATE TEXT LAYOUTS
            const renderTemplateContent = () => {
                const isDarkTheme = activeTemplate === 7;

                // Color overrides
                const themeTitleColor = isDarkTheme ? 'text-white' : 'text-slate-900';
                const themeSubColor = isDarkTheme ? 'text-gray-700' : 'text-slate-600';
                const themeProdiColor = isDarkTheme ? 'text-gray-800' : 'text-slate-800';
                const themePenulisColor = isDarkTheme ? 'text-gray-700 font-medium' : 'text-slate-700 font-semibold';
                const themeYearColor = isDarkTheme ? 'text-amber-500' : colorHex.text;

                switch (activeTemplate) {
                    case 1: // Geometric Tech (Traditional Right-heavy)
                        return (
                            <div className="absolute inset-0 z-10 p-16 flex flex-col justify-between">
                                {/* Logo (Top) */}
                                <div className="h-16 flex items-start">
                                    {logo ? (
                                        <img src={logo} alt="Logo" className="max-h-full max-w-[220px] object-contain" />
                                    ) : (
                                        <DefaultLogoSVG primaryColor={colorHex.primary} />
                                    )}
                                </div>

                                {/* Body Center */}
                                <div className="max-w-xl mt-12 mb-auto text-left">
                                    <h2 className="text-7xl font-extrabold tracking-tight mb-3" style={{ color: colorHex.primary }}>
                                        {tahun}
                                    </h2>
                                    <div className="w-16 h-1.5 rounded-full mb-6" style={{ backgroundColor: colorHex.secondary }}></div>
                                    <h1 className="text-5xl font-black leading-[1.1] tracking-tight uppercase whitespace-pre-line text-slate-900 drop-shadow-sm mb-4">
                                        {tema}
                                    </h1>
                                    <p className="text-lg leading-relaxed text-slate-600 border-l-4 pl-4 font-medium" style={{ borderColor: colorHex.primary }}>
                                        {subJudul}
                                    </p>
                                </div>

                                {/* Footer info */}
                                <div className="flex flex-col gap-6 pt-8 border-t border-slate-200/60">
                                    <div className="grid grid-cols-2 gap-8 items-end">
                                        <div className="text-left text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                                            {penulis}
                                        </div>
                                        <div className="text-right">
                                            <p className="text-base font-bold text-slate-900 whitespace-pre-line leading-tight">
                                                {prodi}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );

                    case 2: // Minimalist Bold (Sidebar Stripe)
                        return (
                            <div className="absolute inset-0 z-10 pl-24 pr-16 py-20 flex flex-col justify-between">
                                <div className="flex justify-between items-start">
                                    {logo ? (
                                        <img src={logo} alt="Logo" className="max-h-16 max-w-[200px] object-contain" />
                                    ) : (
                                        <DefaultLogoSVG primaryColor={colorHex.primary} />
                                    )}
                                    <span className="text-3xl font-extrabold text-gray-600">{tahun}</span>
                                </div>

                                <div className="my-auto max-w-xl">
                                    <h1 className="text-6xl font-black text-gray-900 leading-[1.05] tracking-tight uppercase whitespace-pre-line mb-6">
                                        {tema}
                                    </h1>
                                    <div className="w-24 h-1.5 rounded-full mb-6" style={{ backgroundColor: colorHex.primary }}></div>
                                    <p className="text-xl text-slate-600 font-light leading-relaxed">
                                        {subJudul}
                                    </p>
                                </div>

                                <div className="space-y-6">
                                    <div className="w-full h-[1px] bg-slate-200"></div>
                                    <div className="grid grid-cols-[1.2fr_1fr] gap-6 text-sm">
                                        <div>
                                            <h4 className="text-xs uppercase font-bold text-gray-600 tracking-wider mb-1">Dibuat Oleh:</h4>
                                            <p className="text-slate-800 font-semibold whitespace-pre-line leading-relaxed">{penulis.replace('Disusun oleh:\n', '')}</p>
                                        </div>
                                        <div>
                                            <h4 className="text-xs uppercase font-bold text-gray-600 tracking-wider mb-1">Afiliasi / Instansi:</h4>
                                            <p className="text-slate-800 font-bold whitespace-pre-line leading-tight">{prodi}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );

                    case 3: // Elegant Border (Academic Style - Centered)
                        return (
                            <div className="absolute inset-0 z-10 p-24 flex flex-col justify-between items-center text-center">
                                {/* Top Logo */}
                                <div className="h-16 flex items-center justify-center">
                                    {logo ? (
                                        <img src={logo} alt="Logo" className="max-h-full max-w-[200px] object-contain" />
                                    ) : (
                                        <DefaultLogoSVG primaryColor={colorHex.primary} />
                                    )}
                                </div>

                                {/* Body Center */}
                                <div className="max-w-xl my-auto">
                                    <h3 className="text-lg font-bold tracking-widest uppercase mb-4 text-gray-500">LAPORAN AKADEMIK</h3>
                                    
                                    <div className="w-16 h-[1px] mx-auto my-3" style={{ backgroundColor: colorHex.primary }}></div>
                                    
                                    <h1 className="text-4xl font-extrabold text-slate-900 leading-tight uppercase whitespace-pre-line tracking-wide my-4 font-heading">
                                        {tema}
                                    </h1>
                                    
                                    <div className="w-32 h-[1px] mx-auto my-6" style={{ backgroundColor: colorHex.primary }}></div>
                                    
                                    <p className="text-base italic text-gray-500 font-serif leading-relaxed px-4">
                                        {subJudul}
                                    </p>
                                </div>

                                {/* Bottom Info */}
                                <div className="space-y-6 w-full">
                                    <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50 py-3 px-6 border border-slate-100 rounded-lg max-w-sm mx-auto">
                                        {penulis}
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-base font-extrabold tracking-wide text-slate-900 whitespace-pre-line leading-tight uppercase">
                                            {prodi}
                                        </p>
                                        <p className="text-lg font-black" style={{ color: colorHex.primary }}>TAHUN {tahun}</p>
                                    </div>
                                </div>
                            </div>
                        );

                    case 4: // Abstract Splash (Modern Clean Left)
                        return (
                            <div className="absolute inset-0 z-10 p-20 flex flex-col justify-between">
                                <div className="flex justify-between items-center">
                                    <div className="h-14">
                                        {logo ? (
                                            <img src={logo} alt="Logo" className="max-h-full object-contain" />
                                        ) : (
                                            <DefaultLogoSVG primaryColor={colorHex.primary} />
                                        )}
                                    </div>
                                    <span className="px-3.5 py-1 text-xs font-bold uppercase tracking-widest rounded-full text-white" style={{ backgroundColor: colorHex.primary }}>
                                        FINAL REPORT
                                    </span>
                                </div>

                                <div className="my-auto max-w-xl">
                                    <h2 className="text-sm font-black uppercase tracking-[0.2em] mb-4" style={{ color: colorHex.primary }}>
                                        TAHUN PERIODE {tahun}
                                    </h2>
                                    <h1 className="text-5xl font-black text-slate-900 leading-tight uppercase whitespace-pre-line tracking-tight mb-4">
                                        {tema}
                                    </h1>
                                    <div className="w-16 h-2 rounded-full mb-6" style={{ backgroundColor: colorHex.secondary }}></div>
                                    <p className="text-lg text-slate-600 font-medium leading-relaxed">
                                        {subJudul}
                                    </p>
                                </div>

                                <div className="grid grid-cols-[1.5fr_1fr] gap-10 items-end pt-8 border-t border-slate-200">
                                    <p className="text-base font-bold text-slate-800 whitespace-pre-line leading-snug">
                                        {prodi}
                                    </p>
                                    <div className="text-right text-xs text-gray-500 whitespace-pre-line leading-relaxed font-mono">
                                        {penulis}
                                    </div>
                                </div>
                            </div>
                        );

                    case 5: // Corporate Wave (Business Standard)
                        return (
                            <div className="absolute inset-0 z-10 p-20 flex flex-col justify-between items-center text-center">
                                {/* Top Section on Wave (Light text) */}
                                <div className="h-16 flex items-center justify-center mt-2 z-20">
                                    <div className="bg-white/95 px-5 py-2.5 rounded-xl shadow-lg border border-white/20">
                                        {logo ? (
                                            <img src={logo} alt="Logo" className="max-h-10 max-w-[180px] object-contain" />
                                        ) : (
                                            <DefaultLogoSVG primaryColor={colorHex.primary} />
                                        )}
                                    </div>
                                </div>

                                {/* Middle Title */}
                                <div className="max-w-xl my-auto">
                                    <h3 className="text-5xl font-black tracking-tight" style={{ color: colorHex.primary }}>
                                        {tahun}
                                    </h3>
                                    <div className="w-16 h-1 bg-slate-300 mx-auto my-4 rounded-full"></div>
                                    <h1 className="text-4xl font-extrabold text-slate-900 leading-tight uppercase whitespace-pre-line mb-3">
                                        {tema}
                                    </h1>
                                    <p className="text-base text-gray-500 font-medium max-w-md mx-auto leading-relaxed">
                                        {subJudul}
                                    </p>
                                </div>

                                {/* Bottom Info on Wave (White text) */}
                                <div className="w-full z-20 mb-2">
                                    <div className="text-white text-xs whitespace-pre-line leading-relaxed opacity-90 mb-4 max-w-sm mx-auto">
                                        {penulis}
                                    </div>
                                    <div className="w-10 h-0.5 bg-white/40 mx-auto mb-3"></div>
                                    <p className="text-white font-extrabold text-base whitespace-pre-line leading-tight">
                                        {prodi}
                                    </p>
                                </div>
                            </div>
                        );

                    case 6: // Technical Grid (Scientific/Technical)
                        return (
                            <div className="absolute inset-0 z-10 p-20 flex flex-col justify-between">
                                {/* Top header with grid alignment */}
                                <div className="flex justify-between items-start">
                                    <div className="bg-white p-3 border border-slate-200 shadow-sm">
                                        {logo ? (
                                            <img src={logo} alt="Logo" className="max-h-12 max-w-[180px] object-contain" />
                                        ) : (
                                            <DefaultLogoSVG primaryColor={colorHex.primary} />
                                        )}
                                    </div>
                                    <div className="text-right font-mono text-xs text-gray-500 leading-none">
                                        <div>SYS.ID: STI-{tahun}</div>
                                        <div className="mt-1">SCALE: A4/297MM</div>
                                    </div>
                                </div>

                                {/* Technical Box Center */}
                                <div className="my-auto max-w-xl border-l-4 pl-6 py-4" style={{ borderColor: colorHex.primary }}>
                                    <span className="font-mono text-xs uppercase tracking-widest font-bold bg-slate-100 text-slate-700 px-2 py-0.5 border" style={{ color: colorHex.primary }}>
                                        DOKUMEN SPESIFIKASI TEKNIS
                                    </span>
                                    <h1 className="text-4xl font-black text-slate-900 leading-tight uppercase tracking-tight whitespace-pre-line mt-3 mb-2 font-heading">
                                        {tema}
                                    </h1>
                                    <p className="text-sm font-mono text-gray-500 leading-relaxed mb-4">
                                        &gt;_ {subJudul}
                                    </p>
                                    <div className="inline-flex gap-4 font-mono text-[11px] text-gray-600">
                                        <span>[VER: 2.0.6]</span>
                                        <span>[YEAR: {tahun}]</span>
                                    </div>
                                </div>

                                {/* Bottom grid card */}
                                <div className="border border-slate-200 bg-white/80 p-5 rounded-lg flex justify-between items-end">
                                    <div className="text-xs font-mono text-slate-600 whitespace-pre-line leading-relaxed">
                                        {penulis}
                                    </div>
                                    <div className="text-right max-w-xs">
                                        <p className="text-xs uppercase font-mono font-bold text-gray-600 mb-1">Institusi Afiliasi:</p>
                                        <p className="text-xs font-mono font-bold text-slate-800 whitespace-pre-line leading-tight">
                                            {prodi}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );

                    case 7: // Dark Luxury (Premium Gold Serif)
                        return (
                            <div className="absolute inset-0 z-10 p-24 flex flex-col justify-between items-center text-center text-white">
                                {/* Top Gold Logo */}
                                <div className="h-16 flex items-center justify-center">
                                    {logo ? (
                                        <img src={logo} alt="Logo" className="max-h-full max-w-[200px] object-contain invert brightness-200" />
                                    ) : (
                                        <div className="flex items-center gap-3">
                                            <svg className="w-12 h-12 text-amber-500" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <circle cx="32" cy="32" r="26" stroke="currentColor" strokeWidth="3" strokeDasharray="6 3" opacity="0.6" />
                                                <path d="M22 22 L42 42 M42 22 L22 42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                                                <circle cx="32" cy="32" r="8" fill="currentColor" />
                                            </svg>
                                            <div className="text-left font-sans">
                                                <div className="font-extrabold text-sm uppercase tracking-widest text-amber-500 leading-none">LUXURY</div>
                                                <div className="text-[8px] font-bold text-gray-600 tracking-wider">ANNUAL ECOSYSTEM</div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Luxury typography center */}
                                <div className="max-w-xl my-auto">
                                    <h3 className="text-sm font-bold tracking-[0.3em] text-amber-500 uppercase mb-4">LAPORAN EKSKLUSIF</h3>
                                    <div className="w-12 h-[1px] bg-amber-500/40 mx-auto my-3"></div>
                                    
                                    <h1 className="text-4xl font-extrabold text-white leading-snug uppercase tracking-wider my-4 font-serif">
                                        {tema}
                                    </h1>
                                    
                                    <div className="w-20 h-[1px] bg-amber-500/30 mx-auto my-5"></div>
                                    <p className="text-sm italic text-gray-700 font-serif leading-relaxed px-6">
                                        {subJudul}
                                    </p>
                                </div>

                                {/* Luxury footer */}
                                <div className="space-y-6 w-full">
                                    <div className="text-xs text-gray-600 whitespace-pre-line tracking-wider leading-relaxed border-t border-b border-amber-500/10 py-3 max-w-xs mx-auto">
                                        {penulis}
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs uppercase tracking-[0.2em] text-gray-600">Penerbit & Afiliasi</p>
                                        <p className="text-sm font-bold tracking-widest text-gray-800 whitespace-pre-line leading-tight uppercase font-serif">
                                            {prodi}
                                        </p>
                                        <p className="text-base font-extrabold text-amber-500 mt-2 font-serif">{tahun}</p>
                                    </div>
                                </div>
                            </div>
                        );

                    case 8: // Editorial Magazine (Big Bold Title Left)
                        return (
                            <div className="absolute inset-0 z-10 p-20 flex flex-col justify-between bg-[#fbfaf7]">
                                {/* Magazine top header */}
                                <div className="flex justify-between items-end border-b border-slate-900 pb-4">
                                    <span className="text-4xl font-black tracking-tighter text-gray-900 font-heading">
                                        EDISI.{tahun}
                                    </span>
                                    <div className="h-10">
                                        {logo ? (
                                            <img src={logo} alt="Logo" className="max-h-full object-contain" />
                                        ) : (
                                            <DefaultLogoSVG primaryColor={colorHex.primary} />
                                        )}
                                    </div>
                                </div>

                                {/* Middle block: Editorial layout splits */}
                                <div className="my-auto grid grid-cols-[1.5fr_1fr] gap-8 items-start">
                                    <div>
                                        <h1 className="text-[3.25rem] font-black text-gray-900 leading-[0.95] tracking-tight uppercase whitespace-pre-line font-heading mb-4">
                                            {tema}
                                        </h1>
                                        <div className="w-16 h-1 rounded-full" style={{ backgroundColor: colorHex.primary }}></div>
                                    </div>
                                    <div className="border-l border-slate-900 pl-6 py-2 space-y-4">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-600">TOPIK UTAMA:</h4>
                                        <p className="text-sm text-slate-700 leading-relaxed font-serif">
                                            {subJudul}
                                        </p>
                                        <div className="text-xs text-gray-500 whitespace-pre-line leading-relaxed font-mono">
                                            {penulis}
                                        </div>
                                    </div>
                                </div>

                                {/* Editorial Footer */}
                                <div className="flex justify-between items-center pt-4 border-t border-slate-300">
                                    <p className="text-xs uppercase tracking-widest font-extrabold text-gray-900">
                                        {prodi.split('\n')[0]}
                                    </p>
                                    <span className="text-xs font-bold text-gray-500">
                                        {prodi.split('\n')[1] || 'PORTFOLIO HUB'}
                                    </span>
                                </div>
                            </div>
                        );

                    case 9: // Diagonal Split (Text alignment layout)
                        return (
                            <div className="absolute inset-0 z-10 p-20 flex flex-col justify-between">
                                {/* Top Layout on colored area (White text) */}
                                <div className="flex justify-between items-start text-white">
                                    <div className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/10">
                                        {logo ? (
                                            <img src={logo} alt="Logo" className="max-h-12 max-w-[180px] object-contain invert brightness-200" />
                                        ) : (
                                            <div className="flex items-center gap-3">
                                                <svg className="w-12 h-12 text-white" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <circle cx="32" cy="32" r="26" stroke="currentColor" strokeWidth="3.5" strokeDasharray="6 3" opacity="0.6" />
                                                    <path d="M22 22 L42 42 M42 22 L22 42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                                                    <circle cx="32" cy="32" r="8" fill="currentColor" />
                                                </svg>
                                                <div className="text-left font-sans">
                                                    <div className="font-extrabold text-xs uppercase tracking-widest leading-none">SPLIT</div>
                                                    <div className="text-[8px] font-bold text-white/70 tracking-wider">ANNUAL HUB</div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-right">
                                        <h2 className="text-6xl font-black tracking-tighter leading-none">{tahun}</h2>
                                        <span className="text-xs font-bold uppercase tracking-widest opacity-80 mt-1 block">COVER LAPORAN</span>
                                    </div>
                                </div>

                                {/* Middle title on lower side (Slate text) */}
                                <div className="mt-48 mb-auto max-w-xl text-left">
                                    <h1 className="text-5xl font-black text-slate-900 leading-[1.05] tracking-tight uppercase whitespace-pre-line mb-3">
                                        {tema}
                                    </h1>
                                    <p className="text-lg text-slate-600 font-semibold pl-4 border-l-4" style={{ borderColor: colorHex.primary }}>
                                        {subJudul}
                                    </p>
                                </div>

                                {/* Footer details */}
                                <div className="grid grid-cols-[1.5fr_1fr] gap-8 items-end pt-8 border-t border-slate-200/80">
                                    <p className="text-base font-extrabold text-slate-800 whitespace-pre-line leading-snug">
                                        {prodi}
                                    </p>
                                    <div className="text-right text-xs text-gray-500 whitespace-pre-line leading-relaxed">
                                        {penulis}
                                    </div>
                                </div>
                            </div>
                        );

                    case 10: // Corporate Banner (Banner centered text)
                        return (
                            <div className="absolute inset-0 z-10 p-16 flex flex-col justify-between items-center text-center">
                                {/* Top section (Logo) */}
                                <div className="h-16 flex items-center justify-center mt-4">
                                    {logo ? (
                                        <img src={logo} alt="Logo" className="max-h-full max-w-[220px] object-contain" />
                                    ) : (
                                        <DefaultLogoSVG primaryColor={colorHex.primary} />
                                    )}
                                </div>

                                {/* Banner section contents (Inside the banner area) */}
                                <div className="absolute left-0 right-0 top-[400px] h-[300px] z-20 flex flex-col justify-center items-center px-20 text-white">
                                    <h1 className="text-4xl font-black leading-tight uppercase whitespace-pre-line tracking-wide drop-shadow-md">
                                        {tema}
                                    </h1>
                                    <div className="w-16 h-0.5 bg-white/50 my-4 rounded-full"></div>
                                    <p className="text-base text-white/90 max-w-lg font-medium leading-relaxed">
                                        {subJudul}
                                    </p>
                                </div>

                                {/* Bottom section (School/Writer info) */}
                                <div className="mt-auto space-y-6 w-full pb-6 z-20">
                                    <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed max-w-sm mx-auto">
                                        {penulis}
                                    </div>
                                    <div className="w-8 h-1 bg-slate-300 mx-auto rounded-full"></div>
                                    <div className="space-y-1">
                                        <p className="text-base font-extrabold text-slate-900 whitespace-pre-line leading-tight uppercase">
                                            {prodi}
                                        </p>
                                        <p className="text-lg font-black" style={{ color: colorHex.primary }}>TAHUN {tahun}</p>
                                    </div>
                                </div>
                            </div>
                        );

                    case 11: // Chevron Harmony (Geometric Chevron Left Aligned)
                        return (
                            <div className="absolute inset-0 z-10 p-20 flex flex-col justify-between">
                                {/* Logo Instansi (Left aligned) */}
                                <div className="h-16 flex items-start pl-4 mt-8">
                                    {logo ? (
                                        <img src={logo} alt="Logo" className="max-h-full max-w-[220px] object-contain" />
                                    ) : (
                                        <DefaultLogoSVG primaryColor={colorHex.primary} />
                                    )}
                                </div>

                                {/* Body Title & Subtitle (Left aligned with high contrast & spacing) */}
                                <div className="max-w-xl mt-12 mb-auto text-left pl-4">
                                    {/* Tahun dengan warna aksen sekunder */}
                                    <h2 className="text-6xl font-black tracking-tight mb-2" style={{ color: colorHex.secondary }}>
                                        {tahun}
                                    </h2>
                                    
                                    {/* Judul Utama dengan warna primer */}
                                    <h1 className="text-[40px] font-black leading-[1.1] tracking-tight uppercase text-slate-900 whitespace-pre-line mb-4 font-heading">
                                        {tema}
                                    </h1>
                                    
                                    {/* Keterangan Subjudul dengan border vertikal tipis */}
                                    {subJudul && (
                                        <p className="text-base leading-relaxed text-gray-500 font-medium pl-4 border-l-4" style={{ borderColor: colorHex.primary }}>
                                            {subJudul}
                                        </p>
                                    )}
                                </div>

                                {/* Bottom Section (Centered & Harmonious Info) */}
                                <div className="space-y-4 w-full text-center mt-auto pt-6">
                                    {/* Penulis / Tim Penyusun */}
                                    {penulis && (
                                        <div className="text-xs font-mono text-gray-500 whitespace-pre-line leading-relaxed max-w-md mx-auto">
                                            {penulis}
                                        </div>
                                    )}
                                    
                                    {/* Pembatas Oranye */}
                                    <div className="w-12 h-[3.5px] rounded-full mx-auto my-3" style={{ backgroundColor: colorHex.secondary }}></div>
                                    
                                    {/* Afiliasi Akademis / Nama Prodi */}
                                    <p className="text-[13px] font-bold text-slate-800 whitespace-pre-line leading-relaxed uppercase tracking-wide max-w-lg mx-auto">
                                        {prodi}
                                    </p>
                                </div>
                            </div>
                        );

                    default:
                        return null;
                }
            };

            return (
                <div className="flex flex-col lg:flex-row h-screen overflow-hidden text-gray-800">
                    
                    {/* ================= PANEL KIRI: FORM & KONTROL ================= */}
                    <div className="w-full lg:w-[480px] bg-white/90 backdrop-blur-2xl border-r border-gray-200 shadow-2xl z-20 flex flex-col no-print shrink-0 h-1/2 lg:h-full">
                        
                        {/* Header Panel */}
                        <div className="bg-white p-5 shrink-0 border-b border-gray-200 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-blue-600/10 rounded-xl text-blue-600 border border-blue-600/20">
                                    <i className="fa-solid fa-file-invoice text-xl"></i>
                                </div>
                                <div className="text-left">
                                    <h1 className="text-lg font-black bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent leading-none mb-1">
                                        Cover Generator
                                    </h1>
                                    <p className="text-[11px] text-gray-600 leading-none">Buat cover laporan A4 kustom & profesional</p>
                                </div>
                            </div>
                            
                            {/* Back to Hub Button */}
                            <a href="../../dashboard" className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-3 py-1.5 rounded-lg transition-colors border border-gray-200">
                                <i className="fa-solid fa-house mr-1 text-[10px]"></i> Hub
                            </a>
                        </div>
                        
                        {/* Quick Action buttons */}
                        <div className="flex gap-2 p-4 shrink-0 bg-white border-b border-gray-200">
                            <button 
                                onClick={handleDownloadPDF} 
                                disabled={isExporting} 
                                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-600 text-white py-3 px-4 rounded-xl flex justify-center items-center gap-2 hover:from-blue-700 hover:to-blue-700 font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-600/25 text-sm"
                            >
                                <i className={`fa-solid ${isExporting ? 'fa-spinner fa-spin' : 'fa-download'}`}></i>
                                {isExporting ? "Memproses PDF..." : "Unduh PDF"}
                            </button>
                            
                            <button 
                                onClick={() => window.print()} 
                                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-xl border border-gray-200 transition-colors flex items-center justify-center shadow-lg"
                                title="Cetak Cover (Browser)"
                            >
                                <i className="fa-solid fa-print text-base"></i>
                            </button>
                        </div>
                        
                        {/* Scrollable Control Settings */}
                        <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar">
                            
                            {/* 1. Pemilihan Template */}
                            <div className="space-y-3">
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                                    1. Pilih Template Cover ({templates.length})
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    {templates.map(tpl => (
                                        <button
                                            key={tpl.id}
                                            onClick={() => setActiveTemplate(tpl.id)}
                                            className={`p-3 rounded-xl text-left text-xs font-semibold flex items-center gap-2.5 transition-all border ${
                                                activeTemplate === tpl.id 
                                                    ? 'bg-blue-600/10 text-blue-600 border-blue-600/50 shadow-md shadow-blue-600/10 font-bold' 
                                                    : 'bg-white/60 hover:bg-gray-100 text-gray-600 border-gray-200'
                                            }`}
                                        >
                                            <i className={`fa-solid ${tpl.icon} text-[13px] ${activeTemplate === tpl.id ? 'text-blue-600' : 'text-gray-500'}`}></i>
                                            <span className="truncate">{tpl.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* 2. Kustomisasi Warna Aksen */}
                            <div className="space-y-3">
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                                    2. Warna Aksen Grafis
                                </label>
                                <div className="flex justify-between gap-1.5 bg-gray-100 p-2 border border-gray-200 rounded-xl">
                                    {Object.entries(colorPresets).map(([key, value]) => (
                                        <button
                                            key={key}
                                            onClick={() => setActiveColor(key)}
                                            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${value.hover} ${
                                                activeColor === key ? 'ring-2 ring-offset-2 ring-offset-slate-900 scale-110 shadow-lg' : 'hover:scale-105'
                                            }`}
                                            style={{ backgroundColor: value.primary }}
                                            title={value.name}
                                        >
                                            {activeColor === key && <i className="fa-solid fa-check text-white text-xs"></i>}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* 3. Unggah Logo */}
                            <div className="space-y-2">
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                                    3. Logo Instansi / Kampus
                                </label>
                                <div className="flex gap-3 items-center">
                                    <div className="flex-1 border-2 border-dashed border-gray-200 hover:border-gray-300 rounded-xl p-3.5 text-center hover:bg-gray-100/40 transition-colors cursor-pointer relative">
                                        <input 
                                            type="file" 
                                            accept="image/*" 
                                            onChange={handleLogoUpload} 
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                                        />
                                        <div className="flex items-center justify-center gap-2 text-gray-600">
                                            <i className="fa-solid fa-cloud-arrow-up text-lg text-gray-500"></i>
                                            <span className="text-xs font-medium">Klik untuk unggah gambar logo</span>
                                        </div>
                                    </div>
                                    {logo && (
                                        <button 
                                            onClick={() => setLogo(null)} 
                                            className="bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white transition-all w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                                            title="Hapus Logo"
                                        >
                                            <i className="fa-solid fa-trash"></i>
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* 4. Edit Konten Cover */}
                            <div className="space-y-4 pt-2">
                                <h3 className="font-bold text-gray-700 border-b border-gray-200 pb-2 flex items-center gap-2 text-xs uppercase tracking-widest">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                                    4. Konten Redaksi Cover
                                </h3>

                                {/* Tahun */}
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-semibold text-gray-600">Tahun Laporan</label>
                                    <input 
                                        type="text" 
                                        value={tahun} 
                                        onChange={(e) => setTahun(e.target.value)} 
                                        className="w-full bg-white/60 border border-gray-200 focus:border-blue-600/50 rounded-xl p-3 text-gray-900 placeholder-gray-400 focus:outline-none transition-all text-sm"
                                        placeholder="Contoh: 2026"
                                    />
                                </div>

                                {/* Tema Utama */}
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-semibold text-gray-600">Judul Utama / Tema Laporan</label>
                                    <textarea 
                                        value={tema} 
                                        onChange={(e) => setTema(e.target.value)} 
                                        rows="3"
                                        className="w-full bg-white/60 border border-gray-200 focus:border-blue-600/50 rounded-xl p-3 text-gray-900 placeholder-gray-400 focus:outline-none transition-all text-sm resize-none font-medium leading-relaxed"
                                        placeholder="Tulis judul utama laporan..."
                                    />
                                </div>

                                {/* Sub Judul */}
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-semibold text-gray-600">Sub-Judul / Keterangan Penjelas</label>
                                    <textarea 
                                        value={subJudul} 
                                        onChange={(e) => setSubJudul(e.target.value)} 
                                        rows="2"
                                        className="w-full bg-white/60 border border-gray-200 focus:border-blue-600/50 rounded-xl p-3 text-gray-900 placeholder-gray-400 focus:outline-none transition-all text-sm resize-none font-light leading-relaxed"
                                        placeholder="Tulis sub judul penjelas..."
                                    />
                                </div>

                                {/* Program Studi / Instansi */}
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-semibold text-gray-600">Program Studi / Nama Lembaga Instansi</label>
                                    <textarea 
                                        value={prodi} 
                                        onChange={(e) => setProdi(e.target.value)} 
                                        rows="2.5"
                                        className="w-full bg-white/60 border border-gray-200 focus:border-blue-600/50 rounded-xl p-3 text-gray-900 placeholder-gray-400 focus:outline-none transition-all text-sm resize-none leading-relaxed"
                                        placeholder="Nama prodi, fakultas, universitas..."
                                    />
                                </div>

                                {/* Penulis / Tim */}
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-semibold text-gray-600">Nama Penyusun / Penulis</label>
                                    <textarea 
                                        value={penulis} 
                                        onChange={(e) => setPenulis(e.target.value)} 
                                        rows="3.5"
                                        className="w-full bg-white/60 border border-gray-200 focus:border-blue-600/50 rounded-xl p-3 text-gray-900 placeholder-gray-400 focus:outline-none transition-all text-sm resize-none leading-relaxed font-mono text-xs"
                                        placeholder="Contoh: Disusun oleh: KELOMPOK 1..."
                                    />
                                </div>
                            </div>

                        </div>

                        {/* Footer Panel */}
                        <div className="bg-white p-4 shrink-0 text-center text-[10px] text-gray-500 border-t border-gray-200">
                            Cover Generator Premium &copy; 2026. Dioptimalkan khusus cetak kertas A4.
                        </div>
                    </div>

                    {/* ================= PANEL KANAN: PREVIEW KERTAS A4 ================= */}
                    <div className="flex-1 bg-white/80 flex items-center justify-center p-6 md:p-8 overflow-y-auto no-print relative h-1/2 lg:h-full">
                        
                        {/* Scale Indicator */}
                        <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-md px-3 py-1.5 border border-gray-200 rounded-lg text-[10px] font-mono text-gray-600 shadow-lg pointer-events-none select-none z-30">
                            <i className="fa-solid fa-expand mr-1.5"></i>
                            SKALA PREVIEW: {Math.round(scale * 100)}% (A4 RESOLUSI TINGGI)
                        </div>

                        {/* A4 PAPER CONTAINER */}
                        {/* A4 standard ratio: 210mm x 297mm (mapped to 794px x 1123px in screen resolution) */}
                        <div className="shadow-2xl hover:shadow-blue-600/10 rounded-lg transition-shadow duration-500 shrink-0 select-none z-10" style={{ transform: `scale(${scale})`, transformOrigin: 'center center' }}>
                            <div 
                                id="print-area"
                                ref={printAreaRef}
                                className="bg-white relative overflow-hidden shrink-0 select-text"
                                style={{ width: '794px', height: '1123px', borderRadius: '4px' }}
                            >
                                {/* Active Template Background Graphic */}
                                {renderTemplateBg()}

                                {/* Active Template Text Content & Alignments */}
                                {renderTemplateContent()}
                            </div>
                        </div>

                    </div>
                </div>
            );
        }

        // Render React Application
        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(<App />);