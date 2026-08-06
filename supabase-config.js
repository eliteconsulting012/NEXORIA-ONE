// ===================================================================
// NEXORIA ONE — Configuration Supabase
// ===================================================================
// 1. Crée un compte gratuit sur https://supabase.com
// 2. Crée un projet (choisis une région proche, ex. Europe/Frankfurt)
// 3. Va dans Project Settings > API
// 4. Copie "Project URL" et "anon public key" ci-dessous
// -------------------------------------------------------------------

const SUPABASE_URL = "https://rhsisgfcceziiazitnlx.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJoc2lzZ2ZjY2V6aWlheml0bmx4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU5NTkyOTIsImV4cCI6MjEwMTUzNTI5Mn0.EXCAPFGob1AOWCH_MT52daVSoSs7LwhpmrnRlPKU43w";

// Ne touche pas à ce qui suit — ça initialise la connexion.
const supabaseClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

if (!supabaseClient) {
  console.error("Le SDK Supabase n'a pas pu se charger. Vérifie la balise <script> Supabase dans le HTML.");
}
