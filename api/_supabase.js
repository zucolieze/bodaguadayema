// Helper compartido (el "_" hace que Vercel no lo publique como endpoint).
// Usa la API REST de Supabase directamente: no necesita dependencias.
// Las variables las crea la integración Vercel ↔ Supabase; si las cargaste
// a mano, alcanza con SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (o SUPABASE_ANON_KEY).

const URL =
  process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

async function insert(table, row) {
  if (!URL || !KEY) throw new Error("Faltan las variables de entorno de Supabase");
  const res = await fetch(`${URL}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(row),
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
}

// Recorta y limpia un texto; devuelve null si queda vacío.
function clean(value, max) {
  if (typeof value !== "string") return null;
  const v = value.trim().replace(/\s+/g, " ").slice(0, max);
  return v || null;
}

function parseBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  try { return JSON.parse(req.body || "{}"); } catch { return {}; }
}

module.exports = { insert, clean, parseBody };
