<?php
require_once '../config/database.php';
$database = new Database();
$db = $database->getConnection();

$days = $_GET['days'] ?? 7;
$stmt = $db->prepare("
    SELECT d.name as device_name, d.ip_address,
        SUM(u.download_mb) as total_download,
        SUM(u.upload_mb) as total_upload,
        AVG(u.speed_mbps) as avg_speed,
        MAX(u.recorded_at) as last_activity
    FROM devices d
    LEFT JOIN usage_data u ON d.id = u.device_id
    WHERE u.recorded_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
    GROUP BY d.id
    ORDER BY total_download DESC
");
$stmt->execute([$days]);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>