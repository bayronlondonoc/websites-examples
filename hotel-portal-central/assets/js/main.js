(function () {
  /* ===================================================================
     Hotel Portal Central — interacciones
     Script clásico (sin módulos) dentro de una IIFE. Cada bloque corre
     dentro de safe(): si uno falla, el resto de la página sigue viva.
     GSAP + ScrollTrigger son opcionales: sin ellos todo funciona, solo
     sin los efectos ligados al scroll.
     =================================================================== */
  "use strict";

  var d = document, w = window, html = d.documentElement;
  var CFG = w.PORTAL_RESERVAS || { url: "#" };
  var hasGSAP = !!(w.gsap && w.ScrollTrigger);
  var finePointer = w.matchMedia("(hover: hover) and (pointer: fine)");

  function safe(name, fn) {
    try { fn(); } catch (err) { if (w.console) console.warn("[Portal Central] " + name + ":", err); }
  }
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function svg(name) { return '<svg class="ic" aria-hidden="true" focusable="false"><use href="#i-' + name + '"></use></svg>'; }

  /* ---------- fechas ---------- */
  var fmtShort = new Intl.DateTimeFormat("es-CO", { weekday: "short", day: "numeric", month: "short" });
  var fmtMonth = new Intl.DateTimeFormat("es-CO", { month: "long", year: "numeric" });
  var fmtLong = new Intl.DateTimeFormat("es-CO", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  var DOW = ["lu", "ma", "mi", "ju", "vi", "sá", "do"];
  function today() { var t = new Date(); t.setHours(0, 0, 0, 0); return t; }
  function iso(dt) { return dt.getFullYear() + "-" + pad2(dt.getMonth() + 1) + "-" + pad2(dt.getDate()); }
  function parseISO(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function addDays(dt, n) { var x = new Date(dt.getTime()); x.setDate(x.getDate() + n); return x; }
  function addMonths(dt, n) { return new Date(dt.getFullYear(), dt.getMonth() + n, 1); }
  function startOfMonth(dt) { return new Date(dt.getFullYear(), dt.getMonth(), 1); }
  function sameDay(a, b) { return !!(a && b && a.getTime() === b.getTime()); }
  function nightsBetween(a, b) { return Math.round((b - a) / 864e5); }
  function fmtDay(dt) {
    var s = fmtShort.format(dt).replace(/,/g, "").replace(/\./g, "");
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /* =================================================================
     Header: transparente sobre el video, sólido al bajar, se esconde
     al bajar rápido y vuelve al subir. También muestra la barra móvil.
     ================================================================= */
  function initHeader() {
    var hd = $("[data-header]");
    if (!hd) return;
    var over = d.body.hasAttribute("data-hd");
    var hero = $("[data-hero]");
    var mbar = $("[data-mbar]");
    var lastY = w.scrollY, ticking = false;

    function update() {
      ticking = false;
      var y = w.scrollY;
      var heroH = hero ? hero.offsetHeight : 0;
      hd.classList.toggle("is-solid", !over || y > Math.max(40, heroH - hd.offsetHeight));
      if (!html.classList.contains("menu-open")) {
        if (y > lastY + 6 && y > 480) hd.classList.add("is-hidden");
        else if (y < lastY - 6 || y < 480) hd.classList.remove("is-hidden");
      }
      if (mbar) mbar.classList.toggle("is-on", y > (hero ? heroH * 0.55 : 160));
      lastY = y;
    }
    w.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; w.requestAnimationFrame(update); }
    }, { passive: true });
    hd.addEventListener("focusin", function () { hd.classList.remove("is-hidden"); });
    update();
  }

  /* =================================================================
     Menú móvil
     ================================================================= */
  function initMenu() {
    var btn = $("[data-menu-toggle]"), menu = $("[data-menu]");
    if (!btn || !menu) return;

    function open() {
      menu.hidden = false;
      menu.classList.add("is-open");
      html.classList.add("menu-open");
      btn.setAttribute("aria-expanded", "true");
      btn.setAttribute("aria-label", "Cerrar menú");
    }
    function close(focusBtn) {
      menu.classList.remove("is-open");
      menu.hidden = true;
      html.classList.remove("menu-open");
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", "Abrir menú");
      if (focusBtn) btn.focus();
    }
    btn.addEventListener("click", function () { if (menu.hidden) open(); else close(false); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) close(false); });
    d.addEventListener("keydown", function (e) {
      if (menu.hidden) return;
      if (e.key === "Escape") { close(true); return; }
      if (e.key === "Tab") {
        var f = $$("a, button", menu);
        var last = f[f.length - 1];
        if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); btn.focus(); }
        else if (e.shiftKey && d.activeElement === btn) { e.preventDefault(); last.focus(); }
      }
    });
    w.matchMedia("(min-width: 1100px)").addEventListener("change", function (e) {
      if (e.matches && !menu.hidden) close(false);
    });
  }

  /* =================================================================
     Botones "Reservar": hoy van a "#" (vacío, a pedido del hotel).
     El motor de reservas se conecta en assets/js/config.js.
     ================================================================= */
  var BOOKING = { state: { "in": null, out: null, a: 2, n: 0, h: 1 }, widgets: [] };

  function bookingUrl(base, link) {
    var p = CFG.params || {}, st = BOOKING.state, q = [];
    function add(key, val) {
      if (p[key] && val !== "" && val !== null && val !== undefined) q.push(encodeURIComponent(p[key]) + "=" + encodeURIComponent(val));
    }
    add("llegada", st["in"] ? iso(st["in"]) : "");
    add("salida", st.out ? iso(st.out) : "");
    add("adultos", st.a);
    add("ninos", st.n);
    add("habitaciones", st.h);
    add("habitacion", link.getAttribute("data-room") || "");
    if (!q.length) return base;
    return base + (base.indexOf("?") > -1 ? "&" : "?") + q.join("&");
  }

  function initReservar() {
    var url = String(CFG.url || "#").trim();
    var empty = !url || url === "#";
    if (!empty) {
      $$("[data-reservar]").forEach(function (a) {
        a.setAttribute("href", url);
        if (CFG.abrirEnNuevaPestana) { a.target = "_blank"; a.rel = "noopener"; }
      });
    }
    d.addEventListener("click", function (e) {
      var a = e.target.closest("[data-reservar]");
      if (!a) return;
      if (empty) {
        // Enlace vacío: no saltamos al inicio de la página, solo un leve "toque" visual.
        e.preventDefault();
        a.classList.remove("is-nudge");
        void a.offsetWidth;
        a.classList.add("is-nudge");
        return;
      }
      var full = bookingUrl(url, a);
      if (full !== url) {
        e.preventDefault();
        if (CFG.abrirEnNuevaPestana) w.open(full, "_blank", "noopener");
        else w.location.href = full;
      }
    });
  }

  /* =================================================================
     Barra "Verificar disponibilidad": calendario de rango + huéspedes.
     Guarda la selección en la sesión para que siga en otras páginas.
     ================================================================= */
  var backdrop = null;
  function isSheet() { return w.matchMedia("(max-width: 759px)").matches; }
  function monthsShown() { return w.matchMedia("(min-width: 760px)").matches ? 2 : 1; }

  function loadState() {
    try {
      var s = JSON.parse(w.sessionStorage.getItem("pc-reserva") || "null");
      if (!s) return;
      var st = BOOKING.state;
      st["in"] = parseISO(s["in"]);
      st.out = parseISO(s.out);
      st.a = s.a || 2; st.n = s.n || 0; st.h = s.h || 1;
      if (st["in"] && st["in"] < today()) { st["in"] = null; st.out = null; }
    } catch (err) { /* sin sessionStorage: no pasa nada */ }
  }
  function saveState() {
    try {
      var st = BOOKING.state;
      w.sessionStorage.setItem("pc-reserva", JSON.stringify({
        "in": st["in"] ? iso(st["in"]) : null, out: st.out ? iso(st.out) : null, a: st.a, n: st.n, h: st.h
      }));
    } catch (err) { /* nada */ }
  }
  function guestsText(st) {
    var t = st.a + (st.a === 1 ? " adulto" : " adultos");
    if (st.n) t += " · " + st.n + (st.n === 1 ? " niño" : " niños");
    t += " · " + st.h + (st.h === 1 ? " habitación" : " habitaciones");
    return t;
  }
  function setVal(el, text, empty) {
    if (!el) return;
    el.textContent = text;
    el.classList.toggle("is-empty", !!empty);
  }
  function renderAll() {
    var st = BOOKING.state;
    BOOKING.widgets.forEach(function (wdg) {
      setVal(wdg.val["in"], st["in"] ? fmtDay(st["in"]) : "Agregar fecha", !st["in"]);
      setVal(wdg.val.out, st.out ? fmtDay(st.out) : "Agregar fecha", !st.out);
      setVal(wdg.val.guests, guestsText(st), false);
      $$("[data-gst]", wdg.pops.guests).forEach(function (r) { if (r._render) r._render(); });
    });
  }

  function calHint(wdg) {
    var st = BOOKING.state;
    if (st["in"] && st.out) return "<strong>" + fmtDay(st["in"]) + "</strong> → <strong>" + fmtDay(st.out) + "</strong>";
    if (wdg.focus === "out" && st["in"]) return "Ahora elige la <strong>fecha de salida</strong>";
    return "Elige la <strong>fecha de llegada</strong>";
  }
  function nightsText() {
    var st = BOOKING.state;
    if (!(st["in"] && st.out)) return "";
    var n = nightsBetween(st["in"], st.out);
    return n + (n === 1 ? " noche" : " noches");
  }

  function renderCal(wdg) {
    var pop = wdg.pops.dates, st = BOOKING.state, t0 = today(), n = monthsShown();
    var minView = startOfMonth(t0), maxView = addMonths(minView, 12);
    if (!wdg.view || wdg.view < minView) wdg.view = minView;
    if (addMonths(wdg.view, n - 1) > maxView) wdg.view = addMonths(maxView, -(n - 1));
    var lastDay = addDays(addMonths(maxView, 1), -1);
    var h = '<div class="cal"><div class="cal__head"><p class="cal__hint" aria-live="polite">' + calHint(wdg) + '</p><div class="cal__nav">' +
      '<button type="button" data-cal-nav="-1" aria-label="Mes anterior"' + (wdg.view <= minView ? " disabled" : "") + ">" + svg("chev-l") + "</button>" +
      '<button type="button" data-cal-nav="1" aria-label="Mes siguiente"' + (addMonths(wdg.view, n - 1) >= maxView ? " disabled" : "") + ">" + svg("chev-r") + "</button>" +
      '</div></div><div class="cal__months" style="--months:' + n + '">';
    for (var m = 0; m < n; m++) {
      var first = addMonths(wdg.view, m);
      var title = fmtMonth.format(first).replace(" de ", " ");
      h += '<div class="cal__month"><p class="cal__title">' + title + '</p><div class="cal__grid">';
      DOW.forEach(function (dw) { h += '<span class="cal__dow" aria-hidden="true">' + dw + "</span>"; });
      var offset = (first.getDay() + 6) % 7;
      for (var k = 0; k < offset; k++) h += "<span></span>";
      var days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
      for (var dd = 1; dd <= days; dd++) {
        var dt = new Date(first.getFullYear(), first.getMonth(), dd);
        var cls = "";
        if (sameDay(dt, t0)) cls += " is-today";
        if (sameDay(dt, st["in"])) cls += " is-start" + (st.out ? " is-band" : "");
        if (sameDay(dt, st.out)) cls += " is-end";
        if (st["in"] && st.out && dt > st["in"] && dt < st.out) cls += " is-range";
        var off = dt < t0 || dt > lastDay;
        var sel = sameDay(dt, st["in"]) || sameDay(dt, st.out);
        h += '<button type="button" class="cal__day' + cls + '" data-day="' + iso(dt) + '"' + (off ? " disabled" : "") +
          ' aria-label="' + fmtLong.format(dt) + (sameDay(dt, st["in"]) ? ", llegada" : "") + (sameDay(dt, st.out) ? ", salida" : "") + '"' +
          (sel ? ' aria-pressed="true"' : "") + ">" + dd + "</button>";
      }
      h += "</div></div>";
    }
    h += '</div><div class="cal__foot"><p class="cal__nights">' + nightsText() + '</p><div class="cal__actions">' +
      '<button type="button" class="cal__clear" data-cal-clear>Borrar fechas</button>' +
      '<button type="button" class="btn btn--ink btn--sm" data-cal-done>Listo</button></div></div></div>';
    pop.innerHTML = h;
  }

  function hoverPreview(wdg, dt) {
    var st = BOOKING.state;
    $$(".cal__day", wdg.pops.dates).forEach(function (b) {
      var bd = parseISO(b.getAttribute("data-day"));
      b.classList.toggle("is-hover", !!(dt && st["in"] && !st.out && bd > st["in"] && bd < dt));
    });
    var start = $(".cal__day.is-start", wdg.pops.dates);
    if (start && !st.out) start.classList.toggle("is-band", !!(dt && st["in"] && dt > st["in"]));
  }

  function pick(wdg, dt) {
    var st = BOOKING.state;
    if (wdg.focus === "in" || !st["in"] || dt <= st["in"]) {
      st["in"] = dt;
      if (st.out && st.out <= dt) st.out = null;
      wdg.focus = "out";
      saveState(); renderAll(); renderCal(wdg);
      var b = $('[data-day="' + iso(dt) + '"]', wdg.pops.dates);
      if (b) b.focus({ preventScroll: true });
    } else {
      st.out = dt;
      wdg.focus = "in";
      saveState(); renderAll(); renderCal(wdg);
      w.setTimeout(function () { closePop(wdg, true); }, 280);
    }
  }

  function showBackdrop() {
    if (!backdrop) { backdrop = d.createElement("div"); backdrop.className = "bk-backdrop"; }
    d.body.appendChild(backdrop);
    html.classList.add("bk-open");
  }
  function hideBackdrop() {
    if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
    html.classList.remove("bk-open");
  }

  function position(wdg) {
    var pop = wdg.pops[wdg.open];
    if (!pop || pop.parentNode !== wdg.form) return;
    pop.classList.remove("is-up");
    pop.style.left = "";
    var fr = wdg.form.getBoundingClientRect(), tr = wdg.trigger.getBoundingClientRect();
    var pw = pop.offsetWidth, ph = pop.offsetHeight;
    var left = wdg.open === "guests" ? tr.right - fr.left - pw : tr.left - fr.left;
    left = Math.max(0, Math.min(left, fr.width - pw));
    pop.style.left = left + "px";
    var hd = $("[data-header]");
    var hdH = hd && !hd.classList.contains("is-hidden") ? hd.offsetHeight : 0;
    var below = w.innerHeight - fr.bottom - 12, above = fr.top - hdH - 12;
    if (below >= ph) return;
    if (above >= ph) { pop.classList.add("is-up"); return; }
    // No cabe ni arriba ni abajo: se baja la página lo justo para abrirlo hacia abajo.
    w.scrollBy({ top: Math.min(fr.top - hdH - 12, fr.bottom + ph + 12 - w.innerHeight), behavior: "smooth" });
  }

  function openPop(wdg, which, trigger) {
    BOOKING.widgets.forEach(function (o) { if (o.open && (o !== wdg || o.open !== which)) closePop(o); });
    var pop = wdg.pops[which];
    if (!pop) return;
    wdg.open = which;
    wdg.trigger = trigger;
    wdg.triggers.forEach(function (t) {
      t.setAttribute("aria-expanded", String(t.getAttribute("data-bk-open") === which));
    });
    if (which === "dates") {
      if (!wdg.view) wdg.view = startOfMonth(BOOKING.state["in"] || today());
      renderCal(wdg);
    }
    if (isSheet()) {
      d.body.appendChild(pop); // la hoja inferior vive en <body> para quedar encima de todo
      showBackdrop();
    }
    pop.hidden = false;
    position(wdg);
    var f = which === "dates"
      ? ($(".cal__day.is-start", pop) || $(".cal__day:not(:disabled)", pop))
      : $("button:not(:disabled)", pop);
    if (f) f.focus({ preventScroll: true });
  }

  function closePop(wdg, returnFocus) {
    if (!wdg.open) return;
    var pop = wdg.pops[wdg.open];
    pop.hidden = true;
    pop.classList.remove("is-up");
    if (pop.parentNode !== wdg.form) wdg.form.appendChild(pop);
    wdg.triggers.forEach(function (t) { t.setAttribute("aria-expanded", "false"); });
    hideBackdrop();
    if (returnFocus && wdg.trigger) wdg.trigger.focus({ preventScroll: true });
    wdg.open = null;
  }

  function initBooking() {
    var forms = $$("[data-booking]");
    if (!forms.length) return;
    loadState();

    forms.forEach(function (form) {
      var wdg = {
        form: form,
        open: null,
        trigger: null,
        view: null,
        focus: "in",
        triggers: $$("[data-bk-open]", form),
        pops: { dates: $('[data-bk-pop="dates"]', form), guests: $('[data-bk-pop="guests"]', form) },
        val: { "in": $('[data-bk-val="in"]', form), out: $('[data-bk-val="out"]', form), guests: $('[data-bk-val="guests"]', form) }
      };
      form.addEventListener("submit", function (e) { e.preventDefault(); });

      wdg.triggers.forEach(function (t) {
        t.addEventListener("click", function () {
          var which = t.getAttribute("data-bk-open");
          if (which === "dates") {
            wdg.focus = t.getAttribute("data-bk-focus") || "in";
            if (wdg.open === "dates") { renderCal(wdg); wdg.trigger = t; return; }
          } else if (wdg.open === which) { closePop(wdg, true); return; }
          openPop(wdg, which, t);
        });
      });

      // calendario (delegación de eventos)
      var pop = wdg.pops.dates;
      pop.addEventListener("click", function (e) {
        var nav = e.target.closest("[data-cal-nav]");
        if (nav) {
          var dir = nav.getAttribute("data-cal-nav");
          wdg.view = addMonths(wdg.view, +dir);
          renderCal(wdg);
          var again = $('[data-cal-nav="' + dir + '"]', pop);
          if (again && !again.disabled) again.focus({ preventScroll: true });
          return;
        }
        if (e.target.closest("[data-cal-clear]")) {
          BOOKING.state["in"] = null; BOOKING.state.out = null; wdg.focus = "in";
          saveState(); renderAll(); renderCal(wdg);
          return;
        }
        if (e.target.closest("[data-cal-done]")) { closePop(wdg, true); return; }
        var day = e.target.closest(".cal__day");
        if (day && !day.disabled) pick(wdg, parseISO(day.getAttribute("data-day")));
      });
      pop.addEventListener("mouseover", function (e) {
        var day = e.target.closest(".cal__day");
        if (day && !day.disabled) hoverPreview(wdg, parseISO(day.getAttribute("data-day")));
      });
      pop.addEventListener("mouseleave", function () { hoverPreview(wdg, null); });
      pop.addEventListener("keydown", function (e) {
        var day = e.target.closest ? e.target.closest(".cal__day") : null;
        var delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
        if (!day || !delta) return;
        e.preventDefault();
        var dt = addDays(parseISO(day.getAttribute("data-day")), delta);
        if (dt < today()) return;
        var b = $('[data-day="' + iso(dt) + '"]', pop);
        if (!b) {
          wdg.view = delta > 0 ? addMonths(startOfMonth(dt), -(monthsShown() - 1)) : startOfMonth(dt);
          renderCal(wdg);
          b = $('[data-day="' + iso(dt) + '"]', pop);
        }
        if (b && !b.disabled) b.focus({ preventScroll: true });
      });

      // huéspedes
      $$("[data-gst]", wdg.pops.guests).forEach(function (row) {
        var k = row.getAttribute("data-gst");
        var min = +row.getAttribute("data-min"), max = +row.getAttribute("data-max");
        var out = $("output", row), dec = $("[data-gst-dec]", row), inc = $("[data-gst-inc]", row);
        function set(v) { BOOKING.state[k] = Math.max(min, Math.min(max, v)); saveState(); renderAll(); }
        dec.addEventListener("click", function () { set(BOOKING.state[k] - 1); });
        inc.addEventListener("click", function () { set(BOOKING.state[k] + 1); });
        row._render = function () {
          out.textContent = BOOKING.state[k];
          dec.disabled = BOOKING.state[k] <= min;
          inc.disabled = BOOKING.state[k] >= max;
        };
      });
      $$("[data-bk-close]", wdg.pops.guests).forEach(function (b) {
        b.addEventListener("click", function () { closePop(wdg, true); });
      });

      BOOKING.widgets.push(wdg);
    });

    // cerrar al hacer clic fuera (composedPath sirve aunque el día se haya redibujado)
    d.addEventListener("click", function (e) {
      var path = e.composedPath ? e.composedPath() : [];
      BOOKING.widgets.forEach(function (wdg) {
        if (!wdg.open) return;
        var pop = wdg.pops[wdg.open];
        if (path.indexOf(wdg.form) === -1 && path.indexOf(pop) === -1) closePop(wdg);
      });
    });
    d.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      BOOKING.widgets.forEach(function (wdg) { if (wdg.open) closePop(wdg, true); });
    });
    var lastW = w.innerWidth;
    w.addEventListener("resize", function () {
      if (w.innerWidth === lastW) return; // en móvil la barra del navegador cambia el alto al hacer scroll
      lastW = w.innerWidth;
      BOOKING.widgets.forEach(function (wdg) { if (wdg.open) closePop(wdg); });
    });
    renderAll();
  }

  /* =================================================================
     Video de portada: se ve en cuanto empieza a reproducirse, se pausa
     fuera de pantalla y tiene botón de pausa visible.
     ================================================================= */
  function initHero() {
    var hero = $("[data-hero]");
    if (!hero) return;
    var v = $("[data-hero-video]", hero), btn = $("[data-video-toggle]", hero);
    if (!v) return;
    var conn = navigator.connection;
    if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ""))) {
      v.parentNode.removeChild(v);
      if (btn) btn.parentNode.removeChild(btn);
      return;
    }
    var userPaused = false;
    function setBtn(paused) {
      if (!btn) return;
      btn.setAttribute("aria-pressed", String(paused));
      btn.setAttribute("aria-label", paused ? "Reproducir el video" : "Pausar el video");
    }
    function tryPlay() {
      var p = v.play();
      if (p && p.catch) p.catch(function () { setBtn(true); });
    }
    v.muted = true;
    v.addEventListener("playing", function () { v.classList.add("is-playing"); setBtn(false); });
    if (!v.paused && v.readyState > 2) v.classList.add("is-playing");
    tryPlay();
    if (btn) btn.addEventListener("click", function () {
      if (v.paused) { userPaused = false; tryPlay(); setBtn(false); }
      else { userPaused = true; v.pause(); setBtn(true); }
    });
    if ("IntersectionObserver" in w) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { if (!userPaused) tryPlay(); }
          else if (!v.paused) v.pause();
        });
      }, { threshold: 0 }).observe(hero);
    }
    d.addEventListener("visibilitychange", function () {
      if (d.hidden) v.pause();
      else if (!userPaused && hero.getBoundingClientRect().bottom > 0) tryPlay();
    });
  }

  // Al bajar, el video se "cierra" como un portal con esquinas redondeadas.
  function initHeroScroll() {
    if (!hasGSAP) return;
    var hero = $("[data-hero]");
    if (!hero) return;
    var frame = $("[data-hero-frame]", hero), content = $(".hero__content", hero);
    var st = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
    gsap.fromTo(frame, { clipPath: "inset(0% 0% 0% 0% round 0px)" },
      { clipPath: "inset(8% 5% 0% 5% round 34px)", ease: "none", scrollTrigger: st });
    if (content) gsap.to(content, { yPercent: -16, opacity: 0.2, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
  }

  /* =================================================================
     Apariciones al hacer scroll (umbral bajo + red de seguridad de 6 s)
     ================================================================= */
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (!isFinite(target)) return;
    var nf = new Intl.NumberFormat("es-CO"), dur = 1600, t0 = null;
    el.textContent = "0";
    function step(now) {
      if (t0 === null) t0 = now;
      var p = Math.min(1, (now - t0) / dur);
      el.textContent = nf.format(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) w.requestAnimationFrame(step);
    }
    w.requestAnimationFrame(step);
  }
  function reveal(el) {
    if (el.classList.contains("is-in")) return;
    el.classList.add("is-in");
    if (el.hasAttribute("data-count")) countUp(el);
  }
  function initReveal() {
    var els = $$('.reveal, .reveal-clip, [data-split]:not([data-split="load"]), [data-count]');
    if (!els.length) return;
    if (!("IntersectionObserver" in w)) { els.forEach(reveal); return; }
    // Chrome no "ve" un elemento recortado del todo con clip-path:
    // para .reveal-clip se observa a su contenedor.
    var groups = new Map();
    els.forEach(function (el) {
      var t = el.classList.contains("reveal-clip") ? el.parentElement : el;
      if (!groups.has(t)) groups.set(t, []);
      groups.get(t).push(el);
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        (groups.get(en.target) || []).forEach(reveal);
        io.unobserve(en.target);
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -6% 0px" });
    groups.forEach(function (list, t) { io.observe(t); });
    w.setTimeout(function () {
      groups.forEach(function (list, t) {
        if (t.getBoundingClientRect().top < w.innerHeight) { list.forEach(reveal); io.unobserve(t); }
      });
    }, 6000);
  }

  /* =================================================================
     Habitaciones en la portada: scroll horizontal fijado (escritorio)
     y carrusel nativo con scroll-snap (móvil o sin GSAP).
     ================================================================= */
  function initRooms() {
    var sec = $("[data-rooms]");
    if (!sec) return;
    var track = $("[data-rooms-track]", sec), vp = $(".rooms__viewport", sec);
    var bar = $("[data-rooms-progress]", sec), idx = $("[data-rooms-idx]", sec), head = $(".rooms__head", sec);
    var cards = $$(".rcard:not(.rcard--end)", track), total = cards.length;

    function setProgress(p) {
      p = Math.max(0, Math.min(1, p));
      if (bar) bar.style.setProperty("--p", Math.max(0.06, p).toFixed(4));
      if (idx) idx.textContent = pad2(Math.min(total, Math.floor(p * total) + 1));
    }
    vp.addEventListener("scroll", function () {
      if (sec.classList.contains("is-pinned")) return;
      var max = vp.scrollWidth - vp.clientWidth;
      setProgress(max > 0 ? vp.scrollLeft / max : 0);
    }, { passive: true });

    if (!hasGSAP) return;
    var mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (min-height: 560px)", function () {
      sec.classList.add("is-pinned");
      $$("img", track).forEach(function (im) { im.loading = "eager"; });
      function dist() { return Math.max(0, track.scrollWidth - vp.clientWidth); }
      var tween = gsap.to(track, {
        x: function () { return -dist(); },
        ease: "none",
        scrollTrigger: {
          trigger: sec, start: "top top", end: function () { return "+=" + dist(); },
          pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: function (self) { setProgress(self.progress); }
        }
      });
      if (head) gsap.to(head, {
        opacity: 0.3, x: -48, ease: "none",
        scrollTrigger: { trigger: sec, start: "top top", end: function () { return "+=" + dist() * 0.28; }, scrub: true, invalidateOnRefresh: true }
      });
      cards.forEach(function (card) {
        var im = $(".rcard__media img", card);
        if (im) gsap.fromTo(im, { xPercent: -5 }, {
          xPercent: 5, ease: "none",
          scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true }
        });
      });
      return function () {
        sec.classList.remove("is-pinned");
        gsap.set([track, head], { clearProps: "all" });
      };
    });
  }

  /* =================================================================
     Instalaciones en la portada: la foto de la derecha sigue a la fila
     activa (al pasar el mouse o al cruzar el centro de la pantalla).
     ================================================================= */
  function initServices() {
    var list = $(".svc__list");
    if (!list) return;
    var rows = $$(".svc__row", list), imgs = $$("[data-svc-img]"), cap = $("[data-svc-cap]");
    var cur = 0;
    if (rows[0]) rows[0].classList.add("is-active");
    function setActive(i) {
      if (i === cur || i < 0) return;
      imgs.forEach(function (im, k) {
        im.classList.toggle("was-active", k === cur);
        im.classList.toggle("is-active", k === i);
      });
      rows.forEach(function (r, k) { r.classList.toggle("is-active", k === i); });
      if (cap) cap.textContent = $(".svc__name", rows[i]).textContent;
      cur = i;
    }
    rows.forEach(function (r, i) {
      r.addEventListener("mouseenter", function () { setActive(i); });
      r.addEventListener("focusin", function () { setActive(i); });
    });
    if ("IntersectionObserver" in w) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) setActive(rows.indexOf(en.target)); });
      }, { rootMargin: "-48% 0px -48% 0px", threshold: 0 });
      rows.forEach(function (r) { io.observe(r); });
    }
  }

  /* =================================================================
     Parallax y franjas de foto (GSAP)
     ================================================================= */
  function initParallax() {
    if (!hasGSAP) return;
    $$("[data-parallax]").forEach(function (el) {
      var amt = parseFloat(el.getAttribute("data-parallax")) || 0;
      gsap.fromTo(el, { yPercent: -amt }, {
        yPercent: amt, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
    $$("[data-band]").forEach(function (el) {
      var sec = el.parentNode, im = $("img", el);
      gsap.fromTo(el, { clipPath: "inset(9% 6% 9% 6% round 30px)" }, {
        clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
        scrollTrigger: { trigger: sec, start: "top bottom", end: "top 20%", scrub: true }
      });
      if (im) gsap.fromTo(im, { scale: 1.22 }, {
        scale: 1, ease: "none",
        scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
  }

  /* =================================================================
     Visor de fotos (<dialog>): flechas, teclado y deslizar en móvil
     ================================================================= */
  function initLightbox() {
    var dlg = $("[data-lb-dialog]");
    if (!dlg || typeof dlg.showModal !== "function") return;
    var fig = $("[data-lb-fig]", dlg), count = $("[data-lb-count]", dlg);
    var items = [], i = 0, lastFocus = null, x0 = null, swiped = false;

    function render() {
      var it = items[i], src = $("img", it);
      fig.innerHTML = "";
      var im = new Image();
      im.decoding = "async";
      im.width = +it.getAttribute("data-w") || 0;
      im.height = +it.getAttribute("data-h") || 0;
      im.alt = src ? src.alt : "";
      im.src = it.getAttribute("data-full");
      fig.appendChild(im);
      if (im.alt) {
        var cap = d.createElement("figcaption");
        cap.textContent = im.alt;
        fig.appendChild(cap);
      }
      count.textContent = pad2(i + 1) + " / " + pad2(items.length);
      [i + 1, i - 1].forEach(function (k) {
        var nx = items[(k + items.length) % items.length];
        if (nx) { var p = new Image(); p.src = nx.getAttribute("data-full"); }
      });
    }
    function open(btn) {
      var group = btn.closest("[data-lb-group]") || d;
      items = $$("[data-lb]", group).filter(function (b) { return !b.closest("[hidden]"); });
      i = Math.max(0, items.indexOf(btn));
      lastFocus = btn;
      render();
      dlg.showModal();
      html.classList.add("lb-open");
    }
    function go(step) {
      if (items.length < 2) return;
      i = (i + step + items.length) % items.length;
      render();
    }
    d.addEventListener("click", function (e) {
      var b = e.target.closest("[data-lb]");
      if (b) { e.preventDefault(); open(b); }
    });
    $("[data-lb-prev]", dlg).addEventListener("click", function () { go(-1); });
    $("[data-lb-next]", dlg).addEventListener("click", function () { go(1); });
    $("[data-lb-close]", dlg).addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("close", function () {
      html.classList.remove("lb-open");
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    });
    dlg.addEventListener("pointerdown", function (e) { x0 = e.clientX; swiped = false; });
    dlg.addEventListener("pointerup", function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 50) { swiped = true; go(dx < 0 ? 1 : -1); }
    });
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg && !swiped) dlg.close();
    });
  }

  /* =================================================================
     Filtros (habitaciones y galería) con View Transitions si hay soporte
     ================================================================= */
  function initFilters() {
    $$("[data-filter-group]").forEach(function (group) {
      var key = group.getAttribute("data-filter-group");
      var box = $('[data-filter-items="' + key + '"]');
      if (!box) return;
      var items = Array.prototype.slice.call(box.children);
      var chips = $$("[data-filter]", group);
      chips.forEach(function (c) {
        c.addEventListener("click", function () {
          if (c.getAttribute("aria-pressed") === "true") return;
          var f = c.getAttribute("data-filter");
          function apply() {
            chips.forEach(function (o) { o.setAttribute("aria-pressed", String(o === c)); });
            items.forEach(function (it) {
              it.hidden = !(f === "*" || it.getAttribute("data-cat") === f);
              if (!it.hidden) $$(".reveal, .reveal-clip", it).concat([it]).forEach(function (r) { r.classList.add("is-in"); });
            });
          }
          if (d.startViewTransition) {
            items.forEach(function (it, k) { it.style.viewTransitionName = key + "-item-" + k; });
            var t = d.startViewTransition(apply);
            t.finished.then(clear, clear);
          } else apply();
          function clear() { items.forEach(function (it) { it.style.viewTransitionName = ""; }); }
          if (hasGSAP) w.setTimeout(function () { ScrollTrigger.refresh(); }, 700);
        });
      });
    });
  }

  /* ---------- Mapa: se carga solo al pedirlo (más rápido y privado) ---------- */
  function initMap() {
    $$("[data-map]").forEach(function (m) {
      var btn = $("[data-map-load]", m);
      if (!btn) return;
      btn.addEventListener("click", function () {
        var f = d.createElement("iframe");
        f.src = m.getAttribute("data-src");
        f.title = "Mapa: Hotel Portal Central en Itagüí";
        f.setAttribute("referrerpolicy", "no-referrer-when-downgrade");
        f.setAttribute("allowfullscreen", "");
        m.appendChild(f);
        var card = $(".map__card", m);
        if (card) card.parentNode.removeChild(card);
      });
    });
  }

  /* ---------- Formulario de empresas → WhatsApp del área comercial ---------- */
  function initForms() {
    $$("[data-wa-form]").forEach(function (form) {
      var inD = $('[name="llegada"]', form), outD = $('[name="salida"]', form);
      var t = iso(today());
      if (inD) inD.min = t;
      if (outD) outD.min = t;
      if (inD && outD) inD.addEventListener("change", function () {
        outD.min = inD.value || t;
        if (outD.value && inD.value && outD.value <= inD.value) outD.value = "";
      });
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.checkValidity()) { form.reportValidity(); return; }
        var fd = new FormData(form);
        function val(k) { return String(fd.get(k) || "").trim(); }
        function day(s) { var dt = parseISO(s); return dt ? fmtLong.format(dt) : s; }
        var lines = ["Hola, área comercial del Hotel Portal Central. Quiero una cotización:", "", "• Nombre: " + val("nombre")];
        if (val("empresa")) lines.push("• Empresa: " + val("empresa"));
        lines.push("• Tipo: " + val("tipo"));
        if (val("personas")) lines.push("• Personas: " + val("personas"));
        if (val("llegada")) lines.push("• Llegada: " + day(val("llegada")));
        if (val("salida")) lines.push("• Salida: " + day(val("salida")));
        if (val("mensaje")) lines.push("", val("mensaje"));
        w.open("https://wa.me/" + form.getAttribute("data-wa") + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
      });
    });
  }

  /* ---------- Botones magnéticos (solo con mouse) ---------- */
  function initMagnetic() {
    if (!finePointer.matches) return;
    $$("[data-magnetic]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.22, y = (e.clientY - r.top - r.height / 2) * 0.32;
        el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  /* ---------- Índice de políticas: resalta la sección visible ---------- */
  function initToc() {
    var toc = $(".toc");
    if (!toc || !("IntersectionObserver" in w)) return;
    var links = $$('a[href^="#"]', toc), pairs = [];
    links.forEach(function (a) {
      var t = d.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)));
      if (t) pairs.push([t, a]);
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        pairs.forEach(function (p) { p[1].classList.toggle("is-current", p[0] === en.target); });
      });
    }, { rootMargin: "-18% 0px -72% 0px" });
    pairs.forEach(function (p) { io.observe(p[0]); });
  }

  /* ---------- Arranque ---------- */
  function init() {
    html.classList.add("js-ready");
    if (hasGSAP) gsap.registerPlugin(ScrollTrigger);
    safe("header", initHeader);
    safe("menu", initMenu);
    safe("reservar", initReservar);
    safe("booking", initBooking);
    safe("hero", initHero);
    safe("heroScroll", initHeroScroll);
    safe("reveal", initReveal);
    safe("rooms", initRooms);
    safe("services", initServices);
    safe("parallax", initParallax);
    safe("lightbox", initLightbox);
    safe("filters", initFilters);
    safe("map", initMap);
    safe("forms", initForms);
    safe("magnetic", initMagnetic);
    safe("toc", initToc);
    if (hasGSAP) {
      w.addEventListener("load", function () { ScrollTrigger.refresh(); });
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
  }

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init);
  else init();
})();
