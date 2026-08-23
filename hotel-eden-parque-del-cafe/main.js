/* Hotel El Edén Parque del Café — runtime.
   IIFE clásica, sin import/export. Funciona en file:// y en cualquier hosting. */
(function () {
  "use strict";

  const data = window.__BRAND__ || {};

  const $  = (sel, scope) => (scope || document).querySelector(sel);
  const $$ = (sel, scope) => Array.from((scope || document).querySelectorAll(sel));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const escHTML = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }

  /* ---------- 1. Splash ------------------------------------- */
  function initSplash() {
    const splash = $("[data-splash]");
    if (!splash) return;
    const hide = () => splash.classList.add("is-out");
    if (document.readyState === "complete") setTimeout(hide, 520);
    else window.addEventListener("load", () => setTimeout(hide, 380));
    setTimeout(hide, 3600);
  }

  /* ---------- 2. Nav ---------------------------------------- */
  function initNav() {
    const nav = $(".nav");
    if (!nav) return;

    const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const toggle = $(".nav-toggle");
    const mobile = $(".nav-mobile");
    if (toggle && mobile) {
      toggle.addEventListener("click", () => {
        document.body.classList.toggle("is-menu-open");
        const open = document.body.classList.contains("is-menu-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        mobile.setAttribute("aria-hidden", open ? "false" : "true");
      });
      $$("a", mobile).forEach(a => a.addEventListener("click", () => {
        document.body.classList.remove("is-menu-open");
        toggle.setAttribute("aria-expanded", "false");
        mobile.setAttribute("aria-hidden", "true");
      }));
    }

    const path = location.pathname.split("/").pop() || "index.html";
    $$(".nav-link, .nav-mobile-link").forEach(a => {
      const href = (a.getAttribute("href") || "").split("/").pop().split("#")[0];
      if (href && href === path) a.classList.add("is-active");
    });
  }

  /* ---------- 3. Reveal on scroll --------------------------- */
  function initReveals() {
    const els = $$("[data-reveal]");
    if (!els.length) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("is-revealed"); io.unobserve(e.target); }
      });
    }, { threshold: 0.03, rootMargin: "0px 0px -3% 0px" });
    els.forEach(el => io.observe(el));

    setTimeout(() => {
      $$("[data-reveal]:not(.is-revealed)").forEach(el => {
        if (el.getBoundingClientRect().top < window.innerHeight + 200) el.classList.add("is-revealed");
      });
    }, 6000);
  }

  /* ---------- 4. Smooth anchors ------------------------------ */
  function initSmoothAnchors() {
    document.addEventListener("click", e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      window.scrollTo({
        top: el.getBoundingClientRect().top + scrollY - 86,
        behavior: reduced ? "auto" : "smooth"
      });
    });
  }

  /* ---------- 5. Hero parallax ------------------------------- */
  function initHeroParallax() {
    if (!window.gsap || !window.ScrollTrigger) return;
    const hero = $(".hero");
    if (!hero) return;
    const bg = $(".hero-bg", hero);
    const content = $(".hero-content", hero);
    if (bg) {
      gsap.to(bg, {
        yPercent: 16, ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true }
      });
    }
    if (content) {
      gsap.to(content, {
        yPercent: -26, opacity: 0.08, ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true }
      });
    }
  }

  /* ---------- 6. Flotación de imágenes (arquetipo Liquid Wave) - */
  function initFloaters() {
    if (reduced) return;
    $$("[data-float]").forEach((el, i) => {
      el.style.animationDelay = (i % 3) * -1.6 + "s";
      el.classList.add("blob-float");
    });
  }

  /* ---------- 7. Marquee -------------------------------------- */
  function initMarquee() {
    $$("[data-marquee]").forEach(track => {
      if (track.dataset.marqueeBound) return;

      if (!track.children.length && data.keywords) {
        track.innerHTML = data.keywords
          .map(k => `<span>${escHTML(k)}</span><span class="dot">◆</span>`).join("");
      }
      if (!track.children.length) return;

      track.dataset.marqueeBound = "1";
      const clone = track.cloneNode(true);
      clone.removeAttribute("data-marquee");
      clone.setAttribute("aria-hidden", "true");
      track.parentNode.appendChild(clone);

      if (window.gsap) {
        const distance = track.scrollWidth;
        if (!distance) return;
        gsap.to([track, clone], {
          x: -distance, duration: distance / 58, ease: "none", repeat: -1,
          modifiers: { x: gsap.utils.unitize(x => parseFloat(x) % distance) }
        });
      }
    });
  }

  /* ---------- 8. Carousel -------------------------------------- */
  function initCarousels() {
    $$("[data-carousel]").forEach(carousel => {
      if (carousel.dataset.carouselBound) return;
      carousel.dataset.carouselBound = "1";
      const track = $(".carousel-track", carousel);
      const prev  = $(".carousel-prev", carousel);
      const next  = $(".carousel-next", carousel);
      const dotsHost = $(".carousel-dots", carousel);
      if (!track) return;
      const slides = $$(".carousel-slide", track);
      if (!slides.length) return;

      if (dotsHost) {
        dotsHost.innerHTML = slides.map((_, i) =>
          `<button class="carousel-dot${i === 0 ? " is-active" : ""}" aria-label="Ir a la imagen ${i + 1}"></button>`
        ).join("");
      }
      const dots = $$(".carousel-dot", carousel);
      let idx = 0;

      function goTo(t) {
        idx = Math.max(0, Math.min(slides.length - 1, t));
        track.style.transform = `translate3d(${-idx * 100}%,0,0)`;
        dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
        if (prev) prev.disabled = idx <= 0;
        if (next) next.disabled = idx >= slides.length - 1;
      }
      prev && prev.addEventListener("click", () => goTo(idx - 1));
      next && next.addEventListener("click", () => goTo(idx + 1));
      dots.forEach((d, i) => d.addEventListener("click", () => goTo(i)));

      let startX = null;
      track.addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, { passive: true });
      track.addEventListener("touchend", e => {
        if (startX == null) return;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) goTo(dx > 0 ? idx - 1 : idx + 1);
        startX = null;
      }, { passive: true });

      carousel.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft")  { e.preventDefault(); goTo(idx - 1); }
        if (e.key === "ArrowRight") { e.preventDefault(); goTo(idx + 1); }
      });
      goTo(0);
    });
  }

  /* ---------- 9. Lightbox --------------------------------------- */
  function initLightbox() {
    const triggers = $$("[data-lightbox] img");
    if (!triggers.length) return;

    const groups = new Map();
    triggers.forEach(img => {
      const parent = img.closest("[data-lightbox]");
      const key = parent ? (parent.getAttribute("data-lightbox") || "default") : "single";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(img);
    });

    let lb = $(".lightbox");
    if (!lb) {
      lb = document.createElement("div");
      lb.className = "lightbox";
      lb.setAttribute("role", "dialog");
      lb.setAttribute("aria-modal", "true");
      lb.setAttribute("aria-hidden", "true");
      lb.innerHTML =
        '<button class="lightbox-close" aria-label="Cerrar">✕</button>' +
        '<button class="lightbox-prev" aria-label="Anterior">‹</button>' +
        '<button class="lightbox-next" aria-label="Siguiente">›</button>' +
        '<img class="lightbox-img" alt="" />' +
        '<div class="lightbox-counter"></div>';
      document.body.appendChild(lb);
    }
    const lbImg = $(".lightbox-img", lb);
    const lbCount = $(".lightbox-counter", lb);
    let group = null, i = 0;

    function show(idx) {
      i = (idx + group.length) % group.length;
      const img = group[i];
      lbImg.src = img.getAttribute("src");
      lbImg.alt = img.getAttribute("alt") || "";
      lbCount.textContent = `${i + 1} / ${group.length}`;
    }
    function open(g, idx) {
      group = g; show(idx);
      lb.classList.add("is-open");
      lb.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
    function close() {
      lb.classList.remove("is-open");
      lb.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    triggers.forEach(img => img.addEventListener("click", () => {
      const parent = img.closest("[data-lightbox]");
      const key = parent ? (parent.getAttribute("data-lightbox") || "default") : "single";
      const g = groups.get(key);
      open(g, g.indexOf(img));
    }));
    $(".lightbox-close", lb).addEventListener("click", close);
    $(".lightbox-prev", lb).addEventListener("click", () => show(i - 1));
    $(".lightbox-next", lb).addEventListener("click", () => show(i + 1));
    lb.addEventListener("click", e => { if (e.target === lb) close(); });
    document.addEventListener("keydown", e => {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });
  }

  /* ---------- 10. Mounts desde el manifest ------------------------ */
  function mountAmenities() {
    const host = $("[data-amenities]");
    if (!host || host.children.length || !data.amenities) return;
    host.innerHTML = data.amenities.map(a => `
      <div class="amenity">
        <svg class="amenity-mark" viewBox="0 0 60 46" aria-hidden="true"><use href="#brand-mark"/></svg>
        <p class="amenity-t">${escHTML(a.t)}</p>
        <p class="amenity-d">${escHTML(a.d)}</p>
      </div>`).join("");
  }

  function mountEntorno() {
    const host = $("[data-entorno]");
    if (!host || host.children.length || !data.entorno) return;
    host.innerHTML = data.entorno.map(e => {
      const media = e.img
        ? `<div class="entorno-figure"><img src="${escHTML(e.img)}" alt="${escHTML(e.alt)}" loading="lazy" decoding="async" /></div>`
        : `<div class="entorno-figure blob-ph">
             <svg class="blob-ph-mark" viewBox="0 0 60 46" aria-hidden="true"><use href="#brand-mark"/></svg>
             <span class="blob-ph-label">Foto pendiente</span>
           </div>`;
      return `<div class="entorno-card">
          ${media}
          <div class="entorno-body">
            <p class="entorno-mode">${escHTML(e.mode)}</p>
            <p class="entorno-place">${escHTML(e.place)}</p>
            <p class="entorno-note">${escHTML(e.note)}</p>
          </div>
        </div>`;
    }).join("");
  }

  function mountFaqs() {
    const host = $("[data-faqs]");
    if (!host || host.children.length || !data.faqs) return;
    host.innerHTML = data.faqs.map(f => `
      <details class="faq-item">
        <summary class="faq-q">${escHTML(f.q)}</summary>
        <p class="faq-a">${escHTML(f.a)}</p>
      </details>`).join("");
  }

  function mountRooms() {
    const host = $("[data-rooms]");
    if (!host || host.children.length || !data.rooms) return;
    host.innerHTML = data.rooms.map((r, n) => {
      const media = r.img
        ? `<div class="card-figure"><span class="card-num">${escHTML(r.num)}</span>
             <img src="${escHTML(r.img)}" alt="${escHTML(r.alt)}" loading="lazy" decoding="async" /></div>`
        : `<div class="card-figure blob-ph"><span class="card-num">${escHTML(r.num)}</span>
             <svg class="blob-ph-mark" viewBox="0 0 60 46" aria-hidden="true"><use href="#brand-mark"/></svg>
             <span class="blob-ph-label">Foto pendiente</span></div>`;
      return `<article class="card" data-reveal data-delay="${n % 3}">
          ${media}
          <div class="card-body">
            <h3 class="h-card">${escHTML(r.name)}</h3>
            <p class="card-tagline">${escHTML(r.tagline)}</p>
            <p class="card-text">${escHTML(r.text)}</p>
            <p class="card-text"><strong>${escHTML(r.beds)}</strong> — ${escHTML(r.forWho)}</p>
          </div>
        </article>`;
    }).join("");
  }

  function mountEvents() {
    const host = $("[data-events]");
    if (!host || host.children.length || !data.events) return;
    host.innerHTML = data.events.map(ev => `
      <div class="amenity">
        <svg class="amenity-mark" viewBox="0 0 60 46" aria-hidden="true"><use href="#brand-mark"/></svg>
        <p class="amenity-t">${escHTML(ev.t)}</p>
        <p class="amenity-d">${escHTML(ev.d)}</p>
      </div>`).join("");
  }

  function mountTestimonials() {
    const host = $("[data-testimonials]");
    if (!host || host.children.length || !data.testimonials) return;
    host.innerHTML = data.testimonials.map(t => `
      <article class="card">
        <div class="card-body">
          <p class="card-text">"${escHTML(t.text)}"</p>
          <p class="card-tagline mt-3">${escHTML(t.author)} · ${escHTML(t.place)}</p>
          <p class="entorno-mode">${escHTML(t.source)}</p>
        </div>
      </article>`).join("");
  }

  function mountCertifications() {
    const host = $("[data-certifications]");
    if (!host || host.children.length || !data.certifications) return;
    host.innerHTML = data.certifications.map(c => `<li class="footer-list-item">${escHTML(c)}</li>`).join("");
  }

  /* ---------- 11. Datos de contacto -------------------------------- */
  function mountContact() {
    $$("[data-address]").forEach(el => { el.textContent = data.address || ""; });
    $$("[data-address-short]").forEach(el => { el.textContent = data.addressShort || ""; });
    $$("[data-phone]").forEach(el => {
      el.textContent = data.phoneDisplay || "";
      if (el.tagName === "A" && data.whatsapp) el.href = "tel:+" + data.whatsapp.number;
    });
    $$("[data-phones]").forEach(el => {
      if (!data.phones) return;
      el.textContent = data.phones.join(" · ");
    });
    $$("[data-email]").forEach(el => {
      el.textContent = data.email || "";
      if (el.tagName === "A") el.href = "mailto:" + data.email;
    });
    $$("[data-email-reservas]").forEach(el => {
      const addr = data.emailReservas || data.email;
      el.textContent = addr || "";
      if (el.tagName === "A") el.href = "mailto:" + addr;
    });
    $$("[data-ig-link]").forEach(el => {
      if (!data.instagram) return;
      el.href = data.instagram; el.target = "_blank"; el.rel = "noopener";
    });
    $$("[data-fb-link]").forEach(el => {
      if (!data.facebook) return;
      el.href = data.facebook; el.target = "_blank"; el.rel = "noopener";
    });
    $$("[data-map-link]").forEach(el => {
      if (!data.maps) return;
      el.href = data.maps; el.target = "_blank"; el.rel = "noopener";
    });
    $$("[data-waze-link]").forEach(el => {
      if (!data.waze) return;
      el.href = data.waze; el.target = "_blank"; el.rel = "noopener";
    });
    $$("[data-wa-link]").forEach(a => {
      if (!data.whatsapp || !data.whatsapp.link) return;
      const msg = a.dataset.waMessage || "Hola El Edén, me gustaría reservar.";
      a.href = `${data.whatsapp.link}&text=${encodeURIComponent(msg)}`;
      a.target = "_blank"; a.rel = "noopener";
    });
    $$("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });
  }

  /* ---------- 12. Formulario demo ----------------------------------- */
  function initForms() {
    $$("[data-demo-form]").forEach(form => {
      form.addEventListener("submit", e => {
        e.preventDefault();
        if (!form.reportValidity()) return;
        const note = $(".form-note", form.parentNode) || $(".form-note", form);
        if (note) {
          note.textContent = "Este formulario es de demostración: no envía nada todavía. En la versión final llega al correo del hotel.";
          note.style.color = "var(--teal)";
        }
      });
    });
  }

  /* ---------- Boot ----------------------------------------------------- */
  function boot() {
    safe(mountAmenities,      "mountAmenities");
    safe(mountEntorno,        "mountEntorno");
    safe(mountFaqs,           "mountFaqs");
    safe(mountRooms,          "mountRooms");
    safe(mountEvents,         "mountEvents");
    safe(mountTestimonials,   "mountTestimonials");
    safe(mountCertifications, "mountCertifications");
    safe(mountContact,        "mountContact");

    safe(initSplash,        "initSplash");
    safe(initNav,           "initNav");
    safe(initReveals,       "initReveals");
    safe(initSmoothAnchors, "initSmoothAnchors");
    safe(initFloaters,      "initFloaters");
    safe(initCarousels,     "initCarousels");
    safe(initLightbox,      "initLightbox");
    safe(initForms,         "initForms");

    if (window.gsap && window.ScrollTrigger) {
      try { gsap.registerPlugin(ScrollTrigger); } catch (_) {}
      safe(initHeroParallax, "initHeroParallax");
    }
    safe(initMarquee, "initMarquee");

    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
