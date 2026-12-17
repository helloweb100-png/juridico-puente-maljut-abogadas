/* =========================================================
   Puente & Maljut Abogadas · «El Expediente Dorado»
   JavaScript propio + Lenis (scroll suave, opcional)
   ========================================================= */

/* ---------- Constantes del negocio (único lugar donde vive el número) ---------- */
const WHATSAPP = "525535217427";      // WhatsApp principal (CDMX)
const WHATSAPP_QRO = "524422944042";  // WhatsApp Querétaro

(function () {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktop = () => window.innerWidth >= 900;
  let vh = window.innerHeight;
  let lenis = null;

  /* =====================================================
     1. WhatsApp: todos los [data-wa] arman su enlace aquí
     ===================================================== */
  function waURL(num, msg) {
    return "https://wa.me/" + num + (msg ? "?text=" + encodeURIComponent(msg) : "");
  }
  function armarWA(a) {
    const num = a.dataset.wa === "qro" ? WHATSAPP_QRO : WHATSAPP;
    if (!num) { a.hidden = true; return; }
    a.href = waURL(num, a.dataset.msg || "");
    a.target = "_blank";
    a.rel = "noopener";
  }
  $$("[data-wa]").forEach(armarWA);
  if (!WHATSAPP) {
    $$("[data-wa-hide]").forEach((e) => (e.hidden = true));
    const fb = $("#formBtn"); if (fb) fb.hidden = true;
  }

  /* =====================================================
     2. Cargador «El Sello»
     ===================================================== */
  const loader = $("#loader");
  const marcas = $("#ldMarcas");
  if (marcas) {
    let h = "";
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const c = Math.cos(a), s = Math.sin(a);
      h += '<line style="--i:' + i + '" x1="' + (100 + c * 92).toFixed(2) + '" y1="' + (100 + s * 92).toFixed(2) +
        '" x2="' + (100 + c * 98).toFixed(2) + '" y2="' + (100 + s * 98).toFixed(2) + '"/>';
    }
    marcas.innerHTML = h;
  }
  // índice de cada palabra del titular (escalón de 70 ms)
  $$("#h1 .w > span").forEach((s, i) => s.style.setProperty("--k", i));

  function abrirHero() {
    root.classList.remove("cargando");
    root.classList.add("hero-on");
    if (lenis) lenis.start();
  }
  if (loader && !reduce) {
    const pct = $("#ldPct");
    const t0 = performance.now();
    const dur = 1700;
    (function paso(t) {
      const k = clamp((t - t0) / dur, 0, 1);
      if (pct) pct.textContent = Math.round(1 - Math.pow(1 - k, 2.2) > 0 ? (1 - Math.pow(1 - k, 2.2)) * 100 : 0);
      if (k < 1) requestAnimationFrame(paso); else if (pct) pct.textContent = "100";
    })(t0);
    setTimeout(() => { loader.classList.add("abierto"); abrirHero(); }, dur);
    setTimeout(() => loader.classList.add("listo"), dur + 600);
  } else {
    if (loader) loader.classList.add("listo");
    abrirHero();
  }

  /* =====================================================
     3. Lenis (opcional) + motor de escenas
     ===================================================== */
  if (window.Lenis && !reduce) {
    try {
      lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true });
      if (root.classList.contains("cargando")) lenis.stop();
    } catch (e) { lenis = null; }
  }
  if (!reduce) root.classList.add("escenas");

  const escenas = $$("[data-escena]");
  const progs = $$("[data-prog]");
  const cab = $("#cab");
  const barra = $(".cab__prog");
  const pasos = $$(".paso");
  const barraNodos = $$(".proc__barra b");
  const pista = $(".pista");
  const creds = $$(".cred");
  const franja = $("#franja");
  const secIds = ["anatomia", "honorarios", "proceso", "despacho", "equipo", "faq"];
  const navLinks = $$(".nav a");
  let dirty = true, lastY = -1, prevY = window.scrollY, vel = 0, skPrev = 0;

  function medir() {
    vh = window.innerHeight;
    if (pista && desktop()) {
      pista.style.setProperty("--max", Math.max(0, pista.scrollWidth - window.innerWidth) + "px");
    }
    dirty = true;
  }

  function actualizarEscenas() {
    if (reduce) return;
    for (const el of escenas) {
      const r = el.getBoundingClientRect();
      const tot = r.height - vh;
      const p = tot > 0 ? clamp(-r.top / tot, 0, 1) : 1;
      el.style.setProperty("--p", p.toFixed(4));
      const tipo = el.dataset.escena;
      if (tipo === "abrir") {
        const t = clamp((p - 0.05) / 0.55, 0, 1);
        el.style.setProperty("--e", (t * t * (3 - 2 * t)).toFixed(4));
      }
      el.classList.toggle("fin", p > (parseFloat(el.dataset.fin) || 0.85));
      if (tipo === "proceso") {
        const idx = Math.min(pasos.length - 1, Math.round(p * (pasos.length - 1)));
        pasos.forEach((s, i) => s.classList.toggle("act", i === idx));
        barraNodos.forEach((b, i) => b.classList.toggle("on", i <= idx));
      }
    }
  }

  function actualizarProgs() {
    for (const el of progs) {
      const r = el.getBoundingClientRect();
      const p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.35), 0, 1);
      el.style.setProperty("--pp", p.toFixed(4));
      if (el.classList.contains("tl")) {
        $$(".nodo", el).forEach((n) => n.classList.toggle("on", p >= parseFloat(n.dataset.t)));
      }
    }
  }

  function actualizarCreds() {
    for (const c of creds) {
      const r = c.getBoundingClientRect();
      c.classList.toggle("on", reduce || r.top < vh * 0.62);
    }
  }

  function actualizarCab(y) {
    if (cab) cab.classList.toggle("fija", y > 40);
    if (barra) {
      const max = document.documentElement.scrollHeight - vh;
      barra.style.setProperty("--sp", max > 0 ? clamp(y / max, 0, 1).toFixed(4) : 0);
    }
    let act = null;
    for (const id of secIds) {
      const s = document.getElementById(id);
      if (!s) continue;
      const r = s.getBoundingClientRect();
      if (r.top <= vh * 0.35 && r.bottom > vh * 0.35) act = id;
    }
    navLinks.forEach((a) => a.classList.toggle("act", a.getAttribute("href") === "#" + act));
  }

  function frame(t) {
    if (lenis) lenis.raf(t);
    const y = window.scrollY;
    if (y !== lastY || dirty) {
      lastY = y; dirty = false;
      actualizarEscenas(); actualizarProgs(); actualizarCreds(); actualizarCab(y);
    }
    // inclinación de la marquesina según la velocidad de scroll
    vel += ((y - prevY) - vel) * 0.1;
    prevY = y;
    if (franja && !reduce) {
      const sk = clamp(-vel * 0.12, -8, 8);
      if (Math.abs(sk - skPrev) > 0.02) { skPrev = sk; franja.style.setProperty("--sk", sk.toFixed(2) + "deg"); }
    }
    requestAnimationFrame(frame);
  }
  medir();
  requestAnimationFrame(frame);
  window.addEventListener("resize", () => { medir(); geo(); }, { passive: true });
  window.addEventListener("load", () => { medir(); geo(); });

  /* ---- anclas con Lenis ---- */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const dest = document.querySelector(id);
      if (!dest) return;
      closeMenu();
      if (lenis) {
        e.preventDefault();
        lenis.scrollTo(dest, { offset: id === "#inicio" ? 0 : -4, duration: 1.6 });
      }
    });
  });

  /* =====================================================
     4. Menú móvil
     ===================================================== */
  const burger = $("#burger");
  const menu = $("#menu");
  function closeMenu() {
    if (!burger || !root.classList.contains("menu-abierto")) return;
    root.classList.remove("menu-abierto");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Abrir menú");
    if (menu) menu.setAttribute("aria-hidden", "true");
    if (lenis) lenis.start();
  }
  if (burger) {
    burger.addEventListener("click", () => {
      const abrir = !root.classList.contains("menu-abierto");
      root.classList.toggle("menu-abierto", abrir);
      burger.setAttribute("aria-expanded", String(abrir));
      burger.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
      if (menu) menu.setAttribute("aria-hidden", String(!abrir));
      if (lenis) abrir ? lenis.stop() : lenis.start();
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
  }

  /* =====================================================
     5. Revelado (IntersectionObserver + respaldo por geometría)
     ===================================================== */
  const revelables = $$("[data-reveal],[data-vista]");
  // en móvil los pasos del proceso entran alternados
  if (!desktop()) pasos.forEach((p, i) => p.setAttribute("data-reveal", i % 2 ? "right" : "left"));
  const pendientes = new Set($$("[data-reveal],[data-vista]"));
  void revelables;

  // contadores: arrancan en 0 si habrá animación
  const contadores = $$("[data-count]");
  if (!reduce) contadores.forEach((c) => (c.textContent = "0"));

  function contar(el, hasta, ms) {
    const t0 = performance.now();
    (function paso(t) {
      const k = clamp((t - t0) / ms, 0, 1);
      el.textContent = Math.round(hasta * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(paso);
    })(t0);
  }
  function mostrar(el) {
    if (el.classList.contains("visto")) { pendientes.delete(el); return; }
    el.classList.add("visto");
    pendientes.delete(el);
    const cs = el.matches("[data-count]") ? [el] : $$("[data-count]", el);
    cs.forEach((c) => {
      const n = parseInt(c.dataset.count, 10) || 0;
      if (reduce) c.textContent = n; else contar(c, n, 1600);
    });
  }
  function geo() {
    pendientes.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh * 0.96) mostrar(el);
    });
  }
  if (reduce) {
    pendientes.forEach(mostrar);
  } else {
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => {
        es.forEach((en) => { if (en.isIntersecting) { mostrar(en.target); io.unobserve(en.target); } });
      }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
      pendientes.forEach((el) => io.observe(el));
    }
    let rafG = 0;
    const pedirGeo = () => { if (!rafG) rafG = requestAnimationFrame(() => { rafG = 0; geo(); }); };
    window.addEventListener("scroll", pedirGeo, { passive: true });
    window.addEventListener("resize", pedirGeo, { passive: true });
    setTimeout(geo, 2000);
    setTimeout(() => pendientes.forEach(mostrar), 7000); // barrido final: nada se queda oculto
    geo();
  }

  /* =====================================================
     6. Hero: motas doradas en canvas + parallax del puntero
     ===================================================== */
  (function motas() {
    const cv = $("#motes");
    const hero = $("#inicio");
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext("2d");
    let w = 0, h = 0, dpr = 1, corriendo = false, visible = true;
    const mouse = { x: -999, y: -999 };
    let parts = [];
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = window.innerWidth < 700 ? 28 : 64;
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: 0.6 + Math.random() * 1.6,
        vy: 0.12 + Math.random() * 0.35,
        ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 1.1,
        amp: 6 + Math.random() * 18, ox: 0, oy: 0, bx: 0
      }));
      parts.forEach((p) => (p.bx = p.x));
    }
    function dibujar(t) {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y -= p.vy; p.oy *= 0.92; p.ox *= 0.92;
        if (p.y < -10) { p.y = h + 10; p.bx = Math.random() * w; }
        let x = p.bx + Math.sin(t / 1000 * p.sp + p.ph) * p.amp + p.ox;
        let y = p.y + p.oy;
        const dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 120 && d > 0.1) { const f = (120 - d) / 120; p.ox += (dx / d) * f * 3; p.oy += (dy / d) * f * 3; }
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t / 700 * p.sp + p.ph));
        ctx.beginPath();
        ctx.fillStyle = "rgba(232,207,139," + a.toFixed(3) + ")";
        ctx.shadowColor = "rgba(201,162,79,.8)"; ctx.shadowBlur = p.r * 4;
        ctx.arc(x, y, p.r, 0, 6.283);
        ctx.fill();
      }
    }
    function loop(t) {
      if (!corriendo) return;
      dibujar(t);
      requestAnimationFrame(loop);
    }
    function iniciar() { if (!corriendo && visible && !reduce) { corriendo = true; requestAnimationFrame(loop); } }
    size();
    if (reduce) { dibujar(0); return; }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => {
        visible = es[0].isIntersecting;
        if (visible) iniciar(); else corriendo = false;
      }).observe(hero);
    }
    iniciar();
    window.addEventListener("resize", size, { passive: true });

    // parallax del puntero sobre la pila 3D
    const tilt = $(".tilt");
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      if (tilt && e.pointerType !== "touch") {
        tilt.style.setProperty("--mx", ((mouse.x / r.width - 0.5) * 2).toFixed(3));
        tilt.style.setProperty("--my", ((mouse.y / r.height - 0.5) * 2).toFixed(3));
      }
    }, { passive: true });
    hero.addEventListener("pointerleave", () => {
      mouse.x = mouse.y = -999;
      if (tilt) { tilt.style.setProperty("--mx", 0); tilt.style.setProperty("--my", 0); }
    });
  })();

  /* =====================================================
     7. Diales de 15 marcas (hero y calculadora)
     ===================================================== */
  const NS = "http://www.w3.org/2000/svg";
  $$("[data-dial]").forEach((svg) => {
    const n = parseInt(svg.dataset.dial, 10) || 15;
    const bucle = svg.hasAttribute("data-bucle");
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const c = Math.cos(a), s = Math.sin(a);
      const l = document.createElementNS(NS, "line");
      l.setAttribute("x1", (100 + c * 78).toFixed(2)); l.setAttribute("y1", (100 + s * 78).toFixed(2));
      l.setAttribute("x2", (100 + c * 92).toFixed(2)); l.setAttribute("y2", (100 + s * 92).toFixed(2));
      l.style.setProperty("--i", i);
      if (!bucle) l.setAttribute("class", "on");
      svg.appendChild(l);
    }
  });

  /* =====================================================
     8. Calculadora de plazo
     ===================================================== */
  (function calculadora() {
    const rango = $("#rango");
    if (!rango) return;
    const out = $("#rangoV"), num = $("#dialNum"), res = $("#calcRes"), btn = $("#calcBtn"), svg = $("#dialPlazo");
    let mostrado = 15, anim = 0;
    function numero(a) {
      cancelAnimationFrame(anim);
      const desde = mostrado, t0 = performance.now();
      (function paso(t) {
        const k = clamp((t - t0) / 500, 0, 1);
        mostrado = Math.round(desde + (a - desde) * (1 - Math.pow(1 - k, 3)));
        num.textContent = mostrado;
        if (k < 1) anim = requestAnimationFrame(paso);
      })(t0);
    }
    function actualizar() {
      const x = parseInt(rango.value, 10);
      const lit = Math.max(0, 15 - x);
      $$("line", svg).forEach((l, i) => l.classList.toggle("on", i < lit));
      numero(lit);
      rango.style.setProperty("--r", (x / 30 * 100) + "%");
      const cuando = x === 0 ? "hoy" : x === 1 ? "hace 1 día" : "hace " + x + " días";
      out.textContent = x === 0 ? "Hoy" : x === 1 ? "Hace 1 día" : "Hace " + x + " días";
      res.textContent = x <= 15
        ? "Estás en tiempo. Escríbenos hoy y revisamos tu caso."
        : "Ya pasaron los 15 días iniciales. Aun así revisamos la viabilidad de tu caso; escríbenos.";
      btn.dataset.msg = "Hola, firmé mis escrituras " + cuando + " y quiero que revisen la viabilidad de mi caso.";
      armarWA(btn);
    }
    rango.addEventListener("input", actualizar);
    actualizar();
  })();

  /* =====================================================
     9. Equipo: acordeón que se abre solo
     ===================================================== */
  (function equipo() {
    const ac = $("#acordeon");
    if (!ac) return;
    const items = $$(".ret", ac);
    let actual = 0, pausa = false, visible = true;
    function activar(i) {
      actual = i;
      items.forEach((it, k) => {
        it.classList.toggle("act", k === i);
        it.setAttribute("aria-expanded", String(k === i));
      });
    }
    items.forEach((it, i) => {
      it.addEventListener("click", () => activar(i));
      it.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activar(i); } });
      it.addEventListener("focus", () => (pausa = true));
      it.addEventListener("blur", () => (pausa = false));
    });
    ac.addEventListener("pointerenter", () => (pausa = true));
    ac.addEventListener("pointerleave", () => (pausa = false));
    ac.addEventListener("touchstart", () => { pausa = true; setTimeout(() => (pausa = false), 15000); }, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(ac);
    if (!reduce) setInterval(() => {
      if (pausa || !visible || document.hidden || !desktop()) return;
      activar((actual + 1) % items.length);
    }, 4500);
  })();

  /* =====================================================
     10. Bento: foco dorado e inclinación 3D
     ===================================================== */
  if (window.matchMedia("(hover:hover)").matches && !reduce) {
    $$(".bt").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty("--x", x + "px");
        c.style.setProperty("--y", y + "px");
        c.style.setProperty("--ry", ((x / r.width - 0.5) * 8).toFixed(2) + "deg");
        c.style.setProperty("--rx", ((y / r.height - 0.5) * -8).toFixed(2) + "deg");
      });
      c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
    });
  }

  /* =====================================================
     11. Preguntas frecuentes
     ===================================================== */
  $$(".q button").forEach((b) => {
    b.addEventListener("click", () => {
      const q = b.closest(".q");
      const abrir = !q.classList.contains("abierto");
      $$(".q.abierto").forEach((o) => {
        o.classList.remove("abierto");
        $("button", o).setAttribute("aria-expanded", "false");
      });
      if (abrir) { q.classList.add("abierto"); b.setAttribute("aria-expanded", "true"); }
    });
  });

  /* =====================================================
     12. Formulario → WhatsApp
     ===================================================== */
  (function formulario() {
    const f = $("#form");
    if (!f) return;
    const nombre = $("#f-nombre"), estado = $("#formEstado");
    const campo = nombre.closest(".campo"), err = $("#e-nombre");
    function validar() {
      const ok = nombre.value.trim().length >= 2;
      campo.classList.toggle("err", !ok);
      err.textContent = ok ? "" : "Escribe tu nombre para poder atenderte.";
      return ok;
    }
    nombre.addEventListener("blur", validar);
    nombre.addEventListener("input", () => { if (campo.classList.contains("err")) validar(); });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!WHATSAPP) { estado.textContent = "Por ahora escríbenos al correo juridicopuente@yahoo.com.mx."; return; }
      if (!validar()) { nombre.focus(); return; }
      const v = (id) => $(id).value.trim();
      let msg = "Hola, soy " + v("#f-nombre") + ". Firmé escrituras en " + v("#f-donde") + " (" + v("#f-tipo") +
        ") hace " + v("#f-plazo") + ". Quiero que revisen si puedo recuperar mis gastos de escrituración.";
      if (v("#f-msg")) msg += " " + v("#f-msg");
      if (v("#f-tel")) msg += " Mi teléfono: " + v("#f-tel") + ".";
      const a = document.createElement("a");
      a.href = waURL(WHATSAPP, msg); a.target = "_blank"; a.rel = "noopener";
      document.body.appendChild(a); a.click(); a.remove();
      estado.textContent = "Abriendo WhatsApp…";
      setTimeout(() => (estado.textContent = ""), 5000);
    });
  })();

  /* =====================================================
     13. Botón flotante: burbuja
     ===================================================== */
  const fab = $("#wafab");
  if (fab && WHATSAPP) {
    setTimeout(() => {
      fab.classList.add("habla");
      setTimeout(() => fab.classList.remove("habla"), 7000);
    }, 6000);
  }
})();
