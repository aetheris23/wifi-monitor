import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <h2>📡 WiFi Monitor</h2>
      <nav>
        <NavLink to="/" end className={({isActive}) => isActive ? 'active' : ''}>
          🏠 Dashboard
        </NavLink>
        <NavLink to="/devices" className={({isActive}) => isActive ? 'active' : ''}>
          📱 Devices
        </NavLink>
        <NavLink to="/speedtest" className={({isActive}) => isActive ? 'active' : ''}>
          ⚡ Speed Test
        </NavLink>
        <NavLink to="/history" className={({isActive}) => isActive ? 'active' : ''}>
          📊 History
        </NavLink>
        <NavLink to="/reports" className={({isActive}) => isActive ? 'active' : ''}>
          📄 Laporan
        </NavLink>
      </nav>
    </aside>
  );
}