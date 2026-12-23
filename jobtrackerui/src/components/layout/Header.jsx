import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Plus, ChevronRight, Moon, Sun } from 'lucide-react';

const pageTitles = {
  '/dashboard': ['Dashboard', 'A clear view of your job search.'],
  '/applications': ['Applications', 'Keep every opportunity moving forward.'],
  '/interviews': ['Interviews', 'Stay ready for every conversation.'],
  '/follow-ups': ['Follow-ups', 'Small touches can make a big difference.'],
  '/analytics': ['Analytics', 'A thoughtful look at your search progress.'],
};

export default function Header({ onMenu, theme, onToggleTheme }) {
  const location = useLocation();
  const navigate = useNavigate();
  const detail = location.pathname.startsWith('/applications/') && location.pathname !== '/applications';
  const [title, subtitle] = detail ? ['Application details', 'Review the opportunity and its activity.'] : pageTitles[location.pathname] || ['Workspace', ''];

  return (
    <header className="topbar">
      <button className="icon-button menu-button" onClick={onMenu} aria-label="Open navigation"><Menu size={20} /></button>
      <div className="page-heading">
        <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={13} /><strong>{title}</strong></div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="topbar-actions">
        <button className="icon-button theme-toggle" onClick={onToggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button className="button button-primary topbar-add" onClick={() => navigate('/applications', { state: { openCreate: true } })}>
          <Plus size={17} /><span>Add application</span>
        </button>
      </div>
    </header>
  );
}
