import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABSE_ANON_KEY;

export const supabase = createClient('https://pyjjpomvufxadjbjblwx.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB5ampwb212dWZ4YWRqYmpibHd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczMDM2MjAsImV4cCI6MjA5Mjg3OTYyMH0.FW6gjRygAS_7I5qseAdG4YraKl0Lc-FYmOdyPWHfCCA');
