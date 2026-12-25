<?php
require_once '../config/database.php';
$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $db->query("SELECT * FROM speed_tests ORDER BY tested_at DESC LIMIT 20");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}
elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $stmt = $db->prepare("INSERT INTO speed_tests (download_mbps, upload_mbps, ping_ms, jitter_ms, server_name) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$data['download_mbps'], $data['upload_mbps'], $data['ping_ms'], $data['jitter_ms'], $data['server_name']]);
    echo json_encode(["success" => true]);
}
?>