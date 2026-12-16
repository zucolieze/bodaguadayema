// Endpoint privado para las páginas /invitados y /editarinvitados.
// Protegido con dos claves (variables de entorno en Vercel):
//   CLAVE_INVITADOS → solo ver
//   CLAVE_EDICION   → ver y editar
// Necesita SUPABASE_SERVICE_ROLE_KEY: la anon key no puede leer las tablas.

const crypto = require("crypto");
const { request, clean, parseBody } = require("./_supabase");

function sameSecret(a, b) {
  if (!a || !b) return false;
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

function getRol(req) {
  const clave = req.headers["x-clave"];
  if (sameSecret(clave, process.env.CLAVE_EDICION)) return "editar";
  if (sameSecret(clave, process.env.CLAVE_INVITADOS)) return "ver";
  return null;
}

const TABLAS = ["confirmaciones", "sugerencias_musica"];

function confirmacionDesde(body) {
  const nombre = clean(body.nombre, 100);
  if (!nombre) return null;
  const mensaje =
    typeof body.mensaje === "string" ? body.mensaje.trim().slice(0, 1000) || null : null;
  return { nombre, asiste: body.asiste !== "no" && body.asiste !== false, mensaje };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");

  if (!process.env.CLAVE_INVITADOS && !process.env.CLAVE_EDICION) {
    return res.status(500).json({ error: "Faltan configurar las claves en Vercel" });
  }

  const rol = getRol(req);
  if (!rol) return res.status(401).json({ error: "Clave incorrecta" });

  try {
    if (req.method === "GET") {
      const [confirmaciones, canciones] = await Promise.all([
        request("GET", "confirmaciones?select=*&order=created_at.desc"),
        request("GET", "sugerencias_musica?select=*&order=created_at.desc"),
      ]);
      return res.status(200).json({ rol, confirmaciones, canciones });
    }

    // A partir de acá, todo modifica datos
    if (rol !== "editar") return res.status(403).json({ error: "Esta clave es solo para ver" });

    const id = parseInt((req.query && req.query.id) || "", 10);
    const tabla = (req.query && req.query.tabla) || "confirmaciones";
    if (!TABLAS.includes(tabla)) return res.status(400).json({ error: "Tabla inválida" });

    if (req.method === "POST") {
      const row = confirmacionDesde(parseBody(req));
      if (!row) return res.status(400).json({ error: "El nombre es obligatorio" });
      const [creada] = await request("POST", "confirmaciones", row);
      return res.status(200).json(creada);
    }

    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Falta el id" });

    if (req.method === "PATCH") {
      const row = confirmacionDesde(parseBody(req));
      if (!row) return res.status(400).json({ error: "El nombre es obligatorio" });
      const [editada] = await request("PATCH", `confirmaciones?id=eq.${id}`, row);
      if (!editada) return res.status(404).json({ error: "No existe" });
      return res.status(200).json(editada);
    }

    if (req.method === "DELETE") {
      await request("DELETE", `${tabla}?id=eq.${id}`);
      return res.status(200).json({ ok: true });
    }

    res.setHeader("Allow", "GET, POST, PATCH, DELETE");
    return res.status(405).json({ error: "Método no permitido" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Error con la base de datos" });
  }
};
