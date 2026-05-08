-- Seed script for ForgeTrack

-- 1. Insert Mentor (Since we can't trigger auth easily here, we explicitly create it)
DO $$
DECLARE
  mentor_id UUID := gen_random_uuid();
  co_fac_id UUID := gen_random_uuid();
BEGIN
  -- Insert mentors into auth.users
  INSERT INTO auth.users (id, email, raw_user_meta_data, encrypted_password, email_confirmed_at, role, aud)
  VALUES 
    (mentor_id, 'nischay@theboringpeople.in', '{"role":"mentor", "display_name":"Nischay"}', crypt('password123', gen_salt('bf')), now(), 'authenticated', 'authenticated'),
    (co_fac_id, 'varun@theboringpeople.in', '{"role":"mentor", "display_name":"Varun"}', crypt('password123', gen_salt('bf')), now(), 'authenticated', 'authenticated');

  INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
  VALUES 
    (gen_random_uuid(), mentor_id, jsonb_build_object('sub', mentor_id, 'email', 'nischay@theboringpeople.in'), 'email', mentor_id, now(), now()),
    (gen_random_uuid(), co_fac_id, jsonb_build_object('sub', co_fac_id, 'email', 'varun@theboringpeople.in'), 'email', co_fac_id, now(), now());

  -- Insert mentors into public.users
  INSERT INTO public.users (id, email, role, display_name)
  VALUES 
    (mentor_id, 'nischay@theboringpeople.in', 'mentor', 'Nischay B K'),
    (co_fac_id, 'varun@theboringpeople.in', 'mentor', 'Varun');
END $$;

-- 2. Insert Students (this will trigger auth user creation for each)
INSERT INTO public.students (name, usn, branch_code, admission_number) VALUES
  ('Abhishek Sharma', '4SH24CS001', 'CS', '24CS001'),
  ('Aditi Rao', '4SH24CS002', 'CS', '24CS002'),
  ('Arjun Patel', '4SH24CS003', 'CS', '24CS003'),
  ('Bhavya Reddy', '4SH24CS004', 'CS', '24CS004'),
  ('Chetan Kumar', '4SH24CS005', 'CS', '24CS005'),
  ('Divya Kulkarni', '4SH24AI001', 'AI', '24AI001'),
  ('Eshaan Singh', '4SH24AI002', 'AI', '24AI002'),
  ('Farah Khan', '4SH24AI003', 'AI', '24AI003'),
  ('Gaurav Joshi', '4SH24AI004', 'AI', '24AI004'),
  ('Harshita Jain', '4SH24IS001', 'IS', '24IS001'),
  ('Ishaan Desai', '4SH24IS002', 'IS', '24IS002'),
  ('Jhanvi Mehta', '4SH24IS003', 'IS', '24IS003'),
  ('Kabir Das', '4SH24CS006', 'CS', '24CS006'),
  ('Lakshmi Narayan', '4SH24CS007', 'CS', '24CS007'),
  ('Manish Verma', '4SH24CS008', 'CS', '24CS008'),
  ('Neha Gupta', '4SH24AI005', 'AI', '24AI005'),
  ('Omkar Shetty', '4SH24AI006', 'AI', '24AI006'),
  ('Pooja Bhat', '4SH24AI007', 'AI', '24AI007'),
  ('Qasim Ali', '4SH24IS004', 'IS', '24IS004'),
  ('Ravi Teja', '4SH24IS005', 'IS', '24IS005'),
  ('Sneha Patil', '4SH24CS009', 'CS', '24CS009'),
  ('Tarun S', '4SH24CS010', 'CS', '24CS010'),
  ('Uma Iyer', '4SH24CS011', 'CS', '24CS011'),
  ('Varsha N', '4SH24AI008', 'AI', '24AI008'),
  ('Yash Agarwal', '4SH24IS006', 'IS', '24IS006');

-- 3. Insert Sessions
INSERT INTO public.sessions (date, topic, month_number, session_type) VALUES
  ('2025-10-01', '8-Layer AI Application Stack', 4, 'offline'),
  ('2025-10-08', 'Introduction to LLMs', 4, 'online'),
  ('2025-10-15', 'Prompt Engineering Patterns', 4, 'offline'),
  ('2025-10-22', 'Embeddings and Vector DBs', 4, 'offline'),
  ('2025-10-29', 'pgvector RAG Implementation', 4, 'online'),
  ('2025-11-05', 'ReAct Agent Pattern', 5, 'offline'),
  ('2025-11-12', 'Tool Calling with Gemini', 5, 'offline'),
  ('2025-11-19', 'Building Memory Systems', 5, 'online'),
  ('2025-11-26', 'Evaluation Frameworks', 5, 'offline'),
  ('2025-12-03', 'Multi-Agent Architectures', 6, 'offline'),
  ('2025-12-10', 'Tiered Autonomy Multi-Agent', 6, 'online'),
  ('2025-12-17', 'Production Deployment Strategies', 6, 'offline'),
  ('2026-01-07', 'Observability and Tracing', 7, 'offline'),
  ('2026-01-14', 'Security & Prompt Injection', 7, 'online'),
  (CURRENT_DATE - INTERVAL '1 day', 'Final Project Demos', 7, 'offline');

-- 4. Insert Attendance
-- Randomly assign attendance (approx 80% present)
DO $$
DECLARE
  s RECORD;
  sess RECORD;
  is_present BOOLEAN;
BEGIN
  FOR s IN SELECT id FROM public.students LOOP
    FOR sess IN SELECT id FROM public.sessions LOOP
      is_present := random() > 0.2; -- 80% chance present
      INSERT INTO public.attendance (student_id, session_id, present, marked_by)
      VALUES (s.id, sess.id, is_present, 'Nischay B K');
    END LOOP;
  END LOOP;
END $$;

-- 5. Insert Materials
INSERT INTO public.materials (session_id, title, type, url)
SELECT id, topic || ' Slides', 'slides', 'https://docs.google.com/presentation/d/placeholder'
FROM public.sessions;

INSERT INTO public.materials (session_id, title, type, url)
SELECT id, topic || ' Recording', 'recording', 'https://youtube.com/watch?v=placeholder'
FROM public.sessions WHERE session_type = 'online';

-- 6. Insert Import Log
INSERT INTO public.import_log (filename, uploaded_by, total_rows, imported_rows, skipped_rows, status)
VALUES 
  ('month3_attendance.csv', 'Nischay B K', 125, 120, 5, 'completed'),
  ('month4_export_final.xlsx', 'Nischay B K', 150, 150, 0, 'completed');
