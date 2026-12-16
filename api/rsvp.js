const { insert, clean, parseBody, fail } = require("./_supabase");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Método no permitido" });
  }

  const body = parseBody(req);
  if (body.website) return res.status(200).json({ ok: true }); // bot (honeypot)

  const nombre = clean(body.nombre, 100);
  if (!nombre) return res.status(400).json({ error: "El nombre es obligatorio" });

  // El mensaje conserva saltos de línea
  const mensaje =
    typeof body.mensaje === "string" ? body.mensaje.trim().slice(0, 1000) || null : null;

  try {
    await insert("confirmaciones", {
      nombre,
      asiste: body.asiste !== "no",
      mensaje,
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    return fail(res, err, "No se pudo guardar");
  }
};
