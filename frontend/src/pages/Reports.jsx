import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [form, setForm] = useState({ title:'', period_start:'', period_end:'' });

  useEffect(() => {
    api.get('/reports.php').then(res => setReports(res.data));
  }, []);

  const generateReport = async () => {
    // Hitung total data & avg speed dari usage
    const usageRes = await api.get('/usage.php?days=30');
    const usage = usageRes.data;
    const totalData = usage.reduce((sum, d) => sum + parseFloat(d.total_download || 0) + parseFloat(d.total_upload || 0), 0) / 1024;
    const avgSpeed = usage.reduce((sum, d) => sum + parseFloat(d.avg_speed || 0), 0) / usage.length;

    await api.post('/reports.php', {
      ...form,
      total_data_gb: totalData.toFixed(2),
      avg_speed: avgSpeed.toFixed(2)
    });
    const res = await api.get('/reports.php');
    setReports(res.data);
    setForm({ title:'', period_start:'', period_end:'' });
    alert('Laporan berhasil dibuat!');
  };

  const exportCSV = () => {
    const csv = 'Judul,Periode Mulai,Periode Akhir,Total Data (GB),Rata-rata Speed (Mbps)\n' +
      reports.map(r => `"${r.title}",${r.period_start},${r.period_end},${r.total_data_gb},${r.avg_speed}`).join('\n');
    const blob = new Blob([csv], {type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-wifi-${Date.now()}.csv`;
    a.click();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Laporan</h1>
        <p>Generate dan export laporan penggunaan WiFi</p>
      </div>

      <div className="card">
        <h3>📝 Buat Laporan Baru</h3>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:'1rem'}}>
          <input placeholder="Judul Laporan" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} />
          <input type="date" value={form.period_start} onChange={e=>setForm({...form,period_start:e.target.value})} />
          <input type="date" value={form.period_end} onChange={e=>setForm({...form,period_end:e.target.value})} />
          <button className="btn btn-primary" onClick={generateReport}>Generate Laporan</button>
        </div>
      </div>

      <div className="card">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'1rem'}}>
          <h3>📄 Daftar Laporan</h3>
          <button className="btn btn-primary" onClick={exportCSV} disabled={reports.length===0}>📥 Export CSV</button>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Judul</th>
                <th>Periode</th>
                <th>Total Data</th>
                <th>Rata-rata Speed</th>
                <th>Dibuat</th>
              </tr>
            </thead>
            <tbody>
              {reports.map(r => (
                <tr key={r.id}>
                  <td><strong>{r.title}</strong></td>
                  <td>{r.period_start} s/d {r.period_end}</td>
                  <td>{r.total_data_gb} GB</td>
                  <td>{r.avg_speed} Mbps</td>
                  <td>{new Date(r.created_at).toLocaleString('id-ID')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}