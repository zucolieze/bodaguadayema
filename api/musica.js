const { insert, clean, parseBody, fail } = require("./_supabase");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Método no permitido" });
  }

  const body = parseBody(req);
  if (body.website) return res.status(200).json({ ok: true }); // bot (honeypot)

  const cancion = clean(body.cancion, 150);
  if (!cancion) return res.status(400).json({ error: "Falta la canción" });

  try {
    await insert("sugerencias_musica", {
      cancion,
      artista: clean(body.artista, 150),
      nombre: clean(body.nombre, 100),
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    return fail(res, err, "No se pudo guardar");
  }
};
