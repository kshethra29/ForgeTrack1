import { useLocation } from 'react-router-dom';
import { Search, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function TopBar({ onMenuClick }) {
  const location = useLocation();
  const { profile } = useAuth();
  
  const pathParts = location.pathname.split('/').filter(Boolean);
  const currentPath = pathParts[pathParts.length - 1] || 'Dashboard';
  const pageTitle = currentPath.charAt(0).toUpperCase() + currentPath.slice(1);

  return (
    <header className="h-16 px-4 md:px-8 border-b border-subtle flex items-center justify-between relative z-20">
      <div className="flex items-center gap-3">
        <button className="md:hidden text-secondary hover:text-primary" onClick={onMenuClick}>
          <Menu size={24} />
        </button>
        <div className="text-body-sm text-tertiary hidden sm:block">
          Overview / <span className="text-secondary">{pageTitle}</span>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-tertiary" size={16} />
          <input 
            type="text" 
            placeholder="Search..." 
            className="input pl-9 h-10 w-64 bg-surface"
          />
        </div>
        
        <div className="w-8 h-8 rounded-full bg-surface-raised border border-subtle flex items-center justify-center font-display font-medium text-sm">
          {profile?.display_name?.charAt(0).toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  );
}
