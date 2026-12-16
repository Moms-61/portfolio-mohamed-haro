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
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRoeGl3cGp4anhkZm1xc3hkZGxuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1NTkxMzAsImV4cCI6MjExMjEzNTEzMH0.6JQJwWqjU-Vk0jShiNY033a5PIlpDw6F_O3O5Girfw4",
  bucket: "portfolio-media",
  table: "portfolio_data",
  rowId: "main",
};
