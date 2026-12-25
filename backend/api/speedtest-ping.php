<?php
header("Content-Type: application/json");
echo json_encode([
    'timestamp' => round(microtime(true) * 1000), // milliseconds
    'server_time' => date('Y-m-d H:i:s')
]);
?>