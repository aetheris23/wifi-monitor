-- Buat database
CREATE DATABASE IF NOT EXISTS wifi_monitor CHARACTER SET utf8mb4;
USE wifi_monitor;

-- Tabel device yang terhubung
CREATE TABLE devices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mac_address VARCHAR(17) UNIQUE NOT NULL,
    name VARCHAR(100),
    ip_address VARCHAR(15),
    device_type ENUM('smartphone','laptop','pc','iot','other') DEFAULT 'other',
    status ENUM('online','offline') DEFAULT 'offline',
    last_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel penggunaan bandwidth per device
CREATE TABLE usage_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id INT NOT NULL,
    download_mb DECIMAL(10,2) DEFAULT 0,
    upload_mb DECIMAL(10,2) DEFAULT 0,
    speed_mbps DECIMAL(8,2) DEFAULT 0,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
);

-- Tabel hasil speed test
CREATE TABLE speed_tests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    download_mbps DECIMAL(8,2),
    upload_mbps DECIMAL(8,2),
    ping_ms INT,
    jitter_ms INT,
    server_name VARCHAR(100),
    tested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel laporan
CREATE TABLE reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200),
    period_start DATE,
    period_end DATE,
    total_data_gb DECIMAL(10,2),
    avg_speed DECIMAL(8,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Data contoh (dummy)
INSERT INTO devices (mac_address, name, ip_address, device_type, status) VALUES
('AA:BB:CC:DD:EE:01', 'iPhone Budi', '192.168.1.10', 'smartphone', 'online'),
('AA:BB:CC:DD:EE:02', 'Laptop Kantor', '192.168.1.11', 'laptop', 'online'),
('AA:BB:CC:DD:EE:03', 'Smart TV Ruang', '192.168.1.12', 'iot', 'online'),
('AA:BB:CC:DD:EE:04', 'PC Gaming', '192.168.1.13', 'pc', 'offline'),
('AA:BB:CC:DD:EE:05', 'iPad Anak', '192.168.1.14', 'smartphone', 'online');

-- Data usage contoh
INSERT INTO usage_data (device_id, download_mb, upload_mb, speed_mbps) VALUES
(1, 150.5, 25.3, 45.2),
(2, 520.8, 80.1, 78.5),
(3, 1250.0, 15.2, 92.3),
(4, 320.4, 45.6, 65.8),
(5, 85.2, 12.1, 32.5);

-- Data speed test contoh
INSERT INTO speed_tests (download_mbps, upload_mbps, ping_ms, jitter_ms, server_name) VALUES
(95.5, 45.2, 12, 3, 'Jakarta - Telkomsel'),
(88.3, 42.1, 15, 4, 'Jakarta - Telkomsel'),
(102.1, 48.5, 10, 2, 'Jakarta - Indosat');