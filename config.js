/* =========================================================================
   CONFIGURACIÓN DE LA INVITACIÓN
   -------------------------------------------------------------------------
   Todo lo que hay que personalizar está acá. No hace falta tocar el HTML.
   - Textos: reemplazá lo que está entre comillas.
   - Imágenes: poné la ruta (ej: "img/portada.jpg") o una URL.
     Si queda vacía (""), se muestra un recuadro "hueco" para la foto.
   - Si una sección no se usa, poné `mostrar: false`.
   ========================================================================= */

window.INVITACION = {
  novios: {
    nombre1: "Guada",
    nombre2: "Ema",
    // Frase corta debajo de los nombres
    frase: "¡Nos casamos!",
  },

  // Fecha y hora del evento (formato: AAAA-MM-DDTHH:MM, hora local Argentina)
  fecha: "2027-01-29T20:45",
  zonaHoraria: "-03:00",

  imagenes: {
    portada: "img/portada.jpg", // Foto principal (vertical queda mejor)
    // Dónde van los nombres sobre la foto: "arriba" o "abajo" (que no tapen a los novios)
    textoPortada: "arriba",
    galeria: ["img/foto1.jpg", "img/foto2.jpg", "img/foto3.jpg"], // Agregá o quitá fotos
    segundosPorFoto: 1.5, // Velocidad del carrusel automático
  },

  bienvenida: {
    titulo: "Queremos compartirlo con vos",
    texto:
      "Después de tantos años de elegirnos, de crecer juntos y de compartir sueños, llegó el momento de dar un nuevo paso en nuestra historia. Y no imaginamos vivirlo sin las personas que forman parte de ella",
  },

  // Lugares. Con poner la dirección alcanza: el mapa y el botón "Cómo llegar"
  // se generan solos. Si tienen el link exacto de Google Maps
  // (Compartir → Copiar vínculo), pegalo en `linkMaps` y se usa ese.
  eventos: [
    {
      titulo: "Ceremonia",
      hora: "20:45 hs",
      lugar: "Parroquia San Jose",
      direccion: "Domingo Faustino Sarmiento, Dr. H. G. Rosa &, Huanguelén, Provincia de Buenos Aires",
      linkMaps: "https://maps.app.goo.gl/qXD2isF519irAmyHA?g_st=iw",
    },
    {
      titulo: "Fiesta",
      hora: "22:30 hs",
      lugar: "The Ceres Company",
      direccion: "C. 29, B7545 Huanguelén, Provincia de Buenos Aires",
      linkMaps: "https://maps.app.goo.gl/H9xS17EtF2bKkDah8?g_st=iw",
    },
  ],

  // Texto entre los lugares y el carrusel de fotos
  celebracion: {
    mostrar: true,
    titulo: "Un dulce encuentro",
    texto:
      "Los invitamos a celebrar nuestro amor con un brindis y una mesa de postres, compartiendo una noche llena de música, baile y alegría.",
    nota: "La celebración no incluirá servicio de cena.",
  },

  dressCode: {
    mostrar: true,
    titulo: "Dress code",
    texto: "Elegante sport",
    // Nota al pie (vacío = no se muestra)
    nota:
      "El blanco está reservado exclusivamente para la novia. Y no, el marfil, el crema, el hueso, el perla y el “es beige clarito, no se nota” tampoco cuentan. Ya sabemos que te queda divino, pero ese día no. 😉",
  },

  regalos: {
    mostrar: true,
    titulo: "Regalos",
    texto:
      "Tu presencia es nuestro mejor regalo. Si además querés hacernos un presente, te dejamos nuestros datos:",
    datos: [
      { etiqueta: "Alias", valor: "EMAGUADANALA" },
      { etiqueta: "CBU", valor: "4530000800018259894574" },
      { etiqueta: "Titular", valor: "Guadalupe Sanchez" },
    ],
  },

  musica: {
    titulo: "¿Qué no puede faltar?",
    texto:
      "Armamos una playlist para la fiesta. Escuchala y sugerinos esa canción que te hace salir a la pista.",
    // Link de la playlist de Spotify (Compartir → Copiar enlace).
    // Vacío = se muestra el hueco reservado.
    playlistSpotify:
      "https://open.spotify.com/playlist/0suN0t634e4EUf7e0MJx07?si=Or_nQjltRuq5RBY0BLjtYA&utm_source=whatsapp&pi=Uywxf5EgR6iEQ&pt=3bbe048fb0cfe3f3dd86a59c2291304a",
    // Link de invitación a la playlist colaborativa (el que dice "Unite y editala").
    // Si está, aparece un botón para que los invitados se sumen y agreguen temas.
    // Vacío = no se muestra el botón.
    linkColaborativo:
      "https://open.spotify.com/playlist/0suN0t634e4EUf7e0MJx07?si=Or_nQjltRuq5RBY0BLjtYA&utm_source=whatsapp&pi=Uywxf5EgR6iEQ&pt=3bbe048fb0cfe3f3dd86a59c2291304a",
  },

  confirmacion: {
    titulo: "Confirmá tu asistencia",
    texto: "Nos ayuda mucho que nos confirmes antes del",
    fechaLimite: "Lunes 18 de Enero",
  },

  cierre: {
    texto: "¡Te esperamos!",
    firma: "Guada & Ema",
  },
};
