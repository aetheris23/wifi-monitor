import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import StatCard from '../components/StatCard';
import api from '../utils/api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [realtime, setRealtime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);

  // Load initial data
  useEffect(() => {
    loadData();
    loadRealtime();
    
    // Auto refresh setiap 5 detik untuk realtime
    const interval = setInterval(() => {
      loadRealtime();
    }, 5000);
    
    // Refresh full data setiap 30 detik
    const fullInterval = setInterval(loadData, 30000);
    
    return () => {
      clearInterval(interval);
      clearInterval(fullInterval);
    };
  }, []);

  const loadData = async () => {
    try {
      const res = await api.get('/dashboard.php');
      setData(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const loadRealtime = async () => {
    try {
      const res = await api.get('/realtime.php?minutes=30');
      setRealtime(res.data);
      setLastUpdate(res.data.timestamp);
      
      // Trigger collect usage
      api.get('/collect-usage.php').catch(() => {});
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div>Memuat data...</div>;
  if (!data) return <div>Gagal memuat data. Pastikan XAMPP aktif.</div>;

  const chartData = realtime?.chart_data || data.chart_data || [];

  return (
    <div>
      <div className="page-header" style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div>
          <h1>Dashboard</h1>
          <p>Monitoring realtime jaringan WiFi Anda</p>
          {lastUpdate && (
            <p style={{fontSize:'0.85rem',color:'var(--text-muted)'}}>
              🔄 Last update: {lastUpdate} (auto-refresh 5 detik)
            </p>
          )}
        </div>
        <div style={{display:'flex',gap:'0.5rem',alignItems:'center'}}>
          <div style={{
            width:'10px',
            height:'10px',
            borderRadius:'50%',
            background:'var(--success)',
            animation:'pulse 2s infinite'
          }} />
          <span style={{fontSize:'0.9rem',color:'var(--success)',fontWeight:600}}>LIVE</span>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard 
          icon="📡" 
          label="Total Device" 
          value={data.total_devices} 
          color="primary" 
        />
        <StatCard 
          icon="🟢" 
          label="Device Online" 
          value={realtime?.stats?.active_devices || data.online_devices} 
          color="success" 
        />
        <StatCard 
          icon="📥" 
          label="Download (5 menit)" 
          value={`${parseFloat(realtime?.stats?.total_download || data.total_download).toFixed(1)} MB`} 
          color="warning" 
        />
        <StatCard 
          icon="⚡" 
          label="Avg Speed" 
          value={`${parseFloat(realtime?.stats?.avg_speed || data.avg_speed).toFixed(1)} Mbps`} 
          color="danger" 
        />
      </div>

      <div className="card">
        <h3>📈 Penggunaan Realtime (30 Menit Terakhir)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="download" 
              stroke="#6366f1" 
              strokeWidth={2} 
              name="Download (MB)"
              dot={false}
              isAnimationActive={false}
            />
            <Line 
              type="monotone" 
              dataKey="upload" 
              stroke="#10b981" 
              strokeWidth={2} 
              name="Upload (MB)"
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <h3>⚡ Speed Test Terakhir</h3>
        {data.last_speed_test ? (
          <div className="stats-grid">
            <div>
              <div className="label">📥 Download</div>
              <div style={{fontSize:'1.5rem',fontWeight:700,color:'var(--primary)'}}>
                {data.last_speed_test.download_mbps} Mbps
              </div>
            </div>
            <div>
              <div className="label">📤 Upload</div>
              <div style={{fontSize:'1.5rem',fontWeight:700,color:'var(--success)'}}>
                {data.last_speed_test.upload_mbps} Mbps
              </div>
            </div>
            <div>
              <div className="label">📡 Ping</div>
              <div style={{fontSize:'1.5rem',fontWeight:700,color:'var(--warning)'}}>
                {data.last_speed_test.ping_ms} ms
              </div>
            </div>
            <div>
              <div className="label">🕐 Waktu</div>
              <div style={{fontSize:'1rem',fontWeight:600}}>
                {new Date(data.last_speed_test.tested_at).toLocaleString('id-ID')}
              </div>
            </div>
          </div>
        ) : <p>Belum ada data speed test</p>}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}