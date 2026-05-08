import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Skeleton } from '../../components/ui/Skeleton';
import { ExternalLink, Video, FileText, Link as LinkIcon, Presentation } from 'lucide-react';

export default function StudentMaterials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMaterials() {
      try {
        // Fetch materials for sessions that have happened or are happening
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
    }
    fetchMaterials();
  }, []);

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
      <div>
        <h1 className="text-display-md mb-2">Class Materials</h1>
        <p className="text-body-lg text-secondary">Access slides, recordings, and resources from past sessions.</p>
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
                <p className="text-body-sm text-secondary font-mono mb-4">{m.sessions?.date} • {m.sessions?.topic}</p>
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
    </div>
  );
}
