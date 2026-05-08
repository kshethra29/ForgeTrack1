import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Skeleton } from '../../components/ui/Skeleton';
import { Calendar as CalendarIcon, Clock } from 'lucide-react';

export default function UpcomingSessions() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUpcoming() {
      try {
        const today = new Date().toISOString().split('T')[0];
        const { data } = await supabase
          .from('sessions')
          .select('*')
          .gte('date', today)
          .order('date', { ascending: true });
        
        setSessions(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchUpcoming();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-display-md mb-2">Upcoming Sessions</h1>
        <p className="text-body-lg text-secondary">View the schedule for future classes.</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((s, i) => (
            <div key={s.id} className={`card flex flex-col md:flex-row md:items-center justify-between gap-6 ${i === 0 ? 'border-accent-glow shadow-[0_0_15px_rgba(99,102,241,0.15)]' : ''}`}>
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${i === 0 ? 'bg-accent-glow text-inverse' : 'bg-surface-raised border border-subtle text-tertiary'}`}>
                  <CalendarIcon size={24} />
                </div>
                <div>
                  <h3 className="text-h3 mb-1">{s.topic}</h3>
                  <div className="flex items-center gap-4 text-body-sm text-secondary">
                    <span className="font-mono">{s.date}</span>
                    <span className="flex items-center gap-1"><Clock size={14}/> {s.duration_hours}h</span>
                  </div>
                </div>
              </div>
              <div>
                <span className="pill bg-surface-raised text-primary border border-default">{s.session_type}</span>
              </div>
            </div>
          ))}
          {sessions.length === 0 && (
            <div className="card py-16 text-center text-secondary">
              <CalendarIcon size={32} className="mx-auto mb-4 text-tertiary" />
              <p>No upcoming sessions scheduled.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
