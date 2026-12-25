import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function Devices() {
  const [devices, setDevices] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [lastScan, setLastScan] = useState(null);

  const scanNetwork = async () => {
    setScanning(true);
    try {
      const res = await api.get('/scan.php');
      setDevices(res.data.devices);
      setLastScan(res.data.timestamp);
    } catch (err) {
      console.error('Scan failed:', err);
      alert('Gagal scan jaringan. Pastikan XAMPP aktif.');
    }
    setScanning(false);
  };

  // Auto scan setiap 30 detik
  useEffect(() => {
    scanNetwork();
    const interval = setInterval(scanNetwork, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleDelete = async (id) => {
    if (confirm('Hapus device ini?')) {
      await api.delete(`/devices.php?id=${id}`);
      scanNetwork();
    }
  };

  const handleRename = async (id, currentName) => {
    const newName = prompt('Nama device:', currentName);
    if (newName && newName !== currentName) {
      // Tambah endpoint rename di backend jika perlu
      alert('Fitur rename akan ditambahkan di backend');
    }
  };

  return (
    <div>
      <div className="page-header" style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div>
          <h1>Devices</h1>
          <p>Auto-scan device di jaringan WiFi ({devices.length} device terdeteksi)</p>
          {lastScan && <p style={{fontSize:'0.85rem',color:'var(--text-muted)'}}>Last scan: {lastScan}</p>}
        </div>
        <button className="btn btn-primary" onClick={scanNetwork} disabled={scanning}>
          {scanning ? '🔄 Scanning...' : '🔍 Scan Sekarang'}
        </button>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th>Nama</th>
                <th>IP Address</th>
                <th>MAC Address</th>
                <th>Tipe</th>
                <th>Last Seen</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {devices.map(d => (
                <tr key={d.id}>
                  <td>
                    <span className={`badge ${d.status}`}>
                      {d.status === 'online' ? '🟢' : '🔴'} {d.status}
                    </span>
                  </td>
                  <td>
                    <strong 
                      style={{cursor:'pointer'}} 
                      onClick={() => handleRename(d.id, d.name)}
                      title="Klik untuk rename"
                    >
                      {d.name}
                    </strong>
                  </td>
                  <td><code>{d.ip_address}</code></td>
                  <td><code style={{fontSize:'0.8rem'}}>{d.mac_address}</code></td>
                  <td>{d.device_type}</td>
                  <td>{new Date(d.last_seen).toLocaleString('id-ID')}</td>
                  <td>
                    <button className="btn btn-danger" onClick={() => handleDelete(d.id)} style={{padding:'0.4rem 0.8rem',fontSize:'0.8rem'}}>
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card" style={{background:'#f0f9ff',borderColor:'#0ea5e9'}}>
        <h3>ℹ️ Info Auto-Scan</h3>
        <ul style={{marginLeft:'1.5rem',lineHeight:'1.8'}}>
          <li>Device akan terdeteksi otomatis setiap 30 detik</li>
          <li>Device yang tidak aktif selama 5 menit akan ditandai offline</li>
          <li>Klik nama device untuk rename</li>
          <li>Pastikan XAMPP Apache & MySQL aktif</li>
        </ul>
      </div>
    </div>
  );
}