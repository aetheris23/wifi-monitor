import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function SpeedTest() {
  const [results, setResults] = useState([]);
  const [testing, setTesting] = useState(false);
  const [progress, setProgress] = useState({ stage: '', percent: 0 });
  const [currentResult, setCurrentResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const res = await api.get('/speedtest.php');
      setResults(res.data);
    } catch (err) {
      console.error('Load history error:', err);
    }
  };

  const testPing = async () => {
    const pings = [];
    for (let i = 0; i < 5; i++) {
      const start = performance.now();
      try {
        await api.get('/speedtest-ping.php');
      } catch (err) {
        throw new Error('Ping test failed. Backend tidak aktif.');
      }
      const end = performance.now();
      pings.push(end - start);
    }
    const avgPing = pings.reduce((a, b) => a + b, 0) / pings.length;
    const jitter = Math.max(...pings) - Math.min(...pings);
    return { ping: Math.round(avgPing), jitter: Math.round(jitter) };
  };

  const testDownload = async () => {
    const fileSizeMB = 2; // Kurangi dari 5MB ke 2MB untuk test lebih cepat
    const startTime = performance.now();
    
    try {
      await api.get('/speedtest-download.php?size=' + fileSizeMB, {
        responseType: 'blob'
      });
    } catch (err) {
      throw new Error('Download test failed. Cek endpoint speedtest-download.php');
    }
    
    const endTime = performance.now();
    const durationSec = (endTime - startTime) / 1000;
    const speedMbps = (fileSizeMB * 8) / durationSec;
    
    return parseFloat(speedMbps.toFixed(2));
  };

  const testUpload = async () => {
    const fileSizeMB = 1; // Kurangi dari 2MB ke 1MB
    const data = new Uint8Array(fileSizeMB * 1024 * 1024);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.floor(Math.random() * 256);
    }
    
    const startTime = performance.now();
    
    try {
      await api.post('/speedtest-upload.php', data, {
        headers: { 'Content-Type': 'application/octet-stream' }
      });
    } catch (err) {
      throw new Error('Upload test failed. Cek endpoint speedtest-upload.php');
    }
    
    const endTime = performance.now();
    const durationSec = (endTime - startTime) / 1000;
    const speedMbps = (fileSizeMB * 8) / durationSec;
    
    return parseFloat(speedMbps.toFixed(2));
  };

  const runSpeedTest = async () => {
    setTesting(true);
    setCurrentResult(null);
    setError(null);
    
    try {
      // Stage 1: Ping
      setProgress({ stage: '📡 Testing Ping...', percent: 20 });
      const { ping, jitter } = await testPing();
      
      // Stage 2: Download
      setProgress({ stage: '📥 Testing Download...', percent: 50 });
      const download = await testDownload();
      
      // Stage 3: Upload
      setProgress({ stage: '📤 Testing Upload...', percent: 80 });
      const upload = await testUpload();
      
      // Save result
      setProgress({ stage: '💾 Saving result...', percent: 100 });
      const result = {
        download_mbps: download,
        upload_mbps: upload,
        ping_ms: ping,
        jitter_ms: jitter,
        server_name: 'Local Server'
      };
      
      await api.post('/speedtest.php', result);
      setCurrentResult(result);
      await loadHistory();
      
      setProgress({ stage: '', percent: 0 });
    } catch (err) {
      console.error('Speed test error:', err);
      setError(err.message || 'Speed test gagal. Pastikan backend aktif.');
    }
    
    setTesting(false);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Speed Test</h1>
        <p>Uji kecepatan REAL koneksi WiFi Anda</p>
      </div>

      <div className="card" style={{textAlign:'center',padding:'3rem'}}>
        {error && (
          <div style={{
            background:'#fee2e2',
            border:'1px solid #ef4444',
            color:'#991b1b',
            padding:'1rem',
            borderRadius:'8px',
            marginBottom:'1.5rem'
          }}>
            ⚠️ {error}
          </div>
        )}

        {currentResult ? (
          <div>
            <h2 style={{marginBottom:'2rem',color:'var(--success)'}}>✅ Test Selesai!</h2>
            <div className="stats-grid" style={{maxWidth:'600px',margin:'0 auto'}}>
              <div>
                <div className="label">📥 Download</div>
                <div style={{fontSize:'2rem',fontWeight:700,color:'var(--primary)'}}>
                  {currentResult.download_mbps}
                </div>
                <div style={{fontSize:'0.9rem',color:'var(--text-muted)'}}>Mbps</div>
              </div>
              <div>
                <div className="label">📤 Upload</div>
                <div style={{fontSize:'2rem',fontWeight:700,color:'var(--success)'}}>
                  {currentResult.upload_mbps}
                </div>
                <div style={{fontSize:'0.9rem',color:'var(--text-muted)'}}>Mbps</div>
              </div>
              <div>
                <div className="label">📡 Ping</div>
                <div style={{fontSize:'2rem',fontWeight:700,color:'var(--warning)'}}>
                  {currentResult.ping_ms}
                </div>
                <div style={{fontSize:'0.9rem',color:'var(--text-muted)'}}>ms</div>
              </div>
              <div>
                <div className="label">📊 Jitter</div>
                <div style={{fontSize:'2rem',fontWeight:700,color:'var(--danger)'}}>
                  {currentResult.jitter_ms}
                </div>
                <div style={{fontSize:'0.9rem',color:'var(--text-muted)'}}>ms</div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <h2 style={{marginBottom:'1rem'}}>⚡ Kecepatan Koneksi</h2>
            <p style={{marginBottom:'2rem',color:'var(--text-muted)'}}>
              Test akan download 2MB & upload 1MB dari server lokal
            </p>
            {testing && (
              <div style={{marginBottom:'2rem'}}>
                <div style={{fontSize:'1.1rem',marginBottom:'0.5rem'}}>{progress.stage}</div>
                <div style={{
                  width:'100%',
                  maxWidth:'400px',
                  height:'8px',
                  background:'var(--border)',
                  borderRadius:'4px',
                  margin:'0 auto',
                  overflow:'hidden'
                }}>
                  <div style={{
                    width:`${progress.percent}%`,
                    height:'100%',
                    background:'var(--primary)',
                    transition:'width 0.3s'
                  }} />
                </div>
              </div>
            )}
            <button 
              className="btn btn-primary" 
              onClick={runSpeedTest} 
              disabled={testing}
              style={{padding:'1rem 3rem',fontSize:'1.1rem'}}
            >
              {testing ? '🔄 Testing...' : '🚀 Mulai Test'}
            </button>
          </div>
        )}
      </div>

      <div className="card">
        <h3>📋 Riwayat Speed Test</h3>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Download</th>
                <th>Upload</th>
                <th>Ping</th>
                <th>Jitter</th>
                <th>Server</th>
              </tr>
            </thead>
            <tbody>
              {results.map(r => (
                <tr key={r.id}>
                  <td>{new Date(r.tested_at).toLocaleString('id-ID')}</td>
                  <td><strong style={{color:'var(--primary)'}}>{r.download_mbps} Mbps</strong></td>
                  <td><strong style={{color:'var(--success)'}}>{r.upload_mbps} Mbps</strong></td>
                  <td>{r.ping_ms} ms</td>
                  <td>{r.jitter_ms} ms</td>
                  <td>{r.server_name}</td>
                </tr>
              ))}
              {results.length === 0 && (
                <tr><td colSpan="6" style={{textAlign:'center',padding:'2rem'}}>Belum ada data</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}