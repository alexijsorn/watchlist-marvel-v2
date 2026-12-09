const SUPABASE_URL =
    "https://zxgqmoccrxytihgwykoi.supabase.co";

const SUPABASE_ANON_KEY =
    "sb_publishable_CKUNrAlnRBM1b1npl8zqPQ__SLPN6KG";

const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
    );