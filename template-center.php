<?php
require_once 'auth/check_auth.php';
require_once __DIR__ . '/config/database.php';

$userRole = $_SESSION['role'] ?? 'user';
$userPlan = $_SESSION['plan'] ?? 'basic';

// Ambil data template dari database
try {
    $stmtTpl = $pdo->query("SELECT id, title, desc_text as `desc`, icon, category, color, glow, status, badge, rating, users, driveUrl, thumbnail FROM templates ORDER BY created_at DESC");
    $templatesData = $stmtTpl->fetchAll(PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    $templatesData = [];
}

$tplActive = '0';
try {
    $stmtSet = $pdo->query("SELECT key_value FROM settings WHERE key_name = 'template_center_active'");
    $tplActive = $stmtSet->fetchColumn();
} catch(PDOException $e) {}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Template Center - CetakPro</title>
    <script src="https://cdn.tailwindcss.com">        function toggleMobileMenu() {
            const sidebar = document.getElementById('sidebar');
            if (sidebar.classList.contains('hidden')) {
                sidebar.classList.remove('hidden');
                sidebar.classList.add('absolute', 'z-50', 'h-full', 'shadow-2xl');
            } else {
                sidebar.classList.add('hidden');
                sidebar.classList.remove('absolute', 'z-50', 'h-full', 'shadow-2xl');
            }
        }
    </script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        body {
            font-family: 'Inter', sans-serif;
            background-color: #f8fafc;
            color: #0f172a;
        }
        /* Scrollbar styling */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

        .hero-box {
            background-color: #f0f8fa;
            position: relative;
            overflow: hidden;
        }
        .hero-star {
            position: absolute;
            right: -80px;
            top: -120px;
            width: 400px;
            height: 400px;
            background: #d4eff6;
            clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
            z-index: 0;
            transform: rotate(15deg);
        }
        .hero-content {
            position: relative;
            z-index: 10;
        }
        .filter-btn {
            background: #f8fafc;
            color: #64748b;
            border: 1px solid #e2e8f0;
            padding: 0.5rem 1rem;
            border-radius: 9999px;
            font-size: 0.875rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
        }
        .filter-btn:hover {
            border-color: #cbd5e1;
            background: white;
        }
        .filter-btn.active {
            background-color: #0c4a6e;
            color: white;
            border-color: #0c4a6e;
        }
        .tool-card {
            background: white;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
            transition: transform 0.2s, box-shadow 0.2s;
            display: flex;
            flex-direction: column;
            text-decoration: none;
            color: inherit;
            border: 1px solid #f1f5f9;
        }
        .tool-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);
        }
        .card-top {
            height: 120px;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .card-icon {
            font-size: 2.5rem;
            color: white;
            opacity: 0.95;
        }
        .badge {
            position: absolute;
            top: 12px;
            left: 12px;
            background: rgba(255,255,255,0.25);
            backdrop-filter: blur(4px);
            color: white;
            font-size: 0.6rem;
            font-weight: 800;
            padding: 2px 6px;
            border-radius: 4px;
        }
        .badge.premium { background: #ef4444; }
        .badge.new { background: #3b82f6; }
        .card-body {
            padding: 1rem;
            flex-grow: 1;
            display: flex;
            flex-direction: column;
        }
        .card-title {
            font-weight: 700;
            font-size: 0.95rem;
            color: #1e293b;
            margin-bottom: 0.5rem;
        }
        .card-desc {
            font-size: 0.75rem;
            color: #64748b;
            line-height: 1.5;
            margin-bottom: 1rem;
            flex-grow: 1;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }
        .card-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.75rem;
            color: #94a3b8;
            padding-top: 0.75rem;
            border-top: 1px solid #f1f5f9;
        }
        .rating {
            color: #ef4444;
            font-weight: 600;
        }
        .bg-card-1 { background-color: #6366f1; }
        .bg-card-2 { background-color: #1e293b; }
        .bg-card-3 { background-color: #0f766e; }
        .bg-card-4 { background-color: #7c3aed; }
        .bg-card-5 { background-color: #e11d48; }
        .bg-card-6 { background-color: #0284c7; }

        /* Modal Styles */
        .modal-active { opacity: 1 !important; pointer-events: auto !important; }
        .modal-active #template-modal-content { transform: scale(1) !important; }

        /* Sidebar Styles */
        .sidebar-item {
            display: flex;
            align-items: center;
            padding: 0.75rem 1rem;
            color: #64748b;
            font-size: 0.875rem;
            font-weight: 500;
            border-radius: 0.5rem;
            transition: all 0.2s;
            margin-bottom: 0.25rem;
            text-decoration: none;
        }
        .sidebar-item:hover {
            background-color: #f8fafc;
            color: #0f172a;
        }
        .sidebar-item.active {
            background-color: #eff6ff;
            color: #2563eb;
            font-weight: 600;
        }
        .sidebar-icon {
            width: 1.5rem;
            margin-right: 0.75rem;
            font-size: 1rem;
            text-align: center;
        }

        /* Sidebar Collapsed Styles */
        aside { transition: width 0.3s ease; }
        .sidebar-collapsed { width: 5.5rem !important; }
        .sidebar-collapsed .sidebar-text, 
        .sidebar-collapsed .logo-text,
        .sidebar-collapsed .fa-chevron-down { display: none !important; }
        .sidebar-collapsed .sidebar-item { justify-content: center; padding: 0.75rem 0; }
        .sidebar-collapsed .sidebar-icon { margin-right: 0; font-size: 1.25rem; }
        .sidebar-collapsed #sidebar-toggle i { transform: rotate(180deg); }
        #sidebar-toggle i { transition: transform 0.3s ease; }
    </style>
</head>
<body class="bg-white flex h-screen overflow-hidden">

    <!-- Sidebar -->
    <aside id="sidebar" class="w-64 border-r border-slate-200 bg-white flex-shrink-0 flex flex-col hidden lg:flex">
        <!-- Logo -->
        <div class="h-16 flex items-center px-6 border-b border-transparent mt-4 mb-2">
            <div class="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white mr-3">
                <i class="fa-solid fa-print"></i>
            </div>
            <div class="logo-text">
                <h2 class="font-bold text-slate-900 leading-tight">CetakPro</h2>
                <p class="text-[0.65rem] text-slate-500">Professional Mastery</p>
            </div>
            <button id="sidebar-toggle" class="ml-auto text-slate-400 hover:text-slate-600 border border-slate-200 rounded-full w-6 h-6 flex items-center justify-center shrink-0 transition-colors">
                <i class="fa-solid fa-chevron-left text-[10px]"></i>
            </button>
        </div>

        <!-- Menu -->
        <div class="flex-1 overflow-y-auto py-2 px-4 flex flex-col gap-1">
            <a href="home" class="sidebar-item">
                <i class="fa-solid fa-border-all sidebar-icon"></i> <span class="sidebar-text">Dashboard</span>
            </a>
            <a href="dashboard" class="sidebar-item">
                <i class="fa-solid fa-wrench sidebar-icon"></i> <span class="sidebar-text">Super Tools</span>
            </a>
            <a href="template-center" class="sidebar-item active">
                <i class="fa-regular fa-folder-open sidebar-icon"></i> <span class="sidebar-text">Template Center</span>
            </a>

        </div>

        <!-- Bottom Menu -->
        <div class="p-4 border-t border-slate-100">
            <a href="settings" class="sidebar-item">
                <i class="fa-solid fa-gear sidebar-icon"></i> <span class="sidebar-text">Settings</span>
            </a>
            <a href="https://api.whatsapp.com/send?phone=6283187309128&text=Saya%20*Nama%20Kamu*%20Ingin%20Update%20fitur" target="_blank" class="sidebar-item">
                <i class="fa-regular fa-circle-question sidebar-icon"></i> <span class="sidebar-text">Support</span>
            </a>
        </div>
    </aside>

    <!-- Main Content Wrapper -->
    <div class="flex-1 flex flex-col overflow-hidden">
        
        <!-- Topbar -->
        <header class="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-6 flex-shrink-0">
            <!-- Mobile Menu Toggle -->
            <button onclick="toggleMobileMenu()" class="lg:hidden text-slate-500 mr-4">
                <i class="fa-solid fa-bars"></i>
            </button>
            
            <!-- Search -->
            <div class="flex-1 max-w-xl relative">
                <i class="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                <input type="text" placeholder="Cari 1000+ template siap edit..." class="w-full bg-slate-50/50 border border-slate-200 rounded-full py-2 pl-10 pr-4 text-sm text-slate-700 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-all shadow-sm">
            </div>

            <!-- Right Icons -->
            <div class="flex items-center gap-5 ml-4">
                <div class="relative">
                    <button onclick="toggleNotificationMenu(event)" id="notif-btn" class="text-slate-400 hover:text-slate-600 relative">
                        <i class="fa-regular fa-bell text-lg"></i>
                        <span id="notif-badge" class="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white hidden items-center justify-center text-[8px] font-bold text-white">0</span>
                    </button>
                    <!-- Notification Dropdown -->
                    <div id="notif-dropdown" class="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 hidden z-50 transform opacity-0 scale-95 transition-all duration-200 origin-top-right overflow-hidden flex flex-col max-h-[400px]">
                        <div class="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <h3 class="font-bold text-slate-800 text-sm">Notifikasi</h3>
                        </div>
                        <div id="notif-list" class="overflow-y-auto flex-1 p-2 space-y-1">
                            <div class="p-4 text-center text-sm text-slate-500">Memuat...</div>
                        </div>
                    </div>
                </div>>
                <div class="relative">
                    <button onclick="toggleProfileMenu(event)" id="profile-btn" class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold text-xs flex items-center justify-center shadow-sm hover:ring-2 hover:ring-blue-400 cursor-pointer transition-all">
                        <?php echo $userRole === 'admin' ? 'A' : strtoupper(substr($_SESSION['email'] ?? 'U', 0, 1)); ?>
                    </button>
                    <!-- Dropdown Menu -->
                    <div id="profile-dropdown" class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 hidden z-50 transform opacity-0 scale-95 transition-all duration-200 origin-top-right">
                        <div class="p-2">
                            <?php if ($userRole === 'admin'): ?>
                            <a href="admin/index" class="w-full text-left px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors flex items-center">
                                <i class="fa-solid fa-user-shield w-5 text-center mr-2"></i> Ke Panel Admin
                            </a>
                            <?php endif; ?>
                            <a href="auth/logout" class="w-full text-left px-3 py-2 mt-1 text-sm text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center">
                                <i class="fa-solid fa-arrow-right-from-bracket w-5 text-center mr-2"></i> Keluar
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </header>

        <!-- Main Scrollable Area -->
        <main class="flex-1 overflow-y-auto bg-white p-6 md:p-8 relative">
            <div class="max-w-[1400px] mx-auto">
                
                <?php if ($tplActive === '1'): ?>
                    <!-- Hero Section -->
                    <div class="hero-box rounded-3xl p-8 md:p-10 mb-8 border border-slate-100">
                        <div class="hero-star"></div>
                        <div class="hero-content max-w-2xl">
                            <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-100/80 text-rose-800 text-xs font-bold mb-4 backdrop-blur-sm border border-rose-200">
                                <i class="fa-solid fa-layer-group text-rose-600"></i> <span>Tersedia <?php echo count($templatesData); ?> Template Premium</span>
                            </div>
                            <h1 class="text-3xl md:text-4xl font-bold text-[#0c4a6e] mb-4 tracking-tight">Galeri Template Percetakan</h1>
                            <p class="text-slate-500 mb-8 leading-relaxed text-sm md:text-base">
                                Akses ratusan template desain siap cetak (Spanduk, Kartu Nama, ID Card, Brosur) beresolusi tinggi.<br>Unduh dan modifikasi sesuka hati Anda.
                            </p>
                            <div class="flex gap-4">
                                <button class="bg-[#0c4a6e] hover:bg-[#072d42] text-white font-medium py-2.5 px-6 rounded-lg text-sm transition-colors shadow-sm">
                                    Jelajahi Semua
                                </button>
                                <button onclick="document.getElementById('features-modal').classList.remove('hidden')" class="bg-white hover:bg-slate-50 text-slate-700 font-medium py-2.5 px-6 rounded-lg border border-slate-200 text-sm transition-colors">
                                    Pelajari Fitur
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Filters -->
                    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                        <div class="flex gap-2 flex-wrap" id="category-filters">
                            <button class="filter-btn active" data-cat="all">Semua</button>
                            <button class="filter-btn" data-cat="Spanduk">Spanduk</button>
                            <button class="filter-btn" data-cat="Kartu Nama">Kartu Nama</button>
                            <button class="filter-btn" data-cat="Brosur">Brosur</button>
                            <button class="filter-btn" data-cat="Lainnya">Lainnya</button>
                        </div>
                        <button class="text-slate-500 text-sm font-medium hover:text-slate-800 flex items-center gap-2 border border-slate-200 px-3 py-1.5 rounded-lg bg-white">
                            <i class="fa-solid fa-sliders"></i> Filter
                        </button>
                    </div>

                    <!-- Grid -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5" id="generators-grid">
                        <!-- Rendered via JS -->
                    </div>
                <?php else: ?>
                    <!-- Coming Soon Section -->
                    <div class="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                        <div class="w-24 h-24 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-6 shadow-sm border border-rose-200">
                            <i class="fa-solid fa-rocket text-4xl"></i>
                        </div>
                        <h2 class="text-3xl md:text-4xl font-bold text-[#0c4a6e] mb-4">Template Center Segera Hadir!</h2>
                        <p class="text-slate-500 max-w-lg mx-auto text-base md:text-lg mb-8 leading-relaxed">
                            Kami sedang menyiapkan ratusan template premium siap cetak untuk membantu pekerjaan Anda. Pantau terus pembaruan dari kami!
                        </p>
                        <a href="dashboard" class="bg-[#0c4a6e] hover:bg-[#072d42] text-white font-medium py-3 px-8 rounded-xl transition-colors shadow-md flex items-center justify-center gap-2 w-fit mx-auto">
                            <i class="fa-solid fa-arrow-left"></i> Kembali ke Super Tools
                        </a>
                    </div>

                    <!-- Hidden elements to prevent JS errors -->
                    <div id="generators-grid" style="display: none;"></div>
                    <button class="filter-btn active hidden" data-cat="all"></button>
                <?php endif; ?>
                
                <!-- Footer -->
                <footer class="mt-12 pt-6 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 pb-4">
                    <p><strong>CetakPro</strong> &copy; 2026 CetakPro Indonesia. Industrial Precision.</p>
                    <div class="flex gap-4 mt-2 md:mt-0">
                        <a href="https://api.whatsapp.com/send?phone=6283187309128&text=Saya%20*Nama%20Kamu*%20Ingin%20Update%20fitur" target="_blank" class="hover:text-slate-800">Support</a>
                        <a href="#" class="hover:text-slate-800">Marketplace</a>
                        <a href="#" class="hover:text-slate-800">Privacy Policy</a>
                    </div>
                </footer>

            </div>
        </main>
    </div>

    <!-- Template Detail Modal -->
    <div id="template-modal" class="fixed inset-0 z-50 flex items-center justify-center opacity-0 pointer-events-none transition-opacity duration-300">
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onclick="closeTemplateModal()"></div>
        
        <!-- Modal Content -->
        <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 overflow-hidden transform scale-95 transition-transform duration-300" id="template-modal-content">
            <!-- Close Btn -->
            <button onclick="closeTemplateModal()" class="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full transition-colors z-10">
                <i class="fa-solid fa-xmark"></i>
            </button>
            
            <!-- Header Banner -->
            <div id="modal-banner" class="h-32 flex items-center justify-center relative overflow-hidden">
                <i id="modal-icon-large" class="fa-solid text-white/20 text-7xl absolute -right-4 -bottom-4 transform rotate-[-15deg]"></i>
                <div class="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-inner border border-white/30 z-10">
                    <i id="modal-icon" class="fa-solid text-3xl text-white drop-shadow-md"></i>
                </div>
            </div>
            
            <!-- Body -->
            <div class="p-6 md:p-8">
                <div class="flex items-center gap-2 mb-3">
                    <span id="modal-category" class="text-xs font-bold px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 tracking-wide uppercase"></span>
                    <span class="text-xs font-bold text-amber-500 flex items-center gap-1"><i class="fa-solid fa-star"></i> <span id="modal-rating"></span></span>
                </div>
                
                <h3 id="modal-title" class="text-2xl font-bold text-slate-800 mb-2 leading-tight"></h3>
                <p id="modal-desc" class="text-slate-600 text-sm leading-relaxed mb-8"></p>
                
                <!-- CTA -->
                <a href="#" id="modal-drive-btn" target="_blank" class="block w-full text-center bg-[#0c4a6e] hover:bg-[#072d42] text-white font-semibold py-3.5 px-6 rounded-xl transition-colors shadow-md hover:shadow-lg flex items-center justify-center gap-2">
                    <i class="fa-brands fa-google-drive text-lg"></i>
                    Unduh dari Google Drive
                </a>
            </div>
        </div>
    </div>

    <script>
        const userPlan = "<?php echo $userPlan; ?>";
        const userRole = "<?php echo $userRole; ?>";
        const generators = <?php echo json_encode($templatesData); ?>;
        
        // Colors for top blocks
        const bgClasses = ['bg-card-1', 'bg-card-2', 'bg-card-3', 'bg-card-4', 'bg-card-5', 'bg-card-6'];

        const gridEl = document.getElementById('generators-grid');
        const filterBtns = document.querySelectorAll('.filter-btn');

        function render(category = 'all', query = '') {
            gridEl.innerHTML = '';
            
            const filtered = generators.filter(g => {
                const matchCat = category === 'all' || g.category === category;
                const matchSearch = g.title.toLowerCase().includes(query) || g.desc.toLowerCase().includes(query);
                return matchCat && matchSearch;
            });
                
            filtered.forEach((g, idx) => {
                const bgClass = bgClasses[idx % bgClasses.length];
                let displayBadge = g.badge;
                let badgeClass = g.badge === 'PREMIUM' ? 'badge premium' : 'badge new';
                
                if (idx % 3 === 0) { displayBadge = 'FREE'; badgeClass = 'badge new'; }
                
                const card = document.createElement('a');
                card.href = "#";
                card.className = 'tool-card cursor-pointer';
                card.onclick = (e) => { 
                    e.preventDefault(); 
                    if (userPlan === 'basic' && userRole !== 'admin') {
                        document.getElementById('premium-modal').classList.remove('hidden');
                    } else {
                        openTemplateModal(g.id);
                    }
                };
                let cardTopContent = "";
                if (g.thumbnail) {
                    cardTopContent = "<div class='card-top overflow-hidden relative'><div class='" + badgeClass + " z-10'>" + displayBadge + "</div><img src='" + g.thumbnail + "' alt='" + g.title + "' class='w-full h-full object-cover absolute inset-0' /></div>";
                } else {
                    cardTopContent = "<div class='card-top " + bgClass + "'><div class='" + badgeClass + "'>" + displayBadge + "</div><i class='fa-solid " + g.icon + " card-icon'></i></div>";
                }

                card.innerHTML = cardTopContent + "<div class='card-body'><div class='card-title'>" + g.title + "</div><div class='card-desc'>" + g.desc + "</div><div class='card-footer'><div class='rating'><i class='fa-solid fa-star text-xs mr-1'></i> " + g.rating + "</div><div>" + g.users + " pengguna</div></div></div>";
                
                gridEl.appendChild(card);
            });
        }

        // Modal Functions
        function openTemplateModal(id) {
            const template = generators.find(g => g.id === id);
            if (!template) return;
            
            document.getElementById('modal-title').textContent = template.title;
            document.getElementById('modal-desc').textContent = template.desc;
            document.getElementById('modal-category').textContent = template.category;
            document.getElementById('modal-rating').textContent = template.rating;
            document.getElementById('modal-drive-btn').href = template.driveUrl;
            
            const banner = document.getElementById('modal-banner');
            if (template.thumbnail) {
                banner.className = 'h-32 md:h-48 relative overflow-hidden';
                banner.innerHTML = "<img src='" + template.thumbnail + "' class='w-full h-full object-cover' />";
            } else {
                banner.className = 'h-32 bg-gradient-to-r ' + template.color + ' flex items-center justify-center relative overflow-hidden';
                banner.innerHTML = "<i id='modal-icon-large' class='fa-solid " + template.icon + " text-white/20 text-7xl absolute -right-4 -bottom-4 transform rotate-[-15deg]'></i>" +
                                   "<div class='w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-inner border border-white/30 z-10'>" +
                                   "<i id='modal-icon' class='fa-solid " + template.icon + " text-3xl text-white drop-shadow-md'></i></div>";
            }
            
            // Show modal
            document.getElementById('template-modal').classList.add('modal-active');
        }

        function closeTemplateModal() {
            document.getElementById('template-modal').classList.remove('modal-active');
        }

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const query = document.querySelector('input[type="text"]').value.toLowerCase();
                render(btn.getAttribute('data-cat'), query);
            });
        });

        // Setup search input filter
        const searchInput = document.querySelector('input[type="text"]');
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const activeCat = document.querySelector('.filter-btn.active').getAttribute('data-cat');
            render(activeCat, query);
        });

        // Sidebar Toggle Logic
        const sidebar = document.getElementById('sidebar');
        const sidebarToggle = document.getElementById('sidebar-toggle');
        
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('sidebar-collapsed');
            
            // Toggle localstorage preference
            if(sidebar.classList.contains('sidebar-collapsed')){
                localStorage.setItem('sidebar-state', 'collapsed');
            } else {
                localStorage.setItem('sidebar-state', 'expanded');
            }
        });

        // Initialize sidebar state
        if(localStorage.getItem('sidebar-state') === 'collapsed') {
            sidebar.classList.add('sidebar-collapsed');
        }

        // Profile Dropdown Logic
        function toggleProfileMenu(event) {
            if (event) event.stopPropagation();
            const dropdown = document.getElementById('profile-dropdown');
            
            if (dropdown.classList.contains('hidden')) {
                dropdown.classList.remove('hidden');
                setTimeout(() => {
                    dropdown.classList.remove('opacity-0', 'scale-95');
                }, 10);
            } else {
                dropdown.classList.add('opacity-0', 'scale-95');
                setTimeout(() => {
                    dropdown.classList.add('hidden');
                }, 200);
            }
        }

        function toggleNotificationMenu(event) {
            if (event) event.stopPropagation();
            const dropdown = document.getElementById('notif-dropdown');
            
            if (dropdown.classList.contains('hidden')) {
                dropdown.classList.remove('hidden');
                setTimeout(() => {
                    dropdown.classList.remove('opacity-0', 'scale-95');
                }, 10);
                // Tandai sudah dibaca saat dibuka
                fetch('api/mark_notification_read.php', { method: 'POST' }).then(() => {
                    document.getElementById('notif-badge').classList.add('hidden');
                });
            } else {
                dropdown.classList.add('opacity-0', 'scale-95');
                setTimeout(() => {
                    dropdown.classList.add('hidden');
                }, 200);
            }
        }

        // Close dropdown when clicking outside
        document.addEventListener('click', function(event) {
            const dropdown = document.getElementById('profile-dropdown');
            const profileBtn = document.getElementById('profile-btn');
            const notifDropdown = document.getElementById('notif-dropdown');
            const notifBtn = document.getElementById('notif-btn');
            
            if (dropdown && !dropdown.classList.contains('hidden')) {
                if (!profileBtn.contains(event.target) && !dropdown.contains(event.target)) {
                    dropdown.classList.add('opacity-0', 'scale-95');
                    setTimeout(() => {
                        dropdown.classList.add('hidden');
                    }, 200);
                }
            }
            if (notifDropdown && !notifDropdown.classList.contains('hidden')) {
                if (!notifBtn.contains(event.target) && !notifDropdown.contains(event.target)) {
                    notifDropdown.classList.add('opacity-0', 'scale-95');
                    setTimeout(() => {
                        notifDropdown.classList.add('hidden');
                    }, 200);
                }
            }
        });

        // Load Notifikasi
        function loadNotifications() {
            fetch('api/get_notifications.php')
            .then(response => response.json())
            .then(data => {
                if(data.status === 'success') {
                    if(data.unread_count > 0) {
                        const badge = document.getElementById('notif-badge');
                        badge.textContent = data.unread_count;
                        badge.classList.remove('hidden');
                        badge.classList.add('flex');
                    }
                    
                    const list = document.getElementById('notif-list');
                    if(data.notifications.length === 0) {
                        list.innerHTML = '<div class="p-4 text-center text-sm text-slate-500">Belum ada notifikasi.</div>';
                        return;
                    }
                    
                    list.innerHTML = '';
                    data.notifications.forEach(n => {
                        let icon = '<i class="fa-solid fa-circle-info text-blue-500"></i>';
                        if(n.type === 'update') icon = '<i class="fa-solid fa-circle-check text-emerald-500"></i>';
                        if(n.type === 'promo') icon = '<i class="fa-solid fa-star text-amber-500"></i>';
                        if(n.type === 'alert') icon = '<i class="fa-solid fa-circle-exclamation text-rose-500"></i>';
                        
                        let html = `
                            <div class="p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer ${n.is_read == 1 ? 'opacity-70' : 'bg-blue-50/50'}" ${n.link ? `onclick="window.open('${n.link}', '_blank')"` : ''}>
                                <div class="flex gap-3 items-start">
                                    <div class="mt-1">${icon}</div>
                                    <div>
                                        <h4 class="text-sm font-bold text-slate-800">${n.title}</h4>
                                        <p class="text-xs text-slate-600 mt-0.5 line-clamp-2">${n.message}</p>
                                        <span class="text-[10px] text-slate-400 mt-1 block">${new Date(n.created_at).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', hour: '2-digit', minute:'2-digit'})}</span>
                                    </div>
                                </div>
                            </div>
                        `;
                        list.innerHTML += html;
                    });
                }
            });
        }
        
        // Panggil loadNotifications saat halaman dimuat
        document.addEventListener('DOMContentLoaded', loadNotifications);

        // Initial render
        render();        function toggleMobileMenu() {
            const sidebar = document.getElementById('sidebar');
            if (sidebar.classList.contains('hidden')) {
                sidebar.classList.remove('hidden');
                sidebar.classList.add('absolute', 'z-50', 'h-full', 'shadow-2xl');
            } else {
                sidebar.classList.add('hidden');
                sidebar.classList.remove('absolute', 'z-50', 'h-full', 'shadow-2xl');
            }
        }
    </script>
    <!-- Modal Pelajari Fitur -->
    <div id="features-modal" class="fixed inset-0 z-[100] hidden">
        <!-- Backdrop -->
        <div class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onclick="document.getElementById('features-modal').classList.add('hidden')"></div>
        <!-- Modal Content -->
        <div class="fixed inset-0 flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden relative transform transition-all">
                <div class="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 class="text-xl font-bold text-slate-800">Panduan Fitur CetakPro</h3>
                    <button onclick="document.getElementById('features-modal').classList.add('hidden')" class="text-slate-400 hover:text-slate-600 transition-colors">
                        <i class="fa-solid fa-xmark text-xl"></i>
                    </button>
                </div>
                <div class="p-6 overflow-y-auto">
                    <div class="space-y-6">
                        <!-- Fitur Super Tools -->
                        <div>
                            <h4 class="flex items-center gap-2 text-lg font-bold text-[#0c4a6e] mb-3">
                                <i class="fa-solid fa-wrench text-blue-500"></i> Super Tools
                            </h4>
                            <p class="text-sm text-slate-600 mb-4">Super Tools adalah kumpulan aplikasi cerdas (generator) berbasis web untuk mempercepat alur kerja Anda, mulai dari pembuatan nota otomatis, hapus background dengan AI, hingga layout foto instan.</p>
                            <ul class="list-disc pl-5 text-sm text-slate-600 space-y-1.5">
                                <li><strong>Produktivitas:</strong> Fitur untuk mempercepat pekerjaan berulang seperti Nomorator, Generator Barcode, dan Kalkulator Harga Cetak.</li>
                                <li><strong>Desain & AI:</strong> Membantu manipulasi gambar seperti Hapus Background AI, Generator Mockup, dan Upscale Gambar.</li>
                                <li><strong>Manajemen & Utilitas:</strong> Pembuatan nota, kwitansi, invoice otomatis, hingga konversi format file.</li>
                            </ul>
                        </div>
                        <!-- Template Center -->
                        <div>
                            <h4 class="flex items-center gap-2 text-lg font-bold text-[#e11d48] mb-3">
                                <i class="fa-regular fa-folder-open text-rose-500"></i> Template Center
                            </h4>
                            <p class="text-sm text-slate-600 mb-4">Ribuan template premium siap pakai yang bisa Anda download secara instan untuk berbagai kebutuhan percetakan.</p>
                            <ul class="list-disc pl-5 text-sm text-slate-600 space-y-1.5">
                                <li><strong>Lengkap:</strong> Mulai dari Undangan, Kartu Nama, Brosur, Stiker, hingga Buku Yasin.</li>
                                <li><strong>Kategori Rapi:</strong> Semua desain dikelompokkan agar mudah dicari (Spanduk, Brosur, Kartu Nama, Lainnya).</li>
                                <li><strong>Siap Cetak:</strong> Template beresolusi tinggi dengan settingan warna yang aman untuk mesin cetak.</li>
                            </ul>
                        </div>
                        <!-- Hak Akses -->
                        <div class="bg-blue-50/50 rounded-xl p-4 border border-blue-100">
                            <h4 class="flex items-center gap-2 text-sm font-bold text-blue-800 mb-2">
                                <i class="fa-solid fa-crown text-amber-500"></i> Hak Akses Premium
                            </h4>
                            <p class="text-sm text-blue-700/80">
                                Sebagian besar alat dan template eksklusif memerlukan paket <strong>Premium</strong>. Jika Anda pengguna Basic, silakan hubungi Admin melalui menu <strong>Support</strong> di samping kiri untuk melakukan upgrade akun Anda.
                            </p>
                        </div>
                    </div>
                </div>
                <div class="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                    <button onclick="document.getElementById('features-modal').classList.add('hidden')" class="bg-[#0c4a6e] hover:bg-[#072d42] text-white font-medium py-2 px-6 rounded-lg text-sm transition-colors">
                        Mengerti
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Modal Premium (untuk Akun Standar) -->
    <div id="premium-modal" class="fixed inset-0 z-[100] hidden">
        <div class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onclick="document.getElementById('premium-modal').classList.add('hidden')"></div>
        <div class="fixed inset-0 flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col overflow-hidden relative transform transition-all text-center">
                <div class="p-8">
                    <div class="w-20 h-20 bg-amber-100 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-5">
                        <i class="fa-solid fa-crown text-4xl"></i>
                    </div>
                    <h3 class="text-2xl font-bold text-slate-800 mb-2">Akses Terbatas</h3>
                    <p class="text-slate-600 text-sm mb-4 leading-relaxed">
                        Halo kak! Akun Standar Anda belum memiliki akses ke Galeri Template. Yuk upgrade ke Paket Premium untuk membuka kunci ribuan template siap pakai!
                    </p>
                    <div class="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-6">
                        <p class="text-amber-800 text-xs font-semibold">
                            💡 Gunakan Voucher <strong>CETAKPROMELESAT</strong> untuk mendapatkan harga spesial hanya 99k!
                        </p>
                    </div>
                    <div class="space-y-3">
                        <a href="https://wa.me/62895602488558?text=Halo%20Admin%20CetakPro,%20saya%20mau%20upgrade%20akun%20Standar%20ke%20Premium%20menggunakan%20voucher%20CETAKPROMELESAT" target="_blank" class="block w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-semibold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2">
                            <i class="fa-brands fa-whatsapp text-lg"></i> Hubungi Admin via WhatsApp
                        </a>
                        <a href="https://lynk.id/gallerycreative" target="_blank" class="block w-full bg-[#0c4a6e] hover:bg-[#072d42] text-white font-semibold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2">
                            <i class="fa-solid fa-cart-shopping text-lg"></i> Beli Otomatis di Sini
                        </a>
                    </div>
                </div>
                <button onclick="document.getElementById('premium-modal').classList.add('hidden')" class="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors">
                    <i class="fa-solid fa-xmark text-xl"></i>
                </button>
            </div>
        </div>
    </div>

    <!-- Modal Demo -->
    <div id="demo-modal" class="fixed inset-0 z-[100] hidden">
        <div class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onclick="document.getElementById('demo-modal').classList.add('hidden')"></div>
        <div class="fixed inset-0 flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col overflow-hidden relative transform transition-all text-center">
                <div class="p-8">
                    <div class="w-20 h-20 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-5">
                        <i class="fa-solid fa-lock text-4xl"></i>
                    </div>
                    <h3 class="text-2xl font-bold text-slate-800 mb-2">Hanya Mode Tampilan Lengkap</h3>
                    <p class="text-slate-600 text-sm mb-4 leading-relaxed">
                        Halo kak! 👋 Saat ini Anda sedang mengeksplorasi menggunakan akun Demo (Hanya Mode Tampilan Lengkap). Untuk bisa mengeksekusi semua alat cerdas ini dan mengunduh template siap pakai, yuk upgrade ke paket berbayar sekarang!
                    </p>
                    <div class="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-6">
                        <p class="text-blue-800 text-xs font-semibold text-center">
                            💡 Nikmati akses lifetime hanya Rp 99k, tanpa biaya langganan bulanan maupun tahunan, dan pastinya selalu dapat update terbaru!
                        </p>
                    </div>
                    <div class="space-y-3">
                        <a href="https://wa.me/62895602488558?text=Halo%20Admin%20CetakPro,%20saya%20mau%20upgrade%20akun%20saya" target="_blank" class="block w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-semibold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2">
                            <i class="fa-brands fa-whatsapp text-lg"></i> Hubungi Admin via WhatsApp
                        </a>
                        <a href="https://lynk.id/gallerycreative" target="_blank" class="block w-full bg-[#0c4a6e] hover:bg-[#072d42] text-white font-semibold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2">
                            <i class="fa-solid fa-cart-shopping text-lg"></i> Beli Otomatis di Sini
                        </a>
                    </div>
                </div>
                <button onclick="document.getElementById('demo-modal').classList.add('hidden')" class="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors">
                    <i class="fa-solid fa-xmark text-xl"></i>
                </button>
            </div>
        </div>
    </div>
</body>
</html>


