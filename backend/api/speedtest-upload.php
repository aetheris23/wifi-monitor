<?php
header("Content-Type: application/json");

// Terima data upload dan ukur ukurannya
$input = file_get_contents('php://input');
$bytes = strlen($input);
$mb = $bytes / (1024 * 1024);

echo json_encode([
    'success' => true,
    'received_mb' => round($mb, 2),
    'received_bytes' => $bytes
]);
?>