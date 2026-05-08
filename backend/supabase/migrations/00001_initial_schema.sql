-- 1. Create import_log table first (no dependencies)
CREATE TABLE public.import_log (
  id SERIAL PRIMARY KEY,
  filename TEXT NOT NULL,
  uploaded_by TEXT NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  total_rows INTEGER NOT NULL,
  imported_rows INTEGER NOT NULL,
  skipped_rows INTEGER NOT NULL,
  warnings JSONB,
  column_mapping JSONB,
  status TEXT NOT NULL CHECK (status IN ('completed', 'partial', 'failed', 'in_progress'))
);

-- 2. Create students table
CREATE TABLE public.students (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  usn TEXT UNIQUE NOT NULL,
  admission_number TEXT,
  email TEXT,
  branch_code TEXT NOT NULL,
  batch TEXT DEFAULT '2024-2028',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create sessions table
CREATE TABLE public.sessions (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL UNIQUE CHECK (date >= '2025-08-04'::date AND date <= CURRENT_DATE),
  topic TEXT NOT NULL,
  month_number INTEGER NOT NULL CHECK (month_number BETWEEN 1 AND 10),
  duration_hours DECIMAL(3,1) DEFAULT 2.0,
  session_type TEXT DEFAULT 'offline' CHECK (session_type IN ('offline', 'online')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Create attendance table
CREATE TABLE public.attendance (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  session_id INTEGER NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  present BOOLEAN NOT NULL,
  marked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  marked_by TEXT DEFAULT 'system',
  import_id INTEGER REFERENCES public.import_log(id) ON DELETE SET NULL,
  UNIQUE(student_id, session_id)
);

-- 5. Create materials table
CREATE TABLE public.materials (
  id SERIAL PRIMARY KEY,
  session_id INTEGER NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('slides', 'recording', 'document', 'link')),
  url TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Create users table (mirrors auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('mentor', 'student')),
  student_id INTEGER REFERENCES public.students(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Trigger to auto-create auth user when a student is created
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.handle_new_student()
RETURNS TRIGGER AS $$
DECLARE
  new_user_id UUID;
BEGIN
  new_user_id := gen_random_uuid();
  
  -- Insert into auth.users using pgcrypto for the password (password = USN)
  INSERT INTO auth.users (id, email, raw_user_meta_data, encrypted_password, email_confirmed_at, role, aud)
  VALUES (
    new_user_id,
    NEW.usn || '@forge.local',
    jsonb_build_object('role', 'student', 'display_name', NEW.name),
    crypt(NEW.usn, gen_salt('bf')),
    now(),
    'authenticated',
    'authenticated'
  );

  -- Insert into auth.identities to enable password login
  INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
  VALUES (gen_random_uuid(), new_user_id, jsonb_build_object('sub', new_user_id, 'email', NEW.usn || '@forge.local'), 'email', new_user_id, now(), now());

  -- Insert into public.users
  INSERT INTO public.users (id, email, role, student_id, display_name)
  VALUES (new_user_id, NEW.usn || '@forge.local', 'student', NEW.id, NEW.name);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_student_created
  AFTER INSERT ON public.students
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_student();

-- 8. Row Level Security (RLS)

-- Enable RLS on all tables
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Helper to check if current user is mentor
CREATE OR REPLACE FUNCTION auth.is_mentor() RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'mentor'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Users Table Policies
CREATE POLICY "Users can read own profile" ON public.users FOR SELECT USING (id = auth.uid());
CREATE POLICY "Mentors can read all users" ON public.users FOR ALL USING (auth.is_mentor());

-- Students Table Policies
CREATE POLICY "Students can read own student record" ON public.students FOR SELECT USING (
  id = (SELECT student_id FROM public.users WHERE id = auth.uid())
);
CREATE POLICY "Mentors can manage all students" ON public.students FOR ALL USING (auth.is_mentor());

-- Sessions Table Policies
CREATE POLICY "Anyone can read sessions" ON public.sessions FOR SELECT USING (true);
CREATE POLICY "Mentors can manage sessions" ON public.sessions FOR ALL USING (auth.is_mentor());

-- Attendance Table Policies
CREATE POLICY "Students can read own attendance" ON public.attendance FOR SELECT USING (
  student_id = (SELECT student_id FROM public.users WHERE id = auth.uid())
);
CREATE POLICY "Mentors can manage all attendance" ON public.attendance FOR ALL USING (auth.is_mentor());

-- Materials Table Policies
CREATE POLICY "Anyone can read materials" ON public.materials FOR SELECT USING (true);
CREATE POLICY "Mentors can manage materials" ON public.materials FOR ALL USING (auth.is_mentor());

-- ImportLog Table Policies
CREATE POLICY "Mentors can read/write import logs" ON public.import_log FOR ALL USING (auth.is_mentor());
