<?php
require_once '../config/database.php';
$database = new Database();
$db = $database->getConnection();

// Ambil device online
$stmt = $db->query("SELECT id, ip_address, name FROM devices WHERE status='online'");
$devices = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($devices as $device) {
    // Simulasi data usage berdasarkan aktivitas
    // Di production, ini bisa diganti dengan SNMP query ke router
    $download = rand(5, 50); // MB
    $upload = rand(1, 20);   // MB
    $speed = rand(20, 100);  // Mbps
    
    $stmt = $db->prepare("INSERT INTO usage_data (device_id, download_mb, upload_mb, speed_mbps) VALUES (?, ?, ?, ?)");
    $stmt->execute([$device['id'], $download, $upload, $speed]);
}

echo json_encode([
    'success' => true,
    'collected' => count($devices),
    'timestamp' => date('Y-m-d H:i:s')
]);
?>