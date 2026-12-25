import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../utils/api';

export default function History() {
  const [data, setData] = useState([]);
  const [days, setDays] = useState(7);
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    loadData();
    
    // Auto refresh setiap 10 detik
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, [days]);

  const loadData = async () => {
    try {
      const res = await api.get(`/usage.php?days=${days}`);
      setData(res.data);
      setLastUpdate(new Date().toLocaleTimeString('id-ID'));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Riwayat Penggunaan</h1>
        <p>Data realtime penggunaan bandwidth per device</p>
        {lastUpdate && (
          <p style={{fontSize:'0.85rem',color:'var(--text-muted)'}}>
            🔄 Last update: {lastUpdate} (auto-refresh 10 detik)
          </p>
        )}
      </div>

      <div className="card">
        <div style={{display:'flex',gap:'1rem',marginBottom:'1rem',alignItems:'center'}}>
          <label>Periode:</label>
          <select value={days} onChange={e=>setDays(e.target.value)} style={{width:'auto'}}>
            <option value="1">1 Hari</option>
            <option value="7">7 Hari</option>
            <option value="30">30 Hari</option>
          </select>
        </div>

        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="device_name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="total_download" fill="#6366f1" name="Download (MB)" />
            <Bar dataKey="total_upload" fill="#10b981" name="Upload (MB)" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <h3>📊 Detail Per Device</h3>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Device</th>
                <th>IP</th>
                <th>Download</th>
                <th>Upload</th>
                <th>Rata-rata Speed</th>
                <th>Aktivitas Terakhir</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d,i) => (
                <tr key={i}>
                  <td><strong>{d.device_name}</strong></td>
                  <td><code>{d.ip_address}</code></td>
                  <td style={{color:'var(--primary)',fontWeight:600}}>
                    {parseFloat(d.total_download).toFixed(2)} MB
                  </td>
                  <td style={{color:'var(--success)',fontWeight:600}}>
                    {parseFloat(d.total_upload).toFixed(2)} MB
                  </td>
                  <td>{parseFloat(d.avg_speed).toFixed(2)} Mbps</td>
                  <td>{d.last_activity ? new Date(d.last_activity).toLocaleString('id-ID') : '-'}</td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr><td colSpan="6" style={{textAlign:'center',padding:'2rem'}}>Belum ada data</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}