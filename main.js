(function () {
  "use strict";
  const C = window.INVITACION;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const get = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), C);
  const enc = encodeURIComponent;

  const PHOTO_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3.5"/><path d="M8 5l1.5-2h5L16 5"/></svg>';

  function placeholder(label) {
    return `<div class="ph"><div>${PHOTO_ICON}${label}</div></div>`;
  }
  function media(src, label, alt) {
    return src ? `<img src="${src}" alt="${alt || ""}" loading="lazy" />` : placeholder(label);
  }

  // ---------- Textos simples ----------
  $$("[data-bind]").forEach((el) => {
    const v = get(el.dataset.bind);
    if (v != null) el.textContent = v;
  });

  // ---------- Secciones opcionales ----------
  if (C.dressCode && C.dressCode.mostrar === false) $("#dresscode").hidden = true;
  if (!C.celebracion || C.celebracion.mostrar === false) $("#celebracion").hidden = true;
  if (C.regalos && C.regalos.mostrar === false) $("#regalos").hidden = true;

  // ---------- Fecha ----------
  const fecha = new Date(C.fecha + ":00" + C.zonaHoraria);
  const tz = "America/Argentina/Buenos_Aires";
  const fechaTxt = new Intl.DateTimeFormat("es-AR", {
    day: "numeric", month: "long", year: "numeric", timeZone: tz,
  }).format(fecha);
  $("#hero-date").textContent = fechaTxt;

  // ---------- Portada ----------
  $("#hero-media").innerHTML = media(C.imagenes.portada, "Foto de portada", `${C.novios.nombre1} y ${C.novios.nombre2}`);
  if (!C.imagenes.portada) $(".hero").classList.add("hero--noimg");
  else if (C.imagenes.textoPortada === "arriba") $(".hero").classList.add("hero--top");

  // ---------- Galería ----------
  const fotos = C.imagenes.galeria || [];
  if (!fotos.length) $("#galeria-section").hidden = true;
  $("#galeria").innerHTML = fotos
    .map((src, i) => `<div class="gallery__item">${media(src, `Foto ${i + 1}`, "")}</div>`)
    .join("");
  if (fotos.length > 1) carrusel($("#galeria"), $("#galeria-dots"), fotos.length);

  // Carrusel infinito: se clonan las fotos a ambos lados y, cuando el scroll
  // cae en un clon, se salta sin animación a la foto original equivalente.
  function carrusel(track, dotsBox, n) {
    const originales = Array.from(track.children);
    const clonar = (el) => {
      const c = el.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      return c;
    };
    originales.forEach((el) => track.appendChild(clonar(el)));
    originales.slice().reverse().forEach((el) => track.insertBefore(clonar(el), track.firstChild));
    // Orden: [clones n] [originales n] [clones n]

    const items = track.children;
    const centro = (i) => items[i].offsetLeft - (track.clientWidth - items[i].offsetWidth) / 2;
    const paso = () => items[1].offsetLeft - items[0].offsetLeft;
    const actual = () => Math.round((track.scrollLeft - centro(0)) / paso());
    const ir = (i, suave) => track.scrollTo({ left: centro(i), behavior: suave ? "smooth" : "auto" });

    dotsBox.innerHTML = Array.from({ length: n }, (_, k) =>
      `<button type="button" aria-label="Foto ${k + 1}"></button>`).join("");
    const dots = Array.from(dotsBox.children);
    dots.forEach((d, k) => d.addEventListener("click", () => { ir(n + k, true); pausar(); }));
    const marcar = () => {
      const k = ((actual() % n) + n) % n;
      dots.forEach((d, j) => d.classList.toggle("is-on", j === k));
    };

    const normalizar = () => {
      const i = actual();
      if (i < n) ir(i + n, false);
      else if (i >= 2 * n) ir(i - n, false);
    };

    let finScroll;
    track.addEventListener("scroll", () => {
      marcar();
      clearTimeout(finScroll);
      finScroll = setTimeout(normalizar, 140);
    }, { passive: true });

    // Avance automático (se pausa mientras la persona desliza con el dedo)
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pausadoHasta = 0;
    const pausar = () => (pausadoHasta = Date.now() + 5000);
    ["pointerdown", "touchstart", "wheel"].forEach((ev) =>
      track.addEventListener(ev, pausar, { passive: true }));
    if (!reducido) {
      setInterval(() => {
        if (document.hidden || Date.now() < pausadoHasta) return;
        ir(actual() + 1, true);
      }, (C.imagenes.segundosPorFoto || 3.5) * 1000);
    }

    const inicio = () => { ir(n, false); marcar(); };
    requestAnimationFrame(inicio);
    window.addEventListener("resize", () => ir(actual(), false));
  }

  // ---------- Eventos + mapas ----------
  $("#eventos").innerHTML = C.eventos
    .map((ev) => {
      const q = enc(ev.direccion);
      const comoLlegar = ev.linkMaps || `https://www.google.com/maps/dir/?api=1&destination=${q}`;
      return `
        <article class="event">
          <h3 class="event__title">${ev.titulo}</h3>
          <p class="event__time">${ev.hora}</p>
          <p class="event__place">${ev.lugar}</p>
          <p class="event__addr">${ev.direccion}</p>
          <div class="map">
            <iframe src="https://maps.google.com/maps?q=${q}&z=15&output=embed"
              loading="lazy" referrerpolicy="no-referrer-when-downgrade"
              title="Mapa: ${ev.lugar}"></iframe>
          </div>
          <a class="btn" href="${comoLlegar}" target="_blank" rel="noopener">Cómo llegar</a>
        </article>`;
    })
    .join("");

  // ---------- Cuenta regresiva ----------
  const cd = {};
  $$("[data-cd]").forEach((el) => (cd[el.dataset.cd] = el));
  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    let diff = Math.max(0, fecha - Date.now());
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    const s = Math.floor(diff / 1e3);
    cd.d.textContent = d; cd.h.textContent = pad(h); cd.m.textContent = pad(m); cd.s.textContent = pad(s);
  }
  tick();
  setInterval(tick, 1000);

  // ---------- Agendar (Google Calendar) ----------
  const toCal = (dt) => dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const fin = new Date(fecha.getTime() + 8 * 36e5);
  const primerLugar = C.eventos[0] || {};
  $("#btn-calendar").href =
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${enc(`Casamiento ${C.novios.nombre1} & ${C.novios.nombre2}`)}` +
    `&dates=${toCal(fecha)}/${toCal(fin)}` +
    `&location=${enc(primerLugar.direccion || "")}` +
    `&details=${enc(location.href.split("?")[0])}`;

  // ---------- Spotify ----------
  const sp = (C.musica.playlistSpotify || "").match(/playlist\/([A-Za-z0-9]+)/);
  $("#spotify").innerHTML = sp
    ? `<iframe src="https://open.spotify.com/embed/playlist/${sp[1]}?utm_source=generator&theme=0"
         allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
         loading="lazy" title="Playlist de Spotify"></iframe>`
    : placeholder("Acá va la playlist de Spotify");
  if (C.musica.linkColaborativo) {
    $("#spotify").insertAdjacentHTML(
      "beforeend",
      `<a class="btn btn--ghost spotify__join" href="${C.musica.linkColaborativo}" target="_blank" rel="noopener">Sumate y agregá temas</a>`
    );
  }

  // ---------- Regalos ----------
  const datos = (C.regalos && C.regalos.datos) || [];
  $("#regalos-datos").innerHTML = datos
    .map(
      (d) => `<div><span><dt>${d.etiqueta}</dt><dd>${d.valor}</dd></span>
              <button type="button" class="copy" data-copy="${d.valor}">Copiar</button></div>`
    )
    .join("");
  $("#btn-regalos").addEventListener("click", (e) => {
    const box = $("#regalos-datos");
    box.hidden = !box.hidden;
    e.currentTarget.setAttribute("aria-expanded", String(!box.hidden));
    e.currentTarget.textContent = box.hidden ? "Ver datos" : "Ocultar datos";
  });
  $("#regalos-datos").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-copy]");
    if (!btn) return;
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = "¡Copiado!";
      setTimeout(() => (btn.textContent = "Copiar"), 1800);
    } catch (_) { /* sin permiso de portapapeles: el dato igual está visible */ }
  });

  // ---------- Nombre precargado desde el link (?invitado=Juan%20Perez) ----------
  const invitado = new URLSearchParams(location.search).get("invitado");
  if (invitado) $("#r-nombre").value = invitado.slice(0, 100);

  // ---------- Formularios ----------
  function wireForm(form, endpoint, required, okMsg) {
    const status = $(".form__status", form);
    const btn = $("button[type=submit]", form);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      status.className = "form__status";
      status.textContent = "";

      const data = Object.fromEntries(new FormData(form));
      let valid = true;
      required.forEach((name) => {
        const input = form.elements[name];
        const empty = !String(data[name] || "").trim();
        input.setAttribute("aria-invalid", empty ? "true" : "false");
        if (empty && valid) input.focus();
        if (empty) valid = false;
      });
      if (!valid) {
        status.classList.add("err");
        status.textContent = "Completá los campos marcados.";
        return;
      }

      btn.disabled = true;
      const label = btn.textContent;
      btn.textContent = "Enviando…";
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || "Error");
        status.classList.add("ok");
        status.textContent = typeof okMsg === "function" ? okMsg(data) : okMsg;
        form.reset();
        if (invitado && form.elements.nombre && form.id === "form-rsvp") form.elements.nombre.value = invitado;
      } catch (err) {
        status.classList.add("err");
        status.textContent = "No se pudo enviar. Probá de nuevo en un ratito.";
      } finally {
        btn.disabled = false;
        btn.textContent = label;
      }
    });
  }

  wireForm($("#form-rsvp"), "/api/rsvp", ["nombre"], (d) =>
    d.asiste === "si" ? "¡Gracias! Te esperamos 💛" : "¡Gracias por avisarnos! Te vamos a extrañar."
  );
  wireForm($("#form-musica"), "/api/musica", ["cancion"], "¡Anotada! Gracias por la sugerencia 🎶");

  // ---------- Aparición al hacer scroll ----------
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      }),
      { threshold: 0.12 }
    );
    $$(".reveal").forEach((el) => io.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("is-visible"));
  }
})();
