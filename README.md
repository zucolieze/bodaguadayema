# Invitación · Guada & Ema

Invitación web de una sola página, pensada para el celular. Es HTML/CSS/JS estático (no hay build) y tiene dos funciones serverless de Vercel que guardan los datos en Supabase.

## Estructura

| Archivo | Qué es |
|---|---|
| `config.js` | **Todo el contenido**: textos, fotos, fecha, lugares, playlist y datos de regalo |
| `index.html` | Estructura de la página |
| `styles.css` | Estilos (la paleta de colores está arriba de todo, en `:root`) |
| `main.js` | Arma la página a partir de `config.js` y maneja los formularios |
| `img/` | Las fotos de los novios van acá |
| `api/rsvp.js` | `POST /api/rsvp`: guarda la confirmación |
| `api/musica.js` | `POST /api/musica`: guarda la sugerencia de canción |
| `invitados.html`, `editarinvitados.html`, `admin.js`, `admin.css` | Páginas privadas para ver y editar las respuestas |
| `api/admin.js` | Endpoint protegido con clave que usan esas páginas |
| `vercel.json` | Hace que `/invitados` funcione sin el `.html` |
| `supabase/schema.sql` | Tablas y permisos para Supabase |

## Puesta en marcha

1. **Supabase**: en *SQL Editor* pegá el contenido de `supabase/schema.sql` y ejecutalo (con *Run*).
2. **Vercel**: en *Settings → Environment Variables* tienen que estar:
   - `SUPABASE_URL` (o `NEXT_PUBLIC_SUPABASE_URL`)
   - `SUPABASE_SERVICE_ROLE_KEY` (recomendada; o `SUPABASE_ANON_KEY`)

   Si conectaste Supabase con la integración de Vercel, estas variables ya se crean solas.
3. En *Settings → General → Framework Preset* elegí **Other**. Dejá vacíos el *Build Command* y el *Output Directory*.
4. Hacé push a `main` y Vercel despliega.

## Personalizar

Todo se edita en `config.js`:

- **Fotos**: copiá los archivos en `img/` y poné la ruta (`"img/portada.jpg"`). Si un campo de imagen queda vacío, en la página aparece un recuadro punteado que marca el lugar de la foto.
- **Ubicación**: alcanza con escribir la `direccion`. El mapa y el botón "Cómo llegar" se generan solos. Para un punto exacto, pegá en `linkMaps` el link que da Google Maps en *Compartir*.
- **Spotify**: pegá el link de la playlist en `musica.playlistSpotify`. Mientras esté vacío, en la página se ve el espacio reservado.
- **Secciones opcionales**: para ocultar una, poné `mostrar: false` en `dressCode` o en `regalos`.
- **Colores y tipografías**: se cambian en las variables al principio de `styles.css`.
- **Vista previa en WhatsApp**: en `index.html`, descomentá `og:image` y poné la URL completa de una foto.

## Links personalizados

Si al link le agregás `?invitado=Nombre`, el nombre de la confirmación aparece ya completado:

```
https://tu-sitio.vercel.app/?invitado=Tía%20Marta
```

## Ver las respuestas

### Desde la web (para los novios)

| Link | Qué permite |
|---|---|
| `/invitados` | Ver la lista: resumen, buscador, filtro de van/no van, canciones sugeridas y descarga para Excel |
| `/editarinvitados` | Lo mismo, más editar, borrar y agregar confirmaciones a mano, y borrar canciones |

Cada link pide una clave la primera vez y después la recuerda en ese celular. Las claves se cargan en Vercel, en *Settings → Environment Variables*:

- `CLAVE_INVITADOS`: la clave para ver
- `CLAVE_EDICION`: la clave para editar, que también sirve para ver

Además tiene que estar `SUPABASE_SERVICE_ROLE_KEY`, porque la anon key no puede leer las tablas. Después de cargar o cambiar variables hay que hacer *Redeploy*.

Las páginas no aparecen en Google (`noindex`). Igual, lo que protege los datos es la clave y no que el link esté oculto: el endpoint `/api/admin` sin clave no devuelve nada.

### Desde Supabase

En *Table Editor*:

- `confirmaciones`: tiene el nombre, si asiste o no y el mensaje
- `sugerencias_musica`: tiene la canción, el artista y quién la sugirió
- `resumen_confirmaciones`: muestra cuántos van y cuántos no

Las sugerencias del formulario se guardan en la base de datos y hay que pasarlas a mano a Spotify. Quien tenga cuenta de Spotify también puede agregar temas directo, con el botón "Sumate y agregá temas" (`musica.linkColaborativo`).

## Probar en local

```
npm i -g vercel
vercel dev
```

`vercel dev` levanta la página y también las funciones de `/api`. Si en cambio abrís el `index.html` directamente, se ve el diseño pero los formularios no funcionan.
