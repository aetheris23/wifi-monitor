<?php
require_once '../config/database.php';
$database = new Database();
$db = $database->getConnection();

$minutes = $_GET['minutes'] ?? 30; // Default 30 menit terakhir

// Data per menit untuk grafik realtime
$stmt = $db->prepare("
    SELECT 
        DATE_FORMAT(recorded_at, '%H:%i') as time,
        SUM(download_mb) as download,
        SUM(upload_mb) as upload,
        AVG(speed_mbps) as avg_speed,
        COUNT(DISTINCT device_id) as active_devices
    FROM usage_data 
    WHERE recorded_at >= DATE_SUB(NOW(), INTERVAL ? MINUTE)
    GROUP BY DATE_FORMAT(recorded_at, '%H:%i')
    ORDER BY recorded_at ASC
");
$stmt->execute([$minutes]);
$chartData = $stmt->fetchAll(PDO::FETCH_ASSOC);

// Stats realtime
$stats = $db->query("
    SELECT 
        COUNT(DISTINCT device_id) as active_devices,
        SUM(download_mb) as total_download,
        SUM(upload_mb) as total_upload,
        AVG(speed_mbps) as avg_speed
    FROM usage_data 
    WHERE recorded_at >= DATE_SUB(NOW(), INTERVAL 5 MINUTE)
")->fetch(PDO::FETCH_ASSOC);

echo json_encode([
    'chart_data' => $chartData,
    'stats' => $stats,
    'timestamp' => date('Y-m-d H:i:s')
]);
?>