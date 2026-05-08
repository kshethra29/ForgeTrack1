import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/Dialog";
import { useAuth } from '../../context/AuthContext';

export default function MarkAttendance() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [session, setSession] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [existingAttendance, setExistingAttendance] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  const { toast } = useToast();
  const { profile } = useAuth();

  // Load students once
  useEffect(() => {
    supabase.from('students').select('id, name, usn').eq('is_active', true).order('usn')
      .then(({ data }) => setStudents(data || []));
  }, []);

  // Load session and attendance when date changes
  useEffect(() => {
    if (!date) return;
    async function loadSession() {
      setLoading(true);
      setSession(null);
      setAttendance({});
      setExistingAttendance(false);

      try {
        const { data: sessionData } = await supabase
          .from('sessions')
          .select('*')
          .eq('date', date)
          .single();

        if (sessionData) {
          setSession(sessionData);
          const { data: attData } = await supabase
            .from('attendance')
            .select('student_id, present')
            .eq('session_id', sessionData.id);

          if (attData && attData.length > 0) {
            setExistingAttendance(true);
            const attMap = {};
            attData.forEach(a => attMap[a.student_id] = a.present);
            setAttendance(attMap);
          } else {
            // Default everyone to present to save clicks
            const defaultAtt = {};
            students.forEach(s => defaultAtt[s.id] = true);
            setAttendance(defaultAtt);
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    
    if (students.length > 0) {
      loadSession();
    }
  }, [date, students]);

  const toggleStudent = (id) => {
    setAttendance(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSaveClick = () => {
    if (existingAttendance) {
      setConfirmModalOpen(true);
    } else {
      executeSave();
    }
  };

  const executeSave = async () => {
    setSaving(true);
    setConfirmModalOpen(false);

    try {
      const records = students.map(s => ({
        student_id: s.id,
        session_id: session.id,
        present: attendance[s.id] || false,
        marked_by: profile?.display_name || 'Mentor'
      }));

      // Upsert
      const { error } = await supabase
        .from('attendance')
        .upsert(records, { onConflict: 'student_id, session_id' });

      if (error) throw error;

      setExistingAttendance(true);
      toast({
        title: "Attendance Saved",
        description: `Successfully saved attendance for ${session.topic}`,
        variant: "success"
      });
    } catch (error) {
      console.error(error);
      toast({
        title: "Error saving attendance",
        description: error.message,
        variant: "error"
      });
    } finally {
      setSaving(false);
    }
  };

  const presentCount = Object.values(attendance).filter(Boolean).length;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-display-md mb-2">Mark Attendance</h1>
          <p className="text-body-lg text-secondary">Record attendance for a specific session date.</p>
        </div>
        <div>
          <label className="text-label text-secondary block mb-2">DATE</label>
          <input 
            type="date" 
            className="input w-48"
            value={date}
            min="2025-08-04"
            max={new Date().toISOString().split('T')[0]}
            onChange={e => setDate(e.target.value)}
          />
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-4 w-1/4" />
            <div className="pt-8 space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        ) : !session ? (
          <div className="py-12 text-center">
            <h3 className="text-h3 text-secondary">No session found</h3>
            <p className="text-body text-tertiary mt-2">There is no session scheduled for {date}.</p>
          </div>
        ) : (
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 border-b border-subtle pb-6">
              <div>
                <p className="text-label text-tertiary mb-1">SESSION TOPIC</p>
                <h2 className="text-h2 text-primary">{session.topic}</h2>
                <div className="flex gap-2 mt-2">
                  <span className="pill pill-success">{session.session_type}</span>
                  <span className="pill bg-surface-raised text-secondary border border-default">{session.duration_hours}h</span>
                </div>
              </div>
              <div className="mt-4 sm:mt-0 text-right">
                <p className="text-display-md tabular-nums text-success-fg leading-none">{presentCount}</p>
                <p className="text-label text-tertiary">/ {students.length} PRESENT</p>
              </div>
            </div>

            <div className="space-y-2 mb-8">
              {students.map(s => (
                <label 
                  key={s.id} 
                  className={`flex items-center justify-between p-4 rounded-lg border transition-colors cursor-pointer select-none ${
                    attendance[s.id] 
                      ? 'bg-surface-raised border-accent-glow' 
                      : 'bg-surface border-subtle opacity-70'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <input 
                      type="checkbox" 
                      className="w-5 h-5 accent-[#6366F1] rounded border-subtle focus:ring-[#6366F1]"
                      checked={attendance[s.id] || false}
                      onChange={() => toggleStudent(s.id)}
                    />
                    <div>
                      <p className="font-medium text-primary">{s.name}</p>
                      <p className="text-body-sm text-secondary font-mono">{s.usn}</p>
                    </div>
                  </div>
                  <div>
                    <span className={`text-label ${attendance[s.id] ? 'text-success-fg' : 'text-danger-fg'}`}>
                      {attendance[s.id] ? 'PRESENT' : 'ABSENT'}
                    </span>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-4 border-t border-subtle pt-6">
              <button className="btn-secondary" onClick={() => setDate('')}>Cancel</button>
              <button 
                className="btn-primary min-w-[120px]" 
                onClick={handleSaveClick}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Attendance'}
              </button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={confirmModalOpen} onOpenChange={setConfirmModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Overwrite Attendance?</DialogTitle>
            <DialogDescription>
              Attendance for this session has already been marked. Are you sure you want to overwrite it with these new values?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button className="btn-secondary" onClick={() => setConfirmModalOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={executeSave}>Yes, Overwrite</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
