import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../components/ui/Dialog";
import { ExternalLink, Video, FileText, Link as LinkIcon, Presentation } from 'lucide-react';

export default function Materials() {
  const [materials, setMaterials] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Form State
  const [formSession, setFormSession] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formType, setFormType] = useState('slides');
  const [formUrl, setFormUrl] = useState('');

  const { toast } = useToast();

  const fetchMaterials = async () => {
    try {
      const { data } = await supabase
        .from('materials')
        .select('*, sessions(date, topic)')
        .order('created_at', { ascending: false });
      setMaterials(data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
    // Preload sessions for the Add modal
    supabase.from('sessions').select('id, date, topic').order('date', { ascending: false })
      .then(({ data }) => setSessions(data || []));
  }, []);

  const handleAddMaterial = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { error } = await supabase.from('materials').insert([{
        session_id: formSession,
        title: formTitle,
        type: formType,
        url: formUrl
      }]);

      if (error) throw error;
      
      toast({ title: 'Material Added', variant: 'success' });
      setModalOpen(false);
      setFormTitle('');
      setFormUrl('');
      fetchMaterials();
    } catch (error) {
      toast({ title: 'Error adding material', description: error.message, variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case 'slides': return <Presentation size={18} />;
      case 'recording': return <Video size={18} />;
      case 'document': return <FileText size={18} />;
      default: return <LinkIcon size={18} />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-display-md mb-2">Materials Library</h1>
          <p className="text-body-lg text-secondary">Manage and distribute class slides, recordings, and documents.</p>
        </div>
        <button className="btn-primary" onClick={() => setModalOpen(true)}>Add Material</button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {materials.map(m => (
            <a 
              key={m.id} 
              href={m.url} 
              target="_blank" 
              rel="noreferrer"
              className="card flex flex-col justify-between hover:border-accent-glow transition-colors group cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-3 mb-4 text-tertiary group-hover:text-accent-glow transition-colors">
                  {getTypeIcon(m.type)}
                  <span className="text-label uppercase tracking-widest">{m.type}</span>
                </div>
                <h3 className="text-h3 mb-2 line-clamp-2">{m.title}</h3>
                <p className="text-body-sm text-secondary font-mono mb-4">{m.sessions.date} • {m.sessions.topic}</p>
              </div>
              <div className="flex justify-end">
                <ExternalLink size={16} className="text-tertiary group-hover:text-primary transition-colors" />
              </div>
            </a>
          ))}
          {materials.length === 0 && (
            <div className="col-span-full py-12 text-center text-secondary">
              No materials found.
            </div>
          )}
        </div>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Material</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddMaterial} className="space-y-4 mt-4">
            <div>
              <label className="text-label text-secondary block mb-2">SESSION</label>
              <select 
                className="input" 
                required 
                value={formSession} 
                onChange={e => setFormSession(e.target.value)}
              >
                <option value="">Select a session...</option>
                {sessions.map(s => (
                  <option key={s.id} value={s.id}>{s.date} - {s.topic}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-label text-secondary block mb-2">TITLE</label>
              <input type="text" className="input" required value={formTitle} onChange={e => setFormTitle(e.target.value)} placeholder="e.g. Intro to LLMs Slides" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-label text-secondary block mb-2">TYPE</label>
                <select className="input" required value={formType} onChange={e => setFormType(e.target.value)}>
                  <option value="slides">Slides</option>
                  <option value="recording">Recording</option>
                  <option value="document">Document</option>
                  <option value="link">Link</option>
                </select>
              </div>
              <div>
                <label className="text-label text-secondary block mb-2">URL</label>
                <input type="url" className="input" required value={formUrl} onChange={e => setFormUrl(e.target.value)} placeholder="https://..." />
              </div>
            </div>
            <DialogFooter>
              <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Material'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
