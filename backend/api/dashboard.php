<?php
require_once '../config/database.php';
$database = new Database();
$db = $database->getConnection();

// Total device
$totalDevices = $db->query("SELECT COUNT(*) as total FROM devices")->fetch()['total'];
$onlineDevices = $db->query("SELECT COUNT(*) as total FROM devices WHERE status='online'")->fetch()['total'];

// Total usage hari ini
$usage = $db->query("
    SELECT 
        COALESCE(SUM(download_mb),0) as total_download,
        COALESCE(SUM(upload_mb),0) as total_upload,
        COALESCE(AVG(speed_mbps),0) as avg_speed
    FROM usage_data 
    WHERE DATE(recorded_at) = CURDATE()
")->fetch();

// Speed test terakhir
$lastSpeed = $db->query("SELECT * FROM speed_tests ORDER BY tested_at DESC LIMIT 1")->fetch();

// Data 7 hari terakhir untuk grafik
$chartData = $db->query("
    SELECT 
        DATE(recorded_at) as date,
        SUM(download_mb) as download,
        SUM(upload_mb) as upload
    FROM usage_data 
    WHERE recorded_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
    GROUP BY DATE(recorded_at)
    ORDER BY date ASC
")->fetchAll(PDO::FETCH_ASSOC);

echo json_encode([
    "total_devices" => $totalDevices,
    "online_devices" => $onlineDevices,
    "total_download" => round($usage['total_download'], 2),
    "total_upload" => round($usage['total_upload'], 2),
    "avg_speed" => round($usage['avg_speed'], 2),
    "last_speed_test" => $lastSpeed,
    "chart_data" => $chartData
]);
?>