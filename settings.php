<?php
require_once 'auth/check_auth.php';
require_once __DIR__ . '/config/database.php';

$userId = $_SESSION['user_id'] ?? 0;
$userRole = $_SESSION['role'] ?? 'user';
$userPlan = $_SESSION['plan'] ?? 'basic';
$userName = $_SESSION['name'] ?? $_SESSION['email'] ?? 'Member';

$msg = '';
$msgType = '';

// Handle POST actions
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action'])) {
    if ($_POST['action'] === 'change_password') {
        $oldPassword = $_POST['old_password'] ?? '';
        $newPassword = $_POST['new_password'] ?? '';
        $confirmPassword = $_POST['confirm_password'] ?? '';

        if (empty($oldPassword) || empty($newPassword) || empty($confirmPassword)) {
            $msg = "Semua field harus diisi.";
            $msgType = "error";
        } elseif ($newPassword !== $confirmPassword) {
            $msg = "Password baru dan konfirmasi tidak cocok.";
            $msgType = "error";
        } else {
            // Verify old password
            $stmt = $pdo->prepare("SELECT password FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            $dbUser = $stmt->fetch();

            if ($dbUser && password_verify($oldPassword, $dbUser['password'])) {
                // Update password
                $newHash = password_hash($newPassword, PASSWORD_DEFAULT);
                $updateStmt = $pdo->prepare("UPDATE users SET password = ? WHERE id = ?");
                if ($updateStmt->execute([$newHash, $userId])) {
                    $msg = "Password berhasil diubah.";
                    $msgType = "success";
                } else {
                    $msg = "Gagal mengubah password. Silakan coba lagi.";
                    $msgType = "error";
                }
            } else {
                $msg = "Password lama salah.";
                $msgType = "error";
            }
        }
    }
}

// Fetch user data
$stmtUser = $pdo->prepare("SELECT * FROM users WHERE id = ?");
$stmtUser->execute([$userId]);
$userData = $stmtUser->fetch();

$userStatus = $userData['status'] ?? 'active';
$userExpiredAt = $userData['expired_at'] ?? '';
$userEmail = $userData['email'] ?? '';
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CetakPro - Settings</title>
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
            <a href="home" class="sidebar-item">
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
            <a href="settings" class="sidebar-item active">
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
                <h2 class="font-semibold text-slate-800">Pengaturan Akun</h2>
            </div>
            <div class="flex items-center gap-5 ml-4">
                <button class="text-slate-400 hover:text-slate-600 relative"><i class="fa-regular fa-bell"></i></button>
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
            <div class="max-w-4xl mx-auto">
                
                <?php if ($msg): ?>
                    <div class="p-4 mb-6 rounded-xl border text-sm font-medium <?php echo $msgType === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'; ?>">
                        <i class="fa-solid <?php echo $msgType === 'success' ? 'fa-check-circle' : 'fa-circle-exclamation'; ?> mr-2"></i>
                        <?php echo htmlspecialchars($msg); ?>
                    </div>
                <?php endif; ?>

                <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <!-- Left Column: Account Info -->
                    <div class="lg:col-span-1 space-y-6">
                        <div class="bg-white rounded-2xl border border-slate-200 p-6">
                            <div class="flex items-center gap-4 mb-6">
                                <div class="w-16 h-16 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 text-white font-bold text-2xl flex items-center justify-center shadow-sm">
                                    <?php echo strtoupper(substr($userEmail, 0, 1)); ?>
                                </div>
                                <div>
                                    <h3 class="font-bold text-slate-800 text-lg"><?php echo htmlspecialchars(explode('@', $userEmail)[0]); ?></h3>
                                    <p class="text-xs text-slate-500 capitalize"><?php echo htmlspecialchars($userRole); ?></p>
                                </div>
                            </div>
                            
                            <div class="space-y-4">
                                <div>
                                    <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Email Account</p>
                                    <p class="text-sm font-medium text-slate-800 break-all"><?php echo htmlspecialchars($userEmail); ?></p>
                                </div>
                                <div>
                                    <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Status</p>
                                    <?php if ($userStatus === 'active'): ?>
                                        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-700 text-xs font-bold">
                                            <i class="fa-solid fa-check"></i> AKTIF
                                        </span>
                                    <?php else: ?>
                                        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-100 text-rose-700 text-xs font-bold">
                                            <i class="fa-solid fa-ban"></i> DIBLOKIR
                                        </span>
                                    <?php endif; ?>
                                </div>
                                <div>
                                    <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Paket Langganan</p>
                                    <p class="text-sm font-bold text-indigo-600 capitalize">
                                        <i class="fa-solid fa-crown text-amber-500 mr-1"></i> <?php echo htmlspecialchars($userPlan); ?>
                                    </p>
                                </div>
                                <?php if ($userPlan !== 'basic' && !empty($userExpiredAt)): ?>
                                <div>
                                    <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Berlaku Hingga</p>
                                    <p class="text-sm font-medium text-slate-800"><?php echo date('d M Y', strtotime($userExpiredAt)); ?></p>
                                </div>
                                <?php endif; ?>
                            </div>
                        </div>
                    </div>

                    <!-- Right Column: Change Password -->
                    <div class="lg:col-span-2">
                        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                            <div class="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                                <h3 class="font-bold text-slate-800 flex items-center gap-2">
                                    <i class="fa-solid fa-lock text-slate-400"></i> Keamanan Akun
                                </h3>
                                <p class="text-xs text-slate-500 mt-1">Perbarui password Anda secara berkala untuk menjaga keamanan akun.</p>
                            </div>
                            
                            <form action="" method="POST" class="p-6">
                                <input type="hidden" name="action" value="change_password">
                                
                                <div class="space-y-5">
                                    <div>
                                        <label class="block text-sm font-semibold text-slate-700 mb-1.5">Password Lama</label>
                                        <input type="password" name="old_password" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all outline-none" placeholder="Masukkan password saat ini">
                                    </div>
                                    
                                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label class="block text-sm font-semibold text-slate-700 mb-1.5">Password Baru</label>
                                            <input type="password" name="new_password" required minlength="6" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all outline-none" placeholder="Minimal 6 karakter">
                                        </div>
                                        <div>
                                            <label class="block text-sm font-semibold text-slate-700 mb-1.5">Konfirmasi Password Baru</label>
                                            <input type="password" name="confirm_password" required minlength="6" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all outline-none" placeholder="Ulangi password baru">
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="mt-8 flex justify-end">
                                    <button type="submit" class="bg-[#0c4a6e] hover:bg-[#072d42] text-white font-medium py-2.5 px-6 rounded-xl text-sm transition-colors shadow-sm flex items-center gap-2">
                                        <i class="fa-solid fa-save"></i> Simpan Password
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                <footer class="mt-12 pt-6 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 pb-4">
                    <p><strong>CetakPro</strong> &copy; 2026 CetakPro Indonesia.</p>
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
        document.addEventListener('click', function(event) {
            const dropdown = document.getElementById('profile-dropdown');
            const profileBtn = document.getElementById('profile-btn');
            if (dropdown && !dropdown.classList.contains('hidden')) {
                if (!profileBtn.contains(event.target) && !dropdown.contains(event.target)) {
                    dropdown.classList.add('opacity-0', 'scale-95');
                    setTimeout(() => dropdown.classList.add('hidden'), 200);
                }
            }
        });        function toggleMobileMenu() {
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

