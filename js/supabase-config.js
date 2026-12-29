/* ==================================================================
   1. RILEVAMENTO AMBIENTE
   ================================================================== */

const isLocalDevelopment =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "::1" ||
    window.location.hostname === "192.168.1.34";

/* ==================================================================
   2. CONFIGURAZIONE SUPABASE
   Qui sono presenti solo le chiavi pubblicabili: non inserire mai
   la chiave service_role in questo file destinato al browser.
   ================================================================== */

const SUPABASE_URL = isLocalDevelopment
    ? "https://drfagauayebdvyuxymmn.supabase.co"
    : "https://zxgqmoccrxytihgwykoi.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = isLocalDevelopment
    ? "sb_publishable_inTpKd8k5Qf07G2_Qs-r0w_xtUv78KR"
    : "sb_publishable_CKUNrAlnRBM1b1npl8zqPQ__SLPN6KG";

/* ==================================================================
   3. CLIENT SUPABASE
   ================================================================== */

if (!window.supabase || typeof window.supabase.createClient !== "function") {
    throw new Error(
        "Il client Supabase non è disponibile. Controlla la connessione e ricarica la pagina."
    );
}

export const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );