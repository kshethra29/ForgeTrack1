import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Users, 
  BookOpen, 
  Upload, 
  UserCheck, 
  Calendar, 
  Settings, 
  LogOut,
  X
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ role, isOpen, setIsOpen }) {
  const { profile } = useAuth();

  const handleLogout = async () => {
    localStorage.removeItem('dev_bypass');
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  const navClass = ({ isActive }) => 
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-body transition-colors ${
      isActive 
        ? 'bg-surface-raised text-primary border-l-2 border-accent-glow' 
        : 'text-secondary hover:bg-surface hover:text-primary border-l-2 border-transparent'
    }`;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      <aside className={`fixed inset-y-0 left-0 w-64 bg-canvas border-r border-subtle flex flex-col z-50 transform transition-transform duration-300 md:translate-x-0 md:relative ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 flex items-center justify-between border-b border-subtle">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-accent-glow flex items-center justify-center font-display font-bold text-inverse">
              F
            </div>
            <span className="font-display font-bold text-h3 tracking-tight">ForgeTrack</span>
          </div>
          <button className="md:hidden text-secondary hover:text-primary" onClick={() => setIsOpen(false)}>
            <X size={20} />
          </button>
        </div>

      <div className="p-6 border-b border-subtle">
        <p className="text-body-sm text-secondary">Welcome Back,</p>
        <p className="font-semibold">{profile?.display_name || 'User'}</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {role === 'mentor' && (
          <>
            <div>
              <p className="text-label text-tertiary mb-3 px-4">OVERVIEW</p>
              <nav className="space-y-1">
                <NavLink to="/dashboard" className={navClass} onClick={() => setIsOpen(false)}><LayoutDashboard size={20} /> Dashboard</NavLink>
              </nav>
            </div>
            <div>
              <p className="text-label text-tertiary mb-3 px-4">ACTIVITY</p>
              <nav className="space-y-1">
                <NavLink to="/attendance" className={navClass} onClick={() => setIsOpen(false)}><CheckSquare size={20} /> Mark Attendance</NavLink>
                <NavLink to="/history" className={navClass} onClick={() => setIsOpen(false)}><Users size={20} /> Student History</NavLink>
                <NavLink to="/materials" className={navClass} onClick={() => setIsOpen(false)}><BookOpen size={20} /> Materials</NavLink>
              </nav>
            </div>
            <div>
              <p className="text-label text-tertiary mb-3 px-4">DATA</p>
              <nav className="space-y-1">
                <NavLink to="/upload" className={navClass} onClick={() => setIsOpen(false)}><Upload size={20} /> Upload CSV</NavLink>
              </nav>
            </div>
          </>
        )}

        {role === 'student' && (
          <>
            <div>
              <p className="text-label text-tertiary mb-3 px-4">PORTAL</p>
              <nav className="space-y-1">
                <NavLink to="/me/attendance" className={navClass} onClick={() => setIsOpen(false)}><UserCheck size={20} /> My Attendance</NavLink>
                <NavLink to="/me/upcoming" className={navClass} onClick={() => setIsOpen(false)}><Calendar size={20} /> Upcoming</NavLink>
                <NavLink to="/me/materials" className={navClass} onClick={() => setIsOpen(false)}><BookOpen size={20} /> Materials</NavLink>
              </nav>
            </div>
          </>
        )}
      </div>

      <div className="p-4 border-t border-subtle">
        <p className="text-label text-tertiary mb-3 px-4">ACCOUNT</p>
        <nav className="space-y-1">
          <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-body text-secondary hover:bg-surface hover:text-primary transition-colors">
            <Settings size={20} /> Settings
          </button>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-body text-secondary hover:bg-surface hover:text-danger-fg transition-colors">
            <LogOut size={20} /> Logout
          </button>
        </nav>
      </div>
    </aside>
    </>
  );
}
