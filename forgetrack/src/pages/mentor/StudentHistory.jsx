import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Skeleton } from '../../components/ui/Skeleton';
import { Calendar } from 'lucide-react';

export default function StudentHistory() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.from('students').select('id, name, usn').eq('is_active', true).order('name')
      .then(({ data }) => setStudents(data || []));
  }, []);

  useEffect(() => {
    if (!selectedStudent) {
      setStudentData(null);
      return;
    }

    async function fetchHistory() {
      setLoading(true);
      try {
        const { data: attendance } = await supabase
          .from('attendance')
          .select('present, sessions(id, date, topic, session_type)')
          .eq('student_id', selectedStudent)
          .order('sessions(date)', { ascending: false });

        const total = attendance.length;
        const presentCount = attendance.filter(a => a.present).length;
        const percentage = total > 0 ? Math.round((presentCount / total) * 100) : 0;

        setStudentData({
          attendance,
          total,
          presentCount,
          percentage
        });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, [selectedStudent]);

  const getHeatmapColor = (present) => {
    return present ? 'bg-success-fg shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'bg-surface border border-subtle';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-display-md mb-2">Student History</h1>
          <p className="text-body-lg text-secondary">View detailed attendance history and heatmaps for individual students.</p>
        </div>
        <div className="w-full md:w-72">
          <label className="text-label text-secondary block mb-2">SEARCH STUDENT</label>
          <select 
            className="input w-full appearance-none"
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
          >
            <option value="">Select a student...</option>
            {students.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.usn})</option>
            ))}
          </select>
        </div>
      </div>

      {!selectedStudent ? (
        <div className="card py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-surface-raised flex items-center justify-center mx-auto mb-4 text-tertiary">
            <Calendar size={32} />
          </div>
          <h2 className="text-h2 text-secondary">No Student Selected</h2>
          <p className="text-body text-tertiary mt-2">Select a student from the dropdown above to view their history.</p>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-48" />
          <Skeleton className="h-48 md:col-span-2" />
          <Skeleton className="h-96 md:col-span-3" />
        </div>
      ) : studentData ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Profile Card */}
          <div className="card flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-surface-raised border border-subtle flex items-center justify-center font-display font-medium text-2xl mb-4">
              {students.find(s => s.id == selectedStudent)?.name.charAt(0)}
            </div>
            <h3 className="text-h2 mb-1">{students.find(s => s.id == selectedStudent)?.name}</h3>
            <p className="font-mono text-secondary mb-6">{students.find(s => s.id == selectedStudent)?.usn}</p>
            
            <div className="w-full pt-6 border-t border-subtle">
              <p className="text-label text-tertiary mb-2">OVERALL ATTENDANCE</p>
              <p className={`text-display-lg tabular-nums ${studentData.percentage >= 75 ? 'text-success-fg' : 'text-danger-fg'}`}>
                {studentData.percentage}%
              </p>
              <p className="text-body-sm text-secondary mt-1">{studentData.presentCount} of {studentData.total} sessions present</p>
            </div>
          </div>

          {/* Heatmap Card */}
          <div className="card md:col-span-2">
            <h3 className="text-h3 mb-6">Attendance Heatmap</h3>
            <div className="flex flex-wrap gap-2">
              {studentData.attendance.map((record, i) => (
                <div 
                  key={i}
                  className={`w-10 h-10 rounded-sm ${getHeatmapColor(record.present)}`}
                  title={`${record.sessions.date} - ${record.present ? 'Present' : 'Absent'}`}
                />
              ))}
              {studentData.attendance.length === 0 && (
                <p className="text-secondary">No sessions recorded yet.</p>
              )}
            </div>
            
            <div className="flex items-center gap-4 mt-8 pt-6 border-t border-subtle">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-sm bg-success-fg" />
                <span className="text-caption text-secondary">Present</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-sm bg-surface border border-subtle" />
                <span className="text-caption text-secondary">Absent</span>
              </div>
            </div>
          </div>

          {/* History Table */}
          <div className="card md:col-span-3 overflow-hidden">
            <h3 className="text-h3 mb-6">Session Breakdown</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-subtle">
                    <th className="pb-3 text-label text-tertiary font-normal">DATE</th>
                    <th className="pb-3 text-label text-tertiary font-normal">TOPIC</th>
                    <th className="pb-3 text-label text-tertiary font-normal">TYPE</th>
                    <th className="pb-3 text-label text-tertiary font-normal text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-subtle">
                  {studentData.attendance.map((record, i) => (
                    <tr key={i} className="hover:bg-surface-inset transition-colors">
                      <td className="py-4 text-body text-secondary font-mono">{record.sessions.date}</td>
                      <td className="py-4 text-body font-medium">{record.sessions.topic}</td>
                      <td className="py-4">
                        <span className="pill bg-surface-raised text-secondary border border-default">{record.sessions.session_type}</span>
                      </td>
                      <td className="py-4 text-right">
                        <span className={`pill ${record.present ? 'pill-success' : 'pill-danger'}`}>
                          {record.present ? 'Present' : 'Absent'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {studentData.attendance.length === 0 && (
                    <tr>
                      <td colSpan="4" className="py-8 text-center text-secondary">No session data available.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
