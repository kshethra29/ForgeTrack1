import { useState } from 'react';
import Papa from 'papaparse';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { Upload as UploadIcon, FileText, CheckCircle, AlertTriangle } from 'lucide-react';

export default function UploadCSV() {
  const [file, setFile] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [preview, setPreview] = useState(null);
  const [importing, setImporting] = useState(false);
  
  const { profile } = useAuth();
  const { toast } = useToast();

  const handleFileUpload = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;
    setFile(selectedFile);
    setParsing(true);

    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        await validateData(results.data);
        setParsing(false);
      },
      error: (error) => {
        toast({ title: "Parsing Error", description: error.message, variant: "error" });
        setParsing(false);
      }
    });
  };

  const validateData = async (rows) => {
    try {
      // 1. Fetch DB Maps
      const [{ data: students }, { data: sessions }] = await Promise.all([
        supabase.from('students').select('id, usn'),
        supabase.from('sessions').select('id, date')
      ]);

      const studentMap = new Map(students.map(s => [s.usn.toLowerCase(), s.id]));
      const sessionMap = new Map(sessions.map(s => [s.date, s.id]));

      const validRecords = [];
      const skippedRows = [];
      let totalCells = 0;

      rows.forEach((row, index) => {
        const usnRaw = row['USN'] || row['usn'];
        if (!usnRaw) {
          skippedRows.push({ row: index + 2, reason: 'Missing USN column' });
          return;
        }

        const studentId = studentMap.get(usnRaw.toLowerCase().trim());
        if (!studentId) {
          skippedRows.push({ row: index + 2, reason: `USN ${usnRaw} not found in database` });
          return;
        }

        // Check for date columns
        Object.keys(row).forEach(col => {
          if (col.toLowerCase() === 'usn' || col.toLowerCase() === 'name') return;
          
          // Assume column header is a date string like '2025-10-01'
          const sessionId = sessionMap.get(col.trim());
          if (sessionId) {
            totalCells++;
            const val = row[col].toUpperCase().trim();
            validRecords.push({
              student_id: studentId,
              session_id: sessionId,
              present: val === 'P' || val === 'PRESENT',
              marked_by: profile?.display_name || 'CSV Import'
            });
          }
        });
      });

      setPreview({
        totalRows: rows.length,
        totalCells,
        validRecords,
        skippedRows
      });

    } catch (err) {
      toast({ title: "Validation Error", description: err.message, variant: "error" });
    }
  };

  const executeImport = async () => {
    if (!preview || preview.validRecords.length === 0) return;
    setImporting(true);

    try {
      // 1. Log the import
      const { data: logData, error: logError } = await supabase.from('import_log').insert([{
        filename: file.name,
        uploaded_by: profile?.display_name || 'Mentor',
        total_rows: preview.totalRows,
        imported_rows: preview.validRecords.length,
        skipped_rows: preview.skippedRows.length,
        status: preview.skippedRows.length > 0 ? 'partial' : 'completed',
        warnings: preview.skippedRows
      }]).select('id').single();

      if (logError) throw logError;

      // 2. Attach import_id and Upsert Attendance
      const recordsToInsert = preview.validRecords.map(r => ({
        ...r,
        import_id: logData.id
      }));

      // Split into chunks of 1000 to avoid Supabase limits
      const chunkSize = 1000;
      for (let i = 0; i < recordsToInsert.length; i += chunkSize) {
        const chunk = recordsToInsert.slice(i, i + chunkSize);
        const { error: upsertError } = await supabase
          .from('attendance')
          .upsert(chunk, { onConflict: 'student_id, session_id' });
        if (upsertError) throw upsertError;
      }

      toast({ title: "Import Successful", description: `Imported ${preview.validRecords.length} attendance records.`, variant: "success" });
      setFile(null);
      setPreview(null);
    } catch (err) {
      toast({ title: "Import Failed", description: err.message, variant: "error" });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-display-md mb-2">Import Attendance CSV</h1>
        <p className="text-body-lg text-secondary">Upload a CSV file containing historical attendance data. The columns must include 'USN' and dates (e.g. '2025-10-01') with 'P' or 'A' values.</p>
      </div>

      {!preview ? (
        <label className="card border-2 border-dashed border-subtle hover:border-accent-glow transition-colors cursor-pointer flex flex-col items-center justify-center py-20">
          <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} disabled={parsing} />
          <div className="w-16 h-16 rounded-full bg-surface-raised flex items-center justify-center mb-4 text-tertiary">
            {parsing ? <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-glow"></div> : <UploadIcon size={32} />}
          </div>
          <h3 className="text-h3 mb-2">{parsing ? 'Validating CSV...' : 'Click or drag CSV file here'}</h3>
          <p className="text-body text-tertiary">Only .csv files are supported</p>
        </label>
      ) : (
        <div className="space-y-6">
          <div className="card flex items-center justify-between bg-surface-inset">
            <div className="flex items-center gap-4">
              <FileText className="text-accent-glow" size={32} />
              <div>
                <h3 className="text-body font-semibold">{file.name}</h3>
                <p className="text-caption text-secondary">{(file.size / 1024).toFixed(2)} KB</p>
              </div>
            </div>
            <button className="text-danger-fg text-body-sm hover:underline" onClick={() => { setFile(null); setPreview(null); }}>
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card text-center">
              <p className="text-display-md tabular-nums mb-1">{preview.totalRows}</p>
              <p className="text-label text-tertiary">TOTAL ROWS</p>
            </div>
            <div className="card text-center border-success-fg shadow-[0_0_15px_rgba(16,185,129,0.1)]">
              <div className="flex justify-center mb-2"><CheckCircle className="text-success-fg" size={24}/></div>
              <p className="text-display-sm tabular-nums mb-1">{preview.validRecords.length}</p>
              <p className="text-label text-tertiary">VALID CELLS</p>
            </div>
            <div className={`card text-center ${preview.skippedRows.length > 0 ? 'border-danger-fg shadow-[0_0_15px_rgba(244,63,94,0.1)]' : ''}`}>
              <div className="flex justify-center mb-2"><AlertTriangle className={preview.skippedRows.length > 0 ? 'text-danger-fg' : 'text-tertiary'} size={24}/></div>
              <p className="text-display-sm tabular-nums mb-1">{preview.skippedRows.length}</p>
              <p className="text-label text-tertiary">SKIPPED ROWS</p>
            </div>
          </div>

          {preview.skippedRows.length > 0 && (
            <div className="card border-danger-fg bg-danger-bg">
              <h4 className="text-body font-semibold text-danger-fg mb-4 flex items-center gap-2">
                <AlertTriangle size={18} /> Review Skipped Rows
              </h4>
              <ul className="space-y-2 max-h-48 overflow-y-auto">
                {preview.skippedRows.map((err, i) => (
                  <li key={i} className="text-body-sm text-secondary">
                    <span className="font-mono text-danger-fg mr-2">Row {err.row}:</span> {err.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex justify-end gap-4">
            <button 
              className="btn-primary min-w-[160px]" 
              onClick={executeImport}
              disabled={importing || preview.validRecords.length === 0}
            >
              {importing ? 'Importing...' : 'Confirm Import'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
