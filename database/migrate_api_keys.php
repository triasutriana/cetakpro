<?php
require_once __DIR__ . '/../config/database.php';

try {
    // 1. Create table
    $sql = "CREATE TABLE IF NOT EXISTS api_keys (
        id INT AUTO_INCREMENT PRIMARY KEY,
        service_name VARCHAR(50) NOT NULL,
        api_key VARCHAR(255) NOT NULL UNIQUE,
        status ENUM('active', 'exhausted') DEFAULT 'active',
        usage_count INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )";
    $pdo->exec($sql);
    echo "Tabel 'api_keys' berhasil dibuat atau sudah ada.<br>";

    // 2. Prepare keys
    $keys = [
        'sk_pr_testing3_496dbc18d659f882b7ad14b91bcde4580b9dd127',
        'sk_pr_default_5b79da61e4f1284fe24f7f62e6b66a2e3706b95a',
        'sk_pr_default_3d1d2976d819ce0503c15f86db1a86f8fd2ed3f5',
        'sk_pr_testing5_af7ccd299a63478048aa258ad83e27fa2da91f5c',
        'sk_pr_testing6_5a501fc50df776c50b4a81ce434b86b6e34827f7',
        'sk_pr_testing6_fd4ee7f01733cfcd8719621ef1094114e8df16b4',
        'sk_pr_testing7_7da868e1a7c23cdba702849a19979d60abdcec6c',
        'sk_pr_testing8_9649a859c5dfadb6b9b455183441d3cf3581e432',
        'sk_pr_testing9_a713cea83711e4d257861adf8f693edbdabd81f6',
        'sk_pr_testing10_3fbabfd575eb4d9d8b9486be94960dee51d70b63',
        'sk_pr_testing11_b97b9047ef4151c53523c3f4287c924d064bf754',
        'sk_pr_testing12_8764aafbf6492d5bb9862f1c4347fcca0053298f',
        'sk_pr_testing13_1fc07caa1ad61d531ed8a8178b29e7219c97a452',
        'sk_pr_testing14_5c52722de5e75b7abedf3d1c92ac6d09e773d2a0',
        'sk_pr_testing15_70e9d068b51f4434dce49c6472b9a7a35c710ada',
        'sk_pr_testing16_2d4ec3a89034b75e4666375b47f1e0c021980b23',
        'sk_pr_testing17_aad72f20285c6494f1b3b156be10803585381c5e',
        'sk_pr_testing18_ffdb38a679fe5e52506866a69ba72975b242d38a',
        'sk_pr_testing19_de303a7361d37db76bb6f488b46534aacf037ad5',
        'sk_pr_testing20_a74b96f4f582c7cdc4c0f2b5a97b070554a60361'
    ];

    // 3. Insert keys safely
    $stmt = $pdo->prepare("INSERT IGNORE INTO api_keys (service_name, api_key, status) VALUES ('photoroom', ?, 'active')");
    $count = 0;
    foreach ($keys as $key) {
        $stmt->execute([$key]);
        if ($stmt->rowCount() > 0) {
            $count++;
        }
    }
    
    echo "Migrasi berhasil! $count kunci Photoroom baru ditambahkan ke database.<br>";

} catch (PDOException $e) {
    die("Database Error: " . $e->getMessage());
}
?>
