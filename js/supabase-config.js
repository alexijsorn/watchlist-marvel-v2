const isLocalDevelopment =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

const SUPABASE_URL = isLocalDevelopment
    ? "https://drfagauayebdvyuxymmn.supabase.co"
    : "https://zxgqmoccrxytihgwykoi.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = isLocalDevelopment
    ? "sb_publishable_inTpKd8k5Qf07G2_Qs-r0w_xtUv78KR"
    : "sb_publishable_CKUNrAlnRBM1b1npl8zqPQ__SLPN6KG";

const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );