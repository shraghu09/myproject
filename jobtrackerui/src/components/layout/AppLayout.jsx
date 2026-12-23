import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function AppLayout({ theme, onToggleTheme }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`app-shell ${collapsed ? 'app-shell-collapsed' : ''}`}>
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
      <div className="main-column">
        <Header onMenu={() => setMobileOpen(true)} theme={theme} onToggleTheme={onToggleTheme} />
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}
