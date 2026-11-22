require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

// Secret key = full access, bypasses RLS. Server only. Never send it to React.
module.exports = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
