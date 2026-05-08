import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://pyjjpomvufxadjbjblwx.supabase.co';
const supabaseKey = 'sb_publishable_N2p47nEXi4Nl7HRadKVSVg_horXb_eb';
const supabase = createClient(supabaseUrl, supabaseKey);

async function testRLS() {
  const { data, error } = await supabase.from('materials').select('*').limit(1);
  if (error) {
    console.error('Error fetching materials:', error.message);
  } else {
    console.log('Materials:', data);
  }
}
testRLS();
