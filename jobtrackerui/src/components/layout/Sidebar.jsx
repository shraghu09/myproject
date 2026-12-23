import { NavLink } from 'react-router-dom';
import { Activity, BarChart3, BriefcaseBusiness, CalendarDays, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { initials } from '../../utils/format';

const items = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My applications', to: '/applications', icon: BriefcaseBusiness },
  { label: 'Interviews', to: '/interviews', icon: CalendarDays },
  { label: 'Follow-ups', to: '/follow-ups', icon: Activity },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
];

export default function Sidebar({ mobileOpen, onClose, collapsed, onToggle }) {
  const { auth, logout } = useAuth();
  const email = auth?.email || 'Your account';

  return (
    <>
      {mobileOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={onClose} />}
      <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'sidebar-mobile-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><BriefcaseBusiness size={19} strokeWidth={2.2} /></div>
          <span className="brand-name">Trackly</span>
          <button className="icon-button sidebar-collapse" aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'} title={collapsed ? 'Expand navigation' : 'Collapse navigation'} onClick={onToggle}><span className="collapse-symbol">{collapsed ? '›' : '‹'}</span></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {items.map(({ label, to, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`} title={collapsed ? label : undefined}>
              <Icon size={18} strokeWidth={1.9} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-divider" />
          <div className="user-row">
            <div className="avatar">{initials(email)}</div>
            <div className="user-copy"><strong>{email.split('@')[0]}</strong><span>{email}</span></div>
            <button className="icon-button logout-button" title="Sign out" aria-label="Sign out" onClick={() => logout()}><LogOut size={17} /></button>
          </div>
        </div>
      </aside>
    </>
  );
}
