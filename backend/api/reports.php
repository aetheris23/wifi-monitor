<?php
require_once '../config/database.php';
$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $db->query("SELECT * FROM reports ORDER BY created_at DESC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}
elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $stmt = $db->prepare("INSERT INTO reports (title, period_start, period_end, total_data_gb, avg_speed) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$data['title'], $data['period_start'], $data['period_end'], $data['total_data_gb'], $data['avg_speed']]);
    echo json_encode(["success" => true]);
}
?>