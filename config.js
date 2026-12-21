const SUPABASE_URL = 'https://cgzyhoamkfjetmfawebz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_7ZJ-cOKYLO7bY4D6FPbUnA_4ws7YaVs';

if (!window.supabase) {
    console.error("Supabase SDK not loaded.");
}

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
