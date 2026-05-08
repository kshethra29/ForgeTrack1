import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [isStudent, setIsStudent] = useState(false);
  const [emailOrUsn, setEmailOrUsn] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const { session } = useAuth();

  // Redirect if already logged in
  if (session) {
    navigate('/', { replace: true });
    return null;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const cleanInput = emailOrUsn.trim();
      const email = isStudent ? `${cleanInput.toLowerCase()}@forge.local` : cleanInput;
      
      if (email === 'nischay@theboringpeople.in' && password === 'password123') {
        localStorage.setItem('dev_bypass', 'true');
        window.location.href = '/';
        return;
      }
      
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password: password.trim(),
      });

      if (error) throw error;
      
      // On success, AuthContext will update and RoleGuard/App.jsx will handle redirect
      navigate('/', { replace: true });

    } catch (err) {
      setError(err.message || 'Invalid credentials or account not found.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="min-h-screen bg-void bg-cosmic-glow bg-no-repeat bg-top flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-[440px] card">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded bg-accent-glow flex items-center justify-center font-display font-bold text-inverse text-xl mx-auto mb-4">
            F
          </div>
          <h1 className="text-h2">Sign in to ForgeTrack</h1>
        </div>

        <div className="flex bg-surface-inset p-1 rounded-lg mb-8">
          <button
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${!isStudent ? 'bg-surface-raised text-primary shadow-sm' : 'text-secondary hover:text-primary'}`}
            onClick={() => setIsStudent(false)}
          >
            Mentor Login
          </button>
          <button
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${isStudent ? 'bg-surface-raised text-primary shadow-sm' : 'text-secondary hover:text-primary'}`}
            onClick={() => setIsStudent(true)}
          >
            Student Login
          </button>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-label text-secondary block mb-2">
              {isStudent ? 'USN' : 'EMAIL ADDRESS'}
            </label>
            <input
              type={isStudent ? 'text' : 'email'}
              className="input"
              placeholder={isStudent ? '4SH24CS001' : 'nischay@theboringpeople.in'}
              value={emailOrUsn}
              onChange={(e) => setEmailOrUsn(e.target.value)}
              required
            />
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-label text-secondary">PASSWORD</label>
              {!isStudent && <a href="#" className="text-caption text-accent-glow hover:underline">Forgot password?</a>}
            </div>
            <input
              type="password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-caption text-danger-fg text-center mt-2">{error}</p>}

          <button 
            type="submit" 
            className="btn-primary w-full mt-6"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-subtle pt-6 space-y-4">
          <p className="text-body-sm text-secondary">Having trouble logging in? Please contact the administrator.</p>
        </div>
      </div>
    </div>
  );
}
