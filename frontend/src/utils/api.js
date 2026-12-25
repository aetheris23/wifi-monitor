import axios from 'axios';

// GANTI: pakai relative path, bukan full URL
// Request akan di-proxy oleh Vite ke localhost
const api = axios.create({
  baseURL: '/api',  // ← INI KUNCINYA
  timeout: 30000,
});

export default api;