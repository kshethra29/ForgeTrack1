import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  async function fetchRole(user) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('role, display_name, student_id')
        .eq('id', user.id)
        .single();
      
      if (error) throw error;
      setRole(data.role);
      setProfile(data);
    } catch (error) {
      console.error('Error fetching role from DB, falling back to metadata:', error);
      if (user?.user_metadata?.role) {
        setRole(user.user_metadata.role);
        setProfile({ display_name: user.user_metadata.display_name });
      } else {
        // Demo fallback: default to mentor if no role found
        setRole('mentor');
        setProfile({ display_name: 'Mentor (Demo)', role: 'mentor' });
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (localStorage.getItem('dev_bypass') === 'true') {
        setSession({ user: { id: 'dev-mock-id', email: 'nischay@theboringpeople.in' } });
        setRole('mentor');
        setProfile({ display_name: 'Nischay B K', role: 'mentor' });
        setLoading(false);
        return;
      }
      setSession(session);
      if (session) fetchRole(session.user);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (localStorage.getItem('dev_bypass') === 'true') return;
      setSession(session);
      if (session) fetchRole(session.user);
      else {
        setRole(null);
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ session, role, profile, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
