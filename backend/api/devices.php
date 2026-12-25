<?php
require_once '../config/database.php';
$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $db->query("
        SELECT d.*, 
            COALESCE(SUM(u.download_mb),0) as total_download,
            COALESCE(SUM(u.upload_mb),0) as total_upload
        FROM devices d
        LEFT JOIN usage_data u ON d.id = u.device_id
        GROUP BY d.id
        ORDER BY d.status DESC, d.name ASC
    ");
    $devices = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($devices);
}
elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $stmt = $db->prepare("INSERT INTO devices (mac_address, name, ip_address, device_type, status) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$data['mac_address'], $data['name'], $data['ip_address'], $data['device_type'], $data['status'] ?? 'offline']);
    echo json_encode(["success" => true, "id" => $db->lastInsertId()]);
}
elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if ($id) {
        $stmt = $db->prepare("DELETE FROM devices WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(["success" => true]);
    }
}
?>