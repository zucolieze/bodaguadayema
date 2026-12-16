(function () {
  "use strict";
  const MODO = document.body.dataset.modo; // "ver" | "editar"
  const EDITA = MODO === "editar";
  const STORAGE = "boda-clave-" + MODO;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  // Todo lo que escriben los invitados se escapa antes de mostrarlo
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
    );
  const norm = (s) =>
    String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const fmt = new Intl.DateTimeFormat("es-AR", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
    timeZone: "America/Argentina/Buenos_Aires",
  });
  const fecha = (iso) => fmt.format(new Date(iso));

  const state = {
    confirmaciones: [],
    canciones: [],
    filtro: "todos",
    q: "",
    editando: null,
  };

  $("#modo-label").textContent = EDITA ? "Modo edición" : "Solo lectura";
  if (EDITA) $("#agregar").hidden = false;

  // ---------- API ----------
  async function api(method, query, body) {
    const res = await fetch("/api/admin" + (query || ""), {
      method,
      headers: { "Content-Type": "application/json", "x-clave": localStorage.getItem(STORAGE) || "" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(json.error || "Error");
      err.status = res.status;
      throw err;
    }
    return json;
  }

  // ---------- Login ----------
  function mostrarLogin(msg) {
    $("#app").hidden = true;
    $("#login").hidden = false;
    $("#login-msg").textContent = msg || "";
    $("#clave").value = "";
    $("#clave").focus();
  }

  $("#login").addEventListener("submit", (e) => {
    e.preventDefault();
    const clave = $("#clave").value.trim();
    if (!clave) return;
    localStorage.setItem(STORAGE, clave);
    cargar(true);
  });

  $("#salir").addEventListener("click", () => {
    localStorage.removeItem(STORAGE);
    mostrarLogin("");
  });

  async function cargar(desdeLogin) {
    if (!localStorage.getItem(STORAGE)) return mostrarLogin("");
    const btn = $("#recargar");
    btn.disabled = true;
    try {
      const data = await api("GET");
      if (EDITA && data.rol !== "editar") {
        localStorage.removeItem(STORAGE);
        return mostrarLogin("Esa clave es solo para ver la lista, no para editarla.");
      }
      state.confirmaciones = data.confirmaciones || [];
      state.canciones = data.canciones || [];
      $("#login").hidden = true;
      $("#app").hidden = false;
      render();
    } catch (err) {
      if (err.status === 401) {
        localStorage.removeItem(STORAGE);
        mostrarLogin(desdeLogin ? "Clave incorrecta." : "");
      } else if ($("#app").hidden) {
        mostrarLogin("No se pudo cargar: " + err.message);
      } else {
        alert("No se pudo actualizar: " + err.message);
      }
    } finally {
      btn.disabled = false;
    }
  }

  // ---------- Render ----------
  function render() {
    renderStats();
    renderLista();
    renderCanciones();
  }

  function renderStats() {
    const van = state.confirmaciones.filter((c) => c.asiste).length;
    const noVan = state.confirmaciones.length - van;
    $("#stats").innerHTML = `
      <div class="stat stat--si"><strong>${van}</strong><span>Van</span></div>
      <div class="stat stat--no"><strong>${noVan}</strong><span>No van</span></div>
      <div class="stat"><strong>${state.confirmaciones.length}</strong><span>Respuestas</span></div>
      <div class="stat"><strong>${state.canciones.length}</strong><span>Canciones</span></div>`;
  }

  function renderLista() {
    // Nombres repetidos (alguien que confirmó dos veces)
    const veces = {};
    state.confirmaciones.forEach((c) => (veces[norm(c.nombre)] = (veces[norm(c.nombre)] || 0) + 1));

    const q = norm(state.q);
    const items = state.confirmaciones.filter((c) => {
      if (state.filtro === "si" && !c.asiste) return false;
      if (state.filtro === "no" && c.asiste) return false;
      return !q || norm(c.nombre).includes(q);
    });

    if (!items.length) {
      $("#lista").innerHTML = `<li class="empty">${
        state.confirmaciones.length ? "No hay resultados." : "Todavía no confirmó nadie."
      }</li>`;
      return;
    }

    $("#lista").innerHTML = items
      .map((c) => (EDITA && state.editando === c.id ? cardEdicion(c) : card(c, veces[norm(c.nombre)] > 1)))
      .join("");
  }

  function card(c, repetido) {
    return `
      <li class="card" data-id="${c.id}">
        <div class="card__head">
          <strong class="card__name">${esc(c.nombre)}</strong>
          <span class="badge ${c.asiste ? "badge--si" : "badge--no"}">${c.asiste ? "Va" : "No va"}</span>
        </div>
        ${repetido ? `<p class="card__warn">Este nombre aparece más de una vez</p>` : ""}
        ${c.mensaje ? `<p class="card__msg">${esc(c.mensaje)}</p>` : ""}
        <div class="card__foot">
          <time datetime="${esc(c.created_at)}">${fecha(c.created_at)}</time>
          ${EDITA ? `<span class="card__btns">
            <button type="button" class="link" data-accion="editar">Editar</button>
            <button type="button" class="link link--danger" data-accion="borrar">Borrar</button>
          </span>` : ""}
        </div>
      </li>`;
  }

  function cardEdicion(c) {
    return `
      <li class="card card--form" data-id="${c.id}">
        <form class="form" data-form="editar">
          <div class="field"><label>Nombre</label><input type="text" name="nombre" maxlength="100" required value="${esc(c.nombre)}" /></div>
          <div class="field"><label>¿Viene?</label>
            <select name="asiste">
              <option value="si" ${c.asiste ? "selected" : ""}>Sí, va</option>
              <option value="no" ${c.asiste ? "" : "selected"}>No va</option>
            </select>
          </div>
          <div class="field"><label>Comentario</label><textarea name="mensaje" rows="3" maxlength="1000">${esc(c.mensaje)}</textarea></div>
          <div class="card__actions">
            <button class="btn" type="submit">Guardar</button>
            <button class="btn btn--ghost" type="button" data-accion="cancelar">Cancelar</button>
          </div>
        </form>
      </li>`;
  }

  function renderCanciones() {
    if (!state.canciones.length) {
      $("#canciones").innerHTML = `<li class="empty">Todavía no hay sugerencias.</li>`;
      return;
    }
    $("#canciones").innerHTML = state.canciones
      .map((s) => {
        const busqueda = encodeURIComponent([s.cancion, s.artista].filter(Boolean).join(" "));
        return `
        <li class="card" data-id="${s.id}">
          <div class="card__head">
            <strong class="card__name">${esc(s.cancion)}</strong>
          </div>
          ${s.artista ? `<p class="card__sub">${esc(s.artista)}</p>` : ""}
          <div class="card__foot">
            <time datetime="${esc(s.created_at)}">${s.nombre ? "De " + esc(s.nombre) + " · " : ""}${fecha(s.created_at)}</time>
            <span class="card__btns">
              <a class="link" href="https://open.spotify.com/search/${busqueda}" target="_blank" rel="noopener">Buscar en Spotify</a>
              ${EDITA ? `<button type="button" class="link link--danger" data-accion="borrar-cancion">Borrar</button>` : ""}
            </span>
          </div>
        </li>`;
      })
      .join("");
  }

  // ---------- Interacciones ----------
  $$(".tabs [data-tab]").forEach((tab) =>
    tab.addEventListener("click", () => {
      $$(".tabs [data-tab]").forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      $("#panel-confirmaciones").hidden = tab.dataset.tab !== "confirmaciones";
      $("#panel-canciones").hidden = tab.dataset.tab !== "canciones";
    })
  );

  $$("[data-filtro]").forEach((chip) =>
    chip.addEventListener("click", () => {
      state.filtro = chip.dataset.filtro;
      $$("[data-filtro]").forEach((c) => c.classList.toggle("is-on", c === chip));
      renderLista();
    })
  );

  $("#buscar").addEventListener("input", (e) => {
    state.q = e.target.value;
    renderLista();
  });

  $("#recargar").addEventListener("click", () => cargar(false));

  const idDe = (el) => Number(el.closest("[data-id]").dataset.id);
  const datosForm = (form) => ({
    nombre: form.elements.nombre.value,
    asiste: form.elements.asiste.value,
    mensaje: form.elements.mensaje.value,
  });

  if (EDITA) {
    $("#lista").addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-accion]");
      if (!btn) return;
      const id = idDe(btn);
      const accion = btn.dataset.accion;

      if (accion === "editar") { state.editando = id; renderLista(); return; }
      if (accion === "cancelar") { state.editando = null; renderLista(); return; }
      if (accion === "borrar") {
        const c = state.confirmaciones.find((x) => x.id === id);
        if (!confirm(`¿Borrar la confirmación de ${c ? c.nombre : "esta persona"}?`)) return;
        try {
          await api("DELETE", `?tabla=confirmaciones&id=${id}`);
          state.confirmaciones = state.confirmaciones.filter((x) => x.id !== id);
          render();
        } catch (err) { alert("No se pudo borrar: " + err.message); }
      }
    });

    $("#lista").addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;
      const id = idDe(form);
      const btn = $("button[type=submit]", form);
      btn.disabled = true;
      try {
        const editada = await api("PATCH", `?id=${id}`, datosForm(form));
        state.confirmaciones = state.confirmaciones.map((x) => (x.id === id ? editada : x));
        state.editando = null;
        render();
      } catch (err) {
        alert("No se pudo guardar: " + err.message);
        btn.disabled = false;
      }
    });

    $("#form-agregar").addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;
      if (!form.elements.nombre.value.trim()) return form.elements.nombre.focus();
      const btn = $("button[type=submit]", form);
      btn.disabled = true;
      try {
        const nueva = await api("POST", "", datosForm(form));
        state.confirmaciones.unshift(nueva);
        form.reset();
        $("#agregar").open = false;
        render();
      } catch (err) {
        alert("No se pudo agregar: " + err.message);
      } finally {
        btn.disabled = false;
      }
    });

    $("#canciones").addEventListener("click", async (e) => {
      const btn = e.target.closest('[data-accion="borrar-cancion"]');
      if (!btn) return;
      const id = idDe(btn);
      if (!confirm("¿Borrar esta sugerencia?")) return;
      try {
        await api("DELETE", `?tabla=sugerencias_musica&id=${id}`);
        state.canciones = state.canciones.filter((x) => x.id !== id);
        render();
      } catch (err) { alert("No se pudo borrar: " + err.message); }
    });
  }

  // ---------- Descargar CSV (se abre con Excel / Google Sheets) ----------
  $("#csv").addEventListener("click", () => {
    const celda = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const filas = [["Nombre", "Asiste", "Comentario", "Fecha"]].concat(
      state.confirmaciones.map((c) => [c.nombre, c.asiste ? "Sí" : "No", c.mensaje, fecha(c.created_at)])
    );
    filas.push([], ["Canción", "Artista", "Sugerida por", "Fecha"]);
    state.canciones.forEach((s) => filas.push([s.cancion, s.artista, s.nombre, fecha(s.created_at)]));

    // ";" y BOM para que Excel en español lo abra bien
    const csv = "﻿" + filas.map((f) => f.map(celda).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "invitados-guada-ema.csv" });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  cargar(false);
})();
