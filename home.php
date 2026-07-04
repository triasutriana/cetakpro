<?php
require_once 'auth/check_auth.php';
require_once __DIR__ . '/config/database.php';
$userRole = $_SESSION['role'] ?? 'user';
$userPlan = $_SESSION['plan'] ?? 'basic';
$userName = $_SESSION['name'] ?? $_SESSION['email'] ?? 'Member';

// Hitung total template
try {
    $stmtTpl = $pdo->query("SELECT count(*) as count FROM templates");
    $totalTemplates = $stmtTpl->fetchColumn();
} catch (PDOException $e) {
    $totalTemplates = 0;
}
// Hitung total tools
try {
    $stmtTools = $pdo->query("SELECT count(*) as count FROM tools WHERE status IN ('active', 'comingsoon')");
    $totalTools = $stmtTools->fetchColumn();
} catch (PDOException $e) {
    $totalTools = 0;
}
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
        body { font-family: 'Inter', sans-serif; background-color: #f8fafc; color: #0f172a; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
        .hero-box { background-color: #f0f8fa; position: relative; overflow: hidden; }
        .hero-star {
            position: absolute; right: -80px; top: -120px; width: 400px; height: 400px;
            background: #d4eff6; clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
            z-index: 0; transform: rotate(15deg);
        }
        .hero-content { position: relative; z-index: 10; }
        .sidebar-item { display: flex; align-items: center; padding: 0.75rem 1rem; color: #64748b; font-size: 0.875rem; font-weight: 500; border-radius: 0.5rem; transition: all 0.2s; margin-bottom: 0.25rem; text-decoration: none; }
        .sidebar-item:hover { background-color: #f8fafc; color: #0f172a; }
        .sidebar-item.active { background-color: #eff6ff; color: #2563eb; font-weight: 600; }
        .sidebar-icon { width: 1.5rem; margin-right: 0.75rem; font-size: 1rem; text-align: center; }
        aside { transition: width 0.3s ease; }
        .sidebar-collapsed { width: 5.5rem !important; }
        .sidebar-collapsed .sidebar-text, .sidebar-collapsed .logo-text, .sidebar-collapsed .fa-chevron-down { display: none !important; }
        .sidebar-collapsed .sidebar-item { justify-content: center; padding: 0.75rem 0; }
        .sidebar-collapsed .sidebar-icon { margin-right: 0; font-size: 1.25rem; }
        .sidebar-collapsed #sidebar-toggle i { transform: rotate(180deg); }
        #sidebar-toggle i { transition: transform 0.3s ease; }
        
        .stat-card { background: white; border-radius: 16px; padding: 1.5rem; border: 1px solid #e2e8f0; display: flex; align-items: center; gap: 1rem; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); transition: transform 0.2s; }
        .stat-card:hover { transform: translateY(-4px); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05); }
        .stat-icon { width: 3rem; height: 3rem; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; }
    </style>
</head>
<body class="bg-white flex h-screen overflow-hidden">
    <!-- Sidebar -->
    <aside id="sidebar" class="w-64 border-r border-slate-200 bg-white flex-shrink-0 flex flex-col hidden lg:flex">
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
        <div class="flex-1 overflow-y-auto py-2 px-4 flex flex-col gap-1">
            <a href="home" class="sidebar-item active">
                <i class="fa-solid fa-border-all sidebar-icon"></i> <span class="sidebar-text">Dashboard</span>
            </a>
            <a href="dashboard" class="sidebar-item">
                <i class="fa-solid fa-wrench sidebar-icon"></i> <span class="sidebar-text">Super Tools</span>
            </a>
            <a href="template-center" class="sidebar-item">
                <i class="fa-regular fa-folder-open sidebar-icon"></i> <span class="sidebar-text">Template Center</span>
            </a>
        </div>
        <div class="p-4 border-t border-slate-100">
            <a href="settings" class="sidebar-item">
                <i class="fa-solid fa-gear sidebar-icon"></i> <span class="sidebar-text">Settings</span>
            </a>
            <a href="https://api.whatsapp.com/send?phone=6283187309128&text=Saya%20*Nama%20Kamu*%20Ingin%20Update%20fitur" target="_blank" class="sidebar-item">
                <i class="fa-regular fa-circle-question sidebar-icon"></i> <span class="sidebar-text">Support</span>
            </a>
        </div>
    </aside>

    <div class="flex-1 flex flex-col overflow-hidden">
        <header class="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-6 flex-shrink-0">
            <button onclick="toggleMobileMenu()" class="lg:hidden text-slate-500 mr-4"><i class="fa-solid fa-bars"></i></button>
            <div class="flex-1 max-w-xl relative">
                <h2 class="font-semibold text-slate-800">Overview</h2>
            </div>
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
                    <div id="profile-dropdown" class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 hidden z-50 transform opacity-0 scale-95 transition-all duration-200 origin-top-right">
                        <div class="p-2">
                            <?php if ($userRole === 'admin'): ?>
                            <a href="admin/index" class="w-full text-left px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors flex items-center"><i class="fa-solid fa-user-shield w-5 text-center mr-2"></i> Ke Panel Admin</a>
                            <?php endif; ?>
                            <a href="auth/logout" class="w-full text-left px-3 py-2 mt-1 text-sm text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center"><i class="fa-solid fa-arrow-right-from-bracket w-5 text-center mr-2"></i> Keluar</a>
                        </div>
                    </div>
                </div>
            </div>
        </header>

        <main class="flex-1 overflow-y-auto bg-white p-6 md:p-8 relative">
            <div class="max-w-[1400px] mx-auto">
                
                <div class="hero-box rounded-3xl p-8 md:p-10 mb-8 border border-slate-100">
                    <div class="hero-star"></div>
                    <div class="hero-content max-w-2xl">
                        <h1 class="text-3xl md:text-4xl font-bold text-[#0c4a6e] mb-4 tracking-tight">Selamat Datang, <?php echo htmlspecialchars(explode('@', $userName)[0]); ?>!</h1>
                        <p class="text-slate-500 mb-8 leading-relaxed text-sm md:text-base">
                            Ini adalah dashboard utama Anda. Pantau aktivitas, kelola proyek, dan akses cepat ke fitur favorit Anda dari satu tempat.
                        </p>
                        <div class="flex gap-4">
                            <a href="dashboard" class="bg-[#0c4a6e] hover:bg-[#072d42] text-white font-medium py-2.5 px-6 rounded-lg text-sm transition-colors shadow-sm inline-block">
                                Buka Super Tools
                            </a>
                        </div>
                    </div>
                </div>

                <h3 class="text-lg font-bold text-slate-800 mb-4">Ringkasan Sistem</h3>
                <div class="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
                    <div class="stat-card">
                        <div class="stat-icon bg-blue-50 text-blue-600"><i class="fa-solid fa-crown"></i></div>
                        <div>
                            <p class="text-xs text-slate-500 mb-1">Paket</p>
                            <p class="text-lg font-bold text-slate-800 capitalize"><?php echo htmlspecialchars($userPlan); ?></p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon bg-emerald-50 text-emerald-600"><i class="fa-solid fa-check-circle"></i></div>
                        <div>
                            <p class="text-xs text-slate-500 mb-1">Status</p>
                            <p class="text-lg font-bold text-slate-800">Aktif</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon bg-purple-50 text-purple-600"><i class="fa-solid fa-user-shield"></i></div>
                        <div>
                            <p class="text-xs text-slate-500 mb-1">Role</p>
                            <p class="text-lg font-bold text-slate-800 capitalize"><?php echo htmlspecialchars($userRole); ?></p>
                        </div>
                    </div>
                    <div class="stat-card border-indigo-100 bg-indigo-50/30">
                        <div class="stat-icon bg-indigo-50 text-indigo-600"><i class="fa-solid fa-wrench"></i></div>
                        <div>
                            <p class="text-xs text-indigo-600/70 font-semibold mb-1">Super Tools</p>
                            <p class="text-xl font-bold text-indigo-900"><?php echo $totalTools; ?> <span class="text-xs font-normal text-indigo-600/70">Alat</span></p>
                        </div>
                    </div>
                    <div class="stat-card border-rose-100 bg-rose-50/30">
                        <div class="stat-icon bg-rose-50 text-rose-600"><i class="fa-solid fa-layer-group"></i></div>
                        <div>
                            <p class="text-xs text-rose-600/70 font-semibold mb-1">Template Center</p>
                            <p class="text-xl font-bold text-rose-900"><?php echo $totalTemplates; ?> <span class="text-xs font-normal text-rose-600/70">Desain</span></p>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    <div class="bg-white border border-slate-200 rounded-2xl p-6">
                        <h4 class="font-bold text-slate-800 mb-4">Akses Cepat</h4>
                        <div class="space-y-3">
                            <a href="dashboard" class="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all group">
                                <div class="flex items-center gap-3">
                                    <div class="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center"><i class="fa-solid fa-wrench"></i></div>
                                    <div>
                                        <p class="font-medium text-slate-800 group-hover:text-indigo-600 transition-colors">Super Tools</p>
                                        <p class="text-xs text-slate-500">Akses semua alat percetakan</p>
                                    </div>
                                </div>
                                <i class="fa-solid fa-chevron-right text-slate-300"></i>
                            </a>
                            <a href="template-center" class="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all group">
                                <div class="flex items-center gap-3">
                                    <div class="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center"><i class="fa-regular fa-folder-open"></i></div>
                                    <div>
                                        <p class="font-medium text-slate-800 group-hover:text-rose-600 transition-colors">Template Center</p>
                                        <p class="text-xs text-slate-500">Download template siap edit</p>
                                    </div>
                                </div>
                                <i class="fa-solid fa-chevron-right text-slate-300"></i>
                            </a>
                        </div>
                    </div>
                    
                    <div class="bg-gradient-to-br from-[#0c4a6e] to-[#072d42] rounded-2xl p-6 text-white flex flex-col justify-center items-center text-center relative overflow-hidden">
                        <i class="fa-solid fa-rocket text-6xl text-white/10 absolute right-4 bottom-4"></i>
                        <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
                            <i class="fa-solid fa-bolt text-2xl"></i>
                        </div>
                        <h4 class="font-bold text-xl mb-2">Tingkatkan Produktivitas!</h4>
                        <p class="text-blue-100 text-sm mb-6 max-w-sm">Jelajahi berbagai tool yang dirancang khusus untuk mempermudah pekerjaan Anda sehari-hari.</p>
                        <a href="dashboard" class="bg-white text-[#0c4a6e] hover:bg-blue-50 font-semibold py-2 px-6 rounded-lg transition-colors text-sm">
                            Mulai Sekarang
                        </a>
                    </div>
                </div>

                <footer class="mt-12 pt-6 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 pb-4">
                    <p><strong>CetakPro</strong> &copy; 2026 CetakPro Indonesia. Industrial Precision.</p>
                </footer>
            </div>
        </main>
    </div>

    <script>
        const sidebar = document.getElementById('sidebar');
        const sidebarToggle = document.getElementById('sidebar-toggle');
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('sidebar-collapsed');
            if(sidebar.classList.contains('sidebar-collapsed')) localStorage.setItem('sidebar-state', 'collapsed');
            else localStorage.setItem('sidebar-state', 'expanded');
        });
        if(localStorage.getItem('sidebar-state') === 'collapsed') sidebar.classList.add('sidebar-collapsed');

        function toggleProfileMenu(event) {
            if (event) event.stopPropagation();
            const dropdown = document.getElementById('profile-dropdown');
            if (dropdown.classList.contains('hidden')) {
                dropdown.classList.remove('hidden');
                setTimeout(() => dropdown.classList.remove('opacity-0', 'scale-95'), 10);
            } else {
                dropdown.classList.add('opacity-0', 'scale-95');
                setTimeout(() => dropdown.classList.add('hidden'), 200);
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

        document.addEventListener('click', function(event) {
            const dropdown = document.getElementById('profile-dropdown');
            const profileBtn = document.getElementById('profile-btn');
            const notifDropdown = document.getElementById('notif-dropdown');
            const notifBtn = document.getElementById('notif-btn');
            if (dropdown && !dropdown.classList.contains('hidden')) {
                if (!profileBtn.contains(event.target) && !dropdown.contains(event.target)) {
                    dropdown.classList.add('opacity-0', 'scale-95');
                    setTimeout(() => dropdown.classList.add('hidden'), 200);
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
        document.addEventListener('DOMContentLoaded', loadNotifications);
        function toggleMobileMenu() {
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
</body>
</html>

