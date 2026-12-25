<?php
// Generate file dummy 5MB untuk test download
header("Cache-Control: no-cache");
header("Content-Type: application/octet-stream");

$size = isset($_GET['size']) ? intval($_GET['size']) : 5; // MB
$bytes = $size * 1024 * 1024;

// Generate random data
$chunk = str_repeat('0123456789abcdef', 1024); // 16KB
$remaining = $bytes;

while ($remaining > 0) {
    $toSend = min(strlen($chunk), $remaining);
    echo substr($chunk, 0, $toSend);
    flush();
    $remaining -= $toSend;
}
?>