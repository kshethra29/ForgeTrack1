import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://pyjjpomvufxadjbjblwx.supabase.co';
const supabaseKey = 'sb_publishable_N2p47nEXi4Nl7HRadKVSVg_horXb_eb';
const supabase = createClient(supabaseUrl, supabaseKey);

async function createDevUser() {
  const { data, error } = await supabase.auth.signUp({
    email: 'test1@test.com',
    password: 'password123',
    options: {
      data: { role: 'mentor', display_name: 'Test' }
    }
  });
  if (error) {
    console.error('Error creating user:', error.message);
  } else {
    console.log('User created:', data?.user?.email);
  }
}
createDevUser();
