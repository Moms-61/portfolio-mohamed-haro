/* ═══════════════════════════════════════════════════════════════
   CONFIGURATION SUPABASE — à remplir une seule fois.
   ───────────────────────────────────────────────────────────────
   1. Crée un projet gratuit sur https://supabase.com
   2. Exécute le script supabase/schema.sql dans SQL Editor
   3. Dans Project Settings → API, copie :
      - Project URL           → url
      - anon / public key     → anonKey
   (La clé "anon" est publique par conception : la sécurité repose
    sur les règles RLS PostgreSQL définies dans supabase/schema.sql.)

   Tant que ces deux champs restent vides (""), le site utilise
   assets/js/data.js et admin.html fonctionne en mode aperçu local.
   ═══════════════════════════════════════════════════════════════ */

window.SUPABASE_CONFIG = {
  url: "https://dhxiwpjxjxdfmqsxddln.supabase.co",
  anonKey: "sb_publishable_-Qv4CghBT8EVurVyQlwF7g_qyj2Avsq",
  bucket: "portfolio-media",
  table: "portfolio_data",
  rowId: "main",
};
