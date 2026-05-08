import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://pyjjpomvufxadjbjblwx.supabase.co';
const supabaseKey = 'sb_publishable_N2p47nEXi4Nl7HRadKVSVg_horXb_eb';
const supabase = createClient(supabaseUrl, supabaseKey);

async function testLogin() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: 'nischay@theboringpeople.in',
    password: 'password123'
  });
  if (error) {
    console.error('Error logging in:', error.message);
  } else {
    console.log('Logged in:', data?.user?.email);
  }
}
testLogin();
