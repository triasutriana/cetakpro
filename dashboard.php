<?php
require_once 'auth/check_auth.php';
require_once __DIR__ . '/config/database.php';
$userRole = $_SESSION['role'] ?? 'user';
$userPlan = $_SESSION['plan'] ?? 'basic';

// Ambil data tools aktif dari database
try {
    $stmtTools = $pdo->query("SELECT * FROM tools WHERE status IN ('active', 'comingsoon') ORDER BY CASE WHEN sort_order = 0 THEN 9999 ELSE sort_order END ASC, CASE WHEN category = 'Desain' THEN 0 ELSE 1 END, created_at ASC");
    $toolsArray = $stmtTools->fetchAll(PDO::FETCH_ASSOC);
    // Ubah key desc_text menjadi desc agar cocok dengan JS lama
    foreach ($toolsArray as &$t) {
        $t['desc'] = $t['desc_text'];
    }
} catch (Exception $e) {
    $toolsArray = [];
}
$generatorsJson = json_encode($toolsArray);
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CetakPro Dashboard</title>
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
        .badge.comingsoon { background: #4f46e5; }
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

        /* Sidebar Collapsed Styles handled by JS and Tailwind */
    </style>
</head>
<body class="bg-white flex h-screen overflow-hidden">

    <!-- Sidebar -->
    <aside id="sidebar" class="w-64 border-r border-slate-200 bg-white flex-shrink-0 flex flex-col hidden lg:flex transition-all duration-300">
        <!-- Logo -->
        <div class="h-16 flex items-center px-6 border-b border-transparent mt-4 mb-2 overflow-hidden">
            <div class="w-8 h-8 bg-slate-900 rounded-lg flex shrink-0 items-center justify-center text-white mr-3">
                <i class="fa-solid fa-print"></i>
            </div>
            <div class="sidebar-text whitespace-nowrap transition-opacity duration-200">
                <h2 class="font-bold text-slate-900 leading-tight">CetakPro</h2>
                <p class="text-[0.65rem] text-slate-500">Professional Mastery</p>
            </div>
        </div>

        <!-- Menu -->
        <div class="flex-1 overflow-y-auto py-2 px-4 flex flex-col gap-1">
            <a href="home" class="sidebar-item">
                <i class="fa-solid fa-border-all sidebar-icon"></i> <span class="sidebar-text">Dashboard</span>
            </a>
            <a href="dashboard" class="sidebar-item active">
                <i class="fa-solid fa-wrench sidebar-icon"></i> <span class="sidebar-text">Super Tools</span>
            </a>
            <a href="template-center" class="sidebar-item">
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
            <div class="flex items-center">
                <button onclick="toggleMobileMenu()" class="lg:hidden text-slate-500 mr-4">
                    <i class="fa-solid fa-bars"></i>
                </button>
                <button onclick="toggleSidebar()" class="hidden lg:block text-slate-400 hover:text-indigo-600 transition-colors mr-4" title="Toggle Sidebar">
                    <i class="fa-solid fa-bars text-xl"></i>
                </button>
            </div>
            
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
                </div>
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
                
                <!-- Hero Section -->
                <div class="hero-box rounded-3xl p-8 md:p-10 mb-8 border border-slate-100">
                    <div class="hero-star"></div>
                    <div class="hero-content max-w-2xl">
                        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-100/80 text-blue-800 text-xs font-bold mb-4 backdrop-blur-sm border border-blue-200">
                            <i class="fa-solid fa-rocket text-blue-600"></i> <span id="tools-count-badge">Tersedia 30+ Alat Premium</span>
                        </div>
                        <h1 class="text-3xl md:text-4xl font-bold text-[#0c4a6e] mb-4 tracking-tight">Pusat Alat Percetakan Cerdas</h1>
                        <p class="text-slate-500 mb-8 leading-relaxed text-sm md:text-base">
                            Tingkatkan produktivitas dengan puluhan generator dan utilitas premium yang dirancang khusus untuk industri percetakan.<br>
                            Selesaikan tugas dalam hitungan menit.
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
                        <button class="filter-btn" data-cat="Tools Percetakan">Tools Percetakan</button>
                        <button class="filter-btn" data-cat="Tools AI">Tools AI</button>
                        <button class="filter-btn" data-cat="Tools Umum">Tools Umum</button>
                    </div>
                    <button class="text-slate-500 text-sm font-medium hover:text-slate-800 flex items-center gap-2 border border-slate-200 px-3 py-1.5 rounded-lg bg-white">
                        <i class="fa-solid fa-sliders"></i> Filter
                    </button>
                </div>

                <!-- Grid -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5" id="generators-grid">
                    <!-- Rendered via JS -->
                </div>
                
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

    <script>
        const userPlan = "<?php echo $userPlan; ?>";
        const userRole = "<?php echo $userRole; ?>";
        const generators = <?php echo $generatorsJson; ?>;
        
        // Colors for top blocks
        const bgClasses = ['bg-card-1', 'bg-card-2', 'bg-card-3', 'bg-card-4', 'bg-card-5', 'bg-card-6'];

        const gridEl = document.getElementById('generators-grid');
        const filterBtns = document.querySelectorAll('.filter-btn');

        function getCategoryColor(cat) {
            if (cat === 'Tools Percetakan') return 'text-emerald-700 bg-emerald-100';
            if (cat === 'Tools AI') return 'text-purple-700 bg-purple-100';
            if (cat === 'Tools Umum') return 'text-amber-700 bg-amber-100';
            return 'text-slate-600 bg-slate-100';
        }

        function render(category = 'all', query = '') {
            gridEl.innerHTML = '';
            
            const filtered = generators.filter(g => {
                const matchCat = category === 'all' || g.category === category;
                const matchSearch = (g.title || '').toLowerCase().includes(query) || (g.desc || '').toLowerCase().includes(query);
                return matchCat && matchSearch;
            });
                
            filtered.forEach((g, idx) => {
                const bgClass = bgClasses[idx % bgClasses.length];
                let badgeHtml = '';
                
                if (g.status === 'comingsoon') {
                    badgeHtml = "<div class='badge comingsoon z-10'>COMING SOON</div>";
                }
                
                const card = document.createElement('a');
                card.href = g.path;
                card.className = 'tool-card group' + (g.status === 'comingsoon' ? ' opacity-75' : '');
                
                if (g.status === 'comingsoon') {
                    card.href = '#';
                    card.onclick = (e) => { e.preventDefault(); alert('Fitur ini masih dalam tahap pengembangan dan akan segera hadir!'); };
                } else if (g.badge === 'PREMIUM' && userPlan === 'basic' && userRole !== 'admin') {
                    card.onclick = (e) => { e.preventDefault(); alert('Ini adalah fitur Premium. Hubungi Admin untuk upgrade!'); };
                }
                
                let cardTopHtml = '';
                if (g.thumbnail) {
                    cardTopHtml = "<div class='card-top relative overflow-hidden'>" + badgeHtml + "<img src='" + g.thumbnail + "' class='absolute inset-0 w-full h-full object-cover z-0'></div>";
                } else {
                    cardTopHtml = "<div class='card-top " + bgClass + "'>" + badgeHtml + "<i class='fa-solid " + g.icon + " card-icon z-0'></i></div>";
                }
                
                const catColor = getCategoryColor(g.category);
                
                card.innerHTML = cardTopHtml + "<div class='card-body'><div class='card-title group-hover:text-blue-600 transition-colors'>" + g.title + "</div><div class='card-desc'>" + g.desc + "</div><div class='card-footer mt-auto pt-3 border-t border-slate-100 flex justify-between items-center'><div class='text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider " + catColor + "'>" + g.category + "</div><div class='text-[11px] font-bold text-blue-600 group-hover:translate-x-1 transition-transform'>Buka Alat <i class='fa-solid fa-arrow-right ml-1'></i></div></div></div>";
                gridEl.appendChild(card);
            });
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
        function toggleSidebar() {
            const sidebar = document.getElementById('sidebar');
            const texts = sidebar.querySelectorAll('.sidebar-text');
            
            if (sidebar.classList.contains('w-64')) {
                sidebar.classList.remove('w-64');
                sidebar.classList.add('w-20');
                texts.forEach(t => {
                    t.classList.add('opacity-0');
                    setTimeout(() => t.classList.add('hidden'), 200);
                });
                localStorage.setItem('sidebar-state', 'collapsed');
            } else {
                sidebar.classList.remove('w-20');
                sidebar.classList.add('w-64');
                texts.forEach(t => {
                    t.classList.remove('hidden');
                    setTimeout(() => t.classList.remove('opacity-0'), 10);
                });
                localStorage.setItem('sidebar-state', 'expanded');
            }
        }

        // Initialize sidebar state
        if(localStorage.getItem('sidebar-state') === 'collapsed') {
            toggleSidebar(); // Apply collapsed state on load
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

        // Update badge count
        const countBadge = document.getElementById('tools-count-badge');
        if(countBadge) countBadge.textContent = 'Tersedia ' + generators.length + ' Alat Premium';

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


