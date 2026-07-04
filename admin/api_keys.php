<?php
// admin/api_keys.php
session_start();
require_once '../config/database.php';

// Check if user is admin
if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
    header("Location: ../auth/login.php");
    exit();
}

$message = '';

// Handle Actions (Delete, Reset, Add)
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (isset($_POST['action'])) {
        try {
            if ($_POST['action'] === 'add') {
                $service = $_POST['service_name'];
                $keys_input = trim($_POST['api_keys']);
                
                // Parse multiline input
                $keys = explode("\n", $keys_input);
                $count = 0;
                
                $stmt = $pdo->prepare("INSERT IGNORE INTO api_keys (service_name, api_key, status) VALUES (?, ?, 'active')");
                foreach ($keys as $k) {
                    $k = trim($k);
                    if (!empty($k)) {
                        $stmt->execute([$service, $k]);
                        if ($stmt->rowCount() > 0) $count++;
                    }
                }
                $message = "<div class='bg-green-100 text-green-700 p-3 rounded mb-4'>Berhasil menambahkan $count API Key baru.</div>";
            } 
            elseif ($_POST['action'] === 'delete') {
                $id = (int)$_POST['id'];
                $stmt = $pdo->prepare("DELETE FROM api_keys WHERE id = ?");
                $stmt->execute([$id]);
                $message = "<div class='bg-red-100 text-red-700 p-3 rounded mb-4'>API Key berhasil dihapus.</div>";
            }
            elseif ($_POST['action'] === 'reset') {
                $id = (int)$_POST['id'];
                $stmt = $pdo->prepare("UPDATE api_keys SET status = 'active' WHERE id = ?");
                $stmt->execute([$id]);
                $message = "<div class='bg-blue-100 text-blue-700 p-3 rounded mb-4'>Status API Key di-reset menjadi Active.</div>";
            }
        } catch (PDOException $e) {
            $message = "<div class='bg-red-100 text-red-700 p-3 rounded mb-4'>Error: " . $e->getMessage() . "</div>";
        }
    }
}

// Fetch Keys
try {
    $stmt = $pdo->query("SELECT * FROM api_keys ORDER BY status ASC, created_at DESC");
    $apiKeys = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Stats
    $stats = $pdo->query("SELECT status, COUNT(*) as count FROM api_keys GROUP BY status")->fetchAll(PDO::FETCH_KEY_PAIR);
    $activeCount = isset($stats['active']) ? $stats['active'] : 0;
    $exhaustedCount = isset($stats['exhausted']) ? $stats['exhausted'] : 0;
    
} catch (PDOException $e) {
    die("Database error: " . $e->getMessage());
}

?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Manajemen API Key - Admin Panel</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Inter', sans-serif; background-color: #f8fafc; }
        .sidebar-item-active { background-color: rgba(255, 255, 255, 0.1); border-left: 4px solid #3b82f6; }
        .sidebar-item-inactive { border-left: 4px solid transparent; }
        .sidebar-item-inactive:hover { background-color: rgba(255, 255, 255, 0.05); }
    </style>
</head>
<body class="text-slate-800">
    <div class="flex h-screen overflow-hidden">
        
        <!-- SIDEBAR -->
        <aside class="w-64 bg-slate-900 text-white flex flex-col shadow-2xl z-20 hidden md:flex">
            <!-- Logo Area -->
            <a href="../dashboard" target="_blank" title="Buka Halaman Tools" class="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-950 hover:bg-slate-900 transition-colors group cursor-pointer">
                <span class="text-xl font-bold tracking-tight text-white group-hover:text-blue-100 transition-colors"><i class="fa-solid fa-bolt text-blue-500 mr-2 group-hover:text-blue-400 transition-colors"></i> 1Click Admin</span>
            </a>

            <!-- Navigation -->
            <nav class="flex-1 overflow-y-auto py-4 space-y-1">
                <a href="index" class="w-full flex items-center px-6 py-3 text-sm font-medium transition-colors sidebar-item-inactive text-slate-400 hover:text-white">
                    <i class="fa-solid fa-users w-5 mr-3"></i>
                    Kelola Klien
                </a>
                <a href="api_keys" class="w-full flex items-center px-6 py-3 text-sm font-medium transition-colors sidebar-item-active text-white">
                    <i class="fa-solid fa-key w-5 mr-3"></i>
                    API Key Manager
                </a>
            </nav>
            
            <div class="p-4 border-t border-slate-800 mt-auto">
                <a href="../auth/logout" class="flex items-center gap-2 text-slate-400 hover:text-red-400 transition-colors px-3 py-2">
                    <i class="fa-solid fa-right-from-bracket"></i> Keluar
                </a>
            </div>
        </aside>

        <!-- Main Content -->
        <main class="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50">
            <!-- Top Header -->
            <header class="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10 sticky top-0">
                <h2 class="text-lg font-bold text-slate-800">API Key Pool</h2>
            </header>

            <!-- Scrollable Content -->
            <div class="flex-1 overflow-y-auto p-6">
                
                <?= $message ?>
                
                <!-- Stats Cards -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div class="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
                        <div class="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
                            <i class="fa-solid fa-layer-group"></i>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-slate-500">Total Kunci (Keys)</p>
                            <h4 class="text-2xl font-bold text-slate-900"><?= count($apiKeys) ?></h4>
                        </div>
                    </div>
                    <div class="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
                        <div class="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center text-xl">
                            <i class="fa-solid fa-check"></i>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-slate-500">Kunci Aktif</p>
                            <h4 class="text-2xl font-bold text-green-600"><?= $activeCount ?></h4>
                        </div>
                    </div>
                    <div class="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
                        <div class="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center text-xl">
                            <i class="fa-solid fa-ban"></i>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-slate-500">Habis Limit (Exhausted)</p>
                            <h4 class="text-2xl font-bold text-red-600"><?= $exhaustedCount ?></h4>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    <!-- Left: Table -->
                    <div class="lg:col-span-2">
                        <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div class="p-5 border-b border-slate-200 bg-slate-50/50">
                                <h3 class="font-bold text-slate-800">Daftar API Key Tersimpan</h3>
                            </div>
                            <div class="overflow-x-auto">
                                <table class="w-full text-left border-collapse">
                                    <thead>
                                        <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                                            <th class="p-4 font-semibold">Service</th>
                                            <th class="p-4 font-semibold">API Key</th>
                                            <th class="p-4 font-semibold text-center">Status</th>
                                            <th class="p-4 font-semibold text-center">Usage</th>
                                            <th class="p-4 font-semibold text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-slate-100 text-sm">
                                        <?php if (count($apiKeys) > 0): ?>
                                            <?php foreach ($apiKeys as $key): ?>
                                            <tr class="hover:bg-slate-50 transition-colors">
                                                <td class="p-4 font-medium text-slate-700">
                                                    <span class="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md text-xs border border-indigo-100">
                                                        <?= htmlspecialchars($key['service_name']) ?>
                                                    </span>
                                                </td>
                                                <td class="p-4 text-slate-600 font-mono text-xs">
                                                    <?= htmlspecialchars(substr($key['api_key'], 0, 10)) ?>...<?= htmlspecialchars(substr($key['api_key'], -5)) ?>
                                                </td>
                                                <td class="p-4 text-center">
                                                    <?php if ($key['status'] === 'active'): ?>
                                                        <span class="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                                                            <span class="w-1.5 h-1.5 rounded-full bg-green-500"></span> Aktif
                                                        </span>
                                                    <?php else: ?>
                                                        <span class="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                                                            <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span> Habis
                                                        </span>
                                                    <?php endif; ?>
                                                </td>
                                                <td class="p-4 text-center font-medium text-slate-500">
                                                    <?= $key['usage_count'] ?>x
                                                </td>
                                                <td class="p-4 text-right space-x-2">
                                                    <?php if ($key['status'] === 'exhausted'): ?>
                                                    <form method="POST" class="inline">
                                                        <input type="hidden" name="action" value="reset">
                                                        <input type="hidden" name="id" value="<?= $key['id'] ?>">
                                                        <button type="submit" class="text-blue-500 hover:bg-blue-50 w-8 h-8 rounded-md transition-colors" title="Reset Status ke Aktif">
                                                            <i class="fa-solid fa-rotate-left"></i>
                                                        </button>
                                                    </form>
                                                    <?php endif; ?>
                                                    <form method="POST" class="inline" onsubmit="return confirm('Hapus API Key ini?');">
                                                        <input type="hidden" name="action" value="delete">
                                                        <input type="hidden" name="id" value="<?= $key['id'] ?>">
                                                        <button type="submit" class="text-red-500 hover:bg-red-50 w-8 h-8 rounded-md transition-colors" title="Hapus Permanen">
                                                            <i class="fa-solid fa-trash-can"></i>
                                                        </button>
                                                    </form>
                                                </td>
                                            </tr>
                                            <?php endforeach; ?>
                                        <?php else: ?>
                                            <tr>
                                                <td colspan="5" class="p-8 text-center text-slate-500">Belum ada API Key tersimpan.</td>
                                            </tr>
                                        <?php endif; ?>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Add Form -->
                    <div>
                        <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sticky top-6">
                            <div class="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center text-xl mb-4">
                                <i class="fa-solid fa-plus"></i>
                            </div>
                            <h3 class="font-bold text-slate-800 text-lg mb-1">Tambah Kunci Baru</h3>
                            <p class="text-slate-500 text-sm mb-6">Suntikkan API Key gratisan sebanyak-banyaknya di sini. Sistem akan mengacaknya secara otomatis.</p>
                            
                            <form method="POST">
                                <input type="hidden" name="action" value="add">
                                
                                <div class="mb-4">
                                    <label class="block text-sm font-semibold text-slate-700 mb-1.5">Nama Layanan</label>
                                    <select name="service_name" class="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none">
                                        <option value="photoroom">Photoroom (Foto Produk)</option>
                                        <option value="removebg">Remove.bg</option>
                                        <option value="openrouter">OpenRouter AI</option>
                                        <option value="gemini">Google Gemini AI</option>
                                        <option value="pixabay">Pixabay</option>
                                        <option value="unsplash">Unsplash</option>
                                    </select>
                                </div>
                                
                                <div class="mb-5">
                                    <label class="block text-sm font-semibold text-slate-700 mb-1.5">Daftar API Key</label>
                                    <textarea name="api_keys" rows="5" class="w-full border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-mono" placeholder="Tempel kunci di sini...&#10;Satu baris untuk satu kunci.&#10;Boleh paste puluhan kunci sekaligus!" required></textarea>
                                </div>
                                
                                <button type="submit" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg shadow-md transition-colors flex items-center justify-center gap-2">
                                    <i class="fa-solid fa-cloud-arrow-up"></i> Simpan ke Gudang
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

            </div>
        </main>
    </div>
</body>
</html>
