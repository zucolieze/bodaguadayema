// Helper compartido (el "_" hace que Vercel no lo publique como endpoint).
// Usa la API REST de Supabase directamente: no necesita dependencias.
// Acepta los nombres de variables que crea la integración Vercel ↔ Supabase,
// tanto con las claves viejas (JWT) como con las nuevas (sb_secret_ / sb_publishable_).

const env = (...names) => names.map((n) => process.env[n]).find(Boolean);

const SB_URL = (env("SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL") || "").trim().replace(/\/+$/, "");
const SB_KEY = (
  env(
    "SUPABASE_SERVICE_ROLE_KEY",
    "SUPABASE_SECRET_KEY",
    "SUPABASE_ANON_KEY",
    "SUPABASE_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
  ) || ""
).trim();

class SupabaseError extends Error {
  constructor(motivo, detalle) {
    super(`${motivo}: ${detalle}`);
    this.motivo = motivo;
  }
}

// Traduce la respuesta de Supabase a un motivo entendible (sin datos sensibles)
function motivoDe(status, text) {
  if (/PGRST205|42P01|does not exist|Could not find the table/i.test(text)) return "tabla_inexistente";
  if (/42501|row-level security|permission denied/i.test(text)) return "permiso_denegado";
  if (status === 401 || /Invalid API key|JWT|apikey/i.test(text)) return "clave_supabase_invalida";
  return `supabase_${status}`;
}

// Llamada genérica a la API REST. `path` incluye tabla y filtros,
// ej: "confirmaciones?id=eq.3". Devuelve el JSON (o null si no hay cuerpo).
async function request(method, path, body, devolver = true) {
  if (!SB_URL || !SB_KEY) {
    throw new SupabaseError("faltan_variables", `url=${!!SB_URL} key=${!!SB_KEY}`);
  }
  const headers = { apikey: SB_KEY, "Content-Type": "application/json" };
  // Las claves nuevas (sb_...) no son JWT y no van en Authorization
  if (!SB_KEY.startsWith("sb_")) headers.Authorization = `Bearer ${SB_KEY}`;
  // "representation" necesita permiso de lectura; con la clave pública solo se puede insertar
  if (method !== "GET") headers.Prefer = devolver ? "return=representation" : "return=minimal";

  let res;
  try {
    res = await fetch(`${SB_URL}/rest/v1/${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new SupabaseError("url_invalida", err.message);
  }
  const text = await res.text();
  if (!res.ok) throw new SupabaseError(motivoDe(res.status, text), `${res.status} ${text}`);
  return text ? JSON.parse(text) : null;
}

async function insert(table, row) {
  await request("POST", table, row, false);
}

// Respuesta de error estándar: el motivo ayuda a diagnosticar desde el navegador
function fail(res, err, mensaje) {
  console.error(err);
  return res.status(500).json({ error: mensaje, motivo: err.motivo || "desconocido" });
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

module.exports = { request, insert, clean, parseBody, fail };
