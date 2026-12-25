<?php
require_once '../config/database.php';
$database = new Database();
$db = $database->getConnection();

// Deteksi OS
$isWindows = strtoupper(substr(PHP_OS, 0, 3)) === 'WIN';

// Jalankan command ARP untuk scan jaringan
if ($isWindows) {
    // Windows: arp -a
    $output = shell_exec('arp -a');
    // Pattern: IP Address   Physical Address   Type
    preg_match_all('/(\d+\.\d+\.\d+\.\d+)\s+([a-fA-F0-9\-]+)\s+(\w+)/', $output, $matches);
} else {
    // Linux/Mac: arp -n
    $output = shell_exec('arp -n');
    preg_match_all('/(\d+\.\d+\.\d+\.\d+)\s+\w+\s+([a-fA-F0-9:]+)\s+\w+/', $output, $matches);
}

$scannedDevices = [];
for ($i = 0; $i < count($matches[1]); $i++) {
    $ip = $matches[1][$i];
    $mac = strtoupper(str_replace('-', ':', $matches[2][$i]));
    
    // Skip invalid
    if ($ip === '255.255.255.255' || $mac === 'FF:FF:FF:FF:FF:FF' || $mac === '00:00:00:00:00:00') {
        continue;
    }
    
    // Skip IP yang bukan di subnet lokal (contoh: 192.168.1.x)
    if (!preg_match('/^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1]))/', $ip)) {
        continue;
    }
    
    $scannedDevices[] = [
        'ip' => $ip,
        'mac' => $mac,
        'type' => 'dynamic'
    ];
}

// Update/insert ke database
foreach ($scannedDevices as $device) {
    // Cek apakah device sudah ada
    $stmt = $db->prepare("SELECT id, name FROM devices WHERE mac_address = ? OR ip_address = ?");
    $stmt->execute([$device['mac'], $device['ip']]);
    $existing = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($existing) {
        // Update status & last_seen
        $stmt = $db->prepare("UPDATE devices SET status='online', ip_address=?, last_seen=NOW() WHERE id=?");
        $stmt->execute([$device['ip'], $existing['id']]);
    } else {
        // Insert device baru dengan nama otomatis
        $deviceName = "Device-" . substr($device['mac'], -5);
        $stmt = $db->prepare("INSERT INTO devices (mac_address, name, ip_address, device_type, status) VALUES (?, ?, ?, 'other', 'online')");
        $stmt->execute([$device['mac'], $deviceName, $device['ip']]);
    }
}

// Set device yang tidak ter-scan sebagai offline (jika last_seen > 5 menit)
$db->query("UPDATE devices SET status='offline' WHERE last_seen < DATE_SUB(NOW(), INTERVAL 5 MINUTE)");

// Return hasil
$stmt = $db->query("SELECT * FROM devices ORDER BY status DESC, name ASC");
$devices = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode([
    'success' => true,
    'scanned_count' => count($scannedDevices),
    'devices' => $devices,
    'timestamp' => date('Y-m-d H:i:s')
]);
?>