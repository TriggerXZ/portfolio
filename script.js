/* ============================================================
   Airton Márquez Abril — Marca Personal
   Interacciones + Coreografía GSAP & ScrollTrigger (sin parpadeo)
   ============================================================ */

(() => {
  "use strict";

  const CONTACT_EMAIL = "kaminatrigger@gmail.com";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined";
  const hasST = typeof window.ScrollTrigger !== "undefined";

  if (hasGsap && !reducedMotion) {
    document.documentElement.classList.add("gsap-ready");
  } else {
    document.documentElement.classList.add("no-gsap");
  }
  if (hasGsap && hasST) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Toast animado ---------- */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  let toastHideTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    clearTimeout(toastHideTimer);
    toastEl.textContent = msg;
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add("is-open"));
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-open");
      toastHideTimer = setTimeout(() => { toastEl.hidden = true; }, 220);
    }, 3000);
  };

  /* ---------- Scroll Spy determinista + Topbar ---------- */
  const topbar = document.getElementById("topbar");
  const servicesTrigger = document.getElementById("servicesMenuBtn");
  const directLinks = Array.from(document.querySelectorAll(".nav > a[href^='#']"));
  const spySections = [
    { link: document.querySelector(".nav > a[href='#marca']"), el: document.getElementById("marca") },
    { link: servicesTrigger, el: document.getElementById("servicios") },
    { link: document.querySelector(".nav > a[href='#trabajo']"), el: document.getElementById("trabajo") },
    { link: document.querySelector(".nav > a[href='#contacto']"), el: document.getElementById("contacto") }
  ].filter((item) => item.link && item.el);

  const updateSpy = () => {
    if (topbar) topbar.classList.toggle("is-scrolled", window.scrollY > 8);
    if (!spySections.length) return;
    const probeY = window.scrollY + (topbar ? topbar.offsetHeight : 0) + 160;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
    let active = null;
    if (atBottom) {
      active = spySections[spySections.length - 1].link;
    } else {
      for (const item of spySections) {
        if (item.el.offsetTop <= probeY) active = item.link;
      }
    }
    spySections.forEach((item) => item.link.classList.toggle("is-active", item.link === active));
  };
  window.addEventListener("scroll", updateSpy, { passive: true });
  updateSpy();

  /* ---------- Helper: Reveal seguro (nunca desaparece al hacer scroll) ---------- */
  const safeRevealGroup = (targets, opts = {}) => {
    const els = Array.from(document.querySelectorAll(targets));
    if (!els.length) return;
    const { y = 20, x = 0, duration = 0.6, stagger = 0.07, start = "top 90%" } = opts;

    // Pre-hide only elements currently below the fold
    const foldY = window.innerHeight * 0.92;
    const belowFold = [];
    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > foldY) {
        belowFold.push(el);
        gsap.set(el, { autoAlpha: 0, y, x });
      } else {
        gsap.set(el, { autoAlpha: 1, y: 0, x: 0 });
      }
    });

    if (!belowFold.length || !hasST) return;

    ScrollTrigger.batch(belowFold, {
      start,
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          x: 0,
          duration,
          stagger,
          ease: "power3.out",
          overwrite: true,
          clearProps: "transform"
        });
      }
    });
  };

  /* ---------- Coreografía GSAP + ScrollTrigger ---------- */
  const initMotion = () => {
    const reveals = document.querySelectorAll(".reveal");
    // Always add is-visible immediately so CSS opacity:0 never traps any element
    reveals.forEach((el) => el.classList.add("is-visible"));

    if (reducedMotion || !hasGsap) return;

    const mm = gsap.matchMedia();
    mm.add(
      {
        desktop: "(min-width: 981px)",
        mobile: "(max-width: 980px)",
        reduce: "(prefers-reduced-motion: reduce)"
      },
      (context) => {
        const { desktop, reduce } = context.conditions;
        if (reduce) return;

        // Disable CSS animation so GSAP owns hero stagger cleanly
        gsap.set(".hero-stagger", { animation: "none" });

        /* 1. Barra de progreso de lectura (scrubbed) */
        if (hasST) {
          gsap.to("#scrollProgress", {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: document.body,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.25
            }
          });
        }

        /* 2. Entrada orquestada del Hero + cortina del retrato */
        const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
        heroTl
          .from(".hero-copy .hero-stagger", {
            y: 22,
            autoAlpha: 0,
            duration: 0.68,
            stagger: 0.08,
            clearProps: "transform,opacity,visibility"
          })
          .fromTo(
            ".portrait-mat",
            { clipPath: "inset(0 0 100% 0)" },
            { clipPath: "inset(0 0 0% 0)", duration: 0.85, ease: "power4.inOut", clearProps: "clip-path" },
            "-=0.52"
          )
          .from(
            ".portrait-mat img",
            { scale: 1.08, duration: 0.95, ease: "power3.out", clearProps: "transform" },
            "<"
          )
          .from(
            ".hero-figcaption",
            { y: 10, autoAlpha: 0, duration: 0.42, clearProps: "transform,opacity,visibility" },
            "-=0.4"
          );

        if (!hasST) return;

        /* 3. Parallax editorial sutil en el retrato */
        if (desktop) {
          gsap.fromTo(
            ".portrait-mat img",
            { yPercent: -2.5 },
            {
              yPercent: 4.5,
              ease: "none",
              scrollTrigger: {
                trigger: "#inicio",
                start: "top top",
                end: "bottom top",
                scrub: 0.55
              }
            }
          );
        }

        /* 4. Dibujo de líneas horizontales en encabezados de sección */
        gsap.utils.toArray(".section-head").forEach((head) => {
          const rect = head.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.92) {
            gsap.set(head, { "--rule-scale": 1, autoAlpha: 1, y: 0 });
            return;
          }
          gsap.set(head, { "--rule-scale": 0, autoAlpha: 0, y: 18 });
          ScrollTrigger.create({
            trigger: head,
            start: "top 90%",
            once: true,
            onEnter: () => {
              gsap.to(head, {
                "--rule-scale": 1,
                autoAlpha: 1,
                y: 0,
                duration: 0.72,
                ease: "power3.out",
                overwrite: true
              });
            }
          });
        });

        /* 5. Filas de Servicios (sin flicker!) */
        safeRevealGroup(".service-row", { y: 20, duration: 0.58, stagger: 0.07 });

        /* 6. Placas de Trabajo (cortina + parallax suave en capturas reales) */
        gsap.utils.toArray(".work-item").forEach((item) => {
          const plate = item.querySelector(".work-plate");
          const body = item.querySelector(".work-body");
          const img = item.querySelector(".site-shot img");
          const rect = item.getBoundingClientRect();

          if (rect.top > window.innerHeight * 0.92) {
            if (plate) gsap.set(plate, { clipPath: "inset(0 100% 0 0)" });
            if (body) gsap.set(body, { autoAlpha: 0, y: 18 });

            ScrollTrigger.create({
              trigger: item,
              start: "top 88%",
              once: true,
              onEnter: () => {
                if (plate) {
                  gsap.to(plate, {
                    clipPath: "inset(0 0% 0 0)",
                    duration: 0.78,
                    ease: "power4.inOut",
                    clearProps: "clip-path",
                    overwrite: true
                  });
                }
                if (body) {
                  gsap.to(body, {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.62,
                    delay: 0.12,
                    ease: "power3.out",
                    clearProps: "transform",
                    overwrite: true
                  });
                }
              }
            });
          }

          if (desktop && img) {
            gsap.fromTo(
              img,
              { scale: 1.04, yPercent: -2.5 },
              {
                scale: 1.04,
                yPercent: 2.5,
                ease: "none",
                scrollTrigger: {
                  trigger: plate,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.5
                }
              }
            );
          }
        });

        /* 7. Contadores numéricos en métricas de ScooterCoop */
        const metricsEl = document.querySelector(".work-metrics");
        if (metricsEl) {
          ScrollTrigger.create({
            trigger: metricsEl,
            start: "top 90%",
            once: true,
            onEnter: () => {
              metricsEl.querySelectorAll("dd").forEach((dd) => {
                const raw = dd.textContent.trim();
                const m = raw.match(/^([\d,]+(?:\.\d+)?)(.*)$/);
                if (!m) return;
                const endVal = parseFloat(m[1].replace(/,/g, ""));
                const suffix = m[2];
                const decimals = (m[1].split(".")[1] || "").length;
                const counter = { val: 0 };
                gsap.to(counter, {
                  val: endVal,
                  duration: 1.05,
                  ease: "power2.out",
                  onUpdate: () => {
                    dd.textContent =
                      counter.val.toLocaleString("en-US", {
                        minimumFractionDigits: decimals,
                        maximumFractionDigits: decimals
                      }) + suffix;
                  }
                });
              });
            }
          });
        }

        /* 8. Sobre mí, Proceso & Contacto */
        safeRevealGroup(".founder-col, .process-col", { y: 18, duration: 0.58, stagger: 0.1 });
        safeRevealGroup(".process-list li", { y: 16, duration: 0.5, stagger: 0.08 });
        safeRevealGroup(".contact-main, .contact-meta > div", { y: 16, duration: 0.52, stagger: 0.06 });

        /* 9. Botones magnéticos sutiles (escritorio) */
        if (desktop && window.matchMedia("(pointer: fine)").matches) {
          document.querySelectorAll(".btn-dark, .btn-brass").forEach((btn) => {
            const xTo = gsap.quickTo(btn, "x", { duration: 0.35, ease: "power3.out" });
            const yTo = gsap.quickTo(btn, "y", { duration: 0.35, ease: "power3.out" });
            btn.addEventListener("pointermove", (e) => {
              const r = btn.getBoundingClientRect();
              xTo(((e.clientX - r.left) / r.width - 0.5) * 8);
              yTo(((e.clientY - r.top) / r.height - 0.5) * 6);
            });
            btn.addEventListener("pointerleave", () => {
              xTo(0);
              yTo(0);
            });
          });
        }
      }
    );

    window.addEventListener("load", () => {
      if (hasST) ScrollTrigger.refresh();
    });
  };

  /* ---------- Anclas suaves ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      // Garantizar visibilidad inmediata en saltos por ancla
      if (hasGsap) {
        gsap.set(target.querySelectorAll(".service-row, .section-head, .work-plate, .work-body, .founder-col, .process-col, .process-list li, .contact-main, .contact-meta > div"), {
          clearProps: "clip-path,opacity,visibility,transform",
          "--rule-scale": 1
        });
      }
      closeDropdown();
      const offset = topbar ? topbar.offsetHeight : 0;
      const y = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, y), behavior: reducedMotion ? "auto" : "smooth" });
    });
  });

  /* ---------- Submenú animado de Servicios ---------- */
  const servicesDropdown = document.getElementById("servicesDropdown");
  const servicesMenuBtn = document.getElementById("servicesMenuBtn");
  const servicesMenu = document.getElementById("servicesMenu");
  let ddTimer = null;

  const openDropdown = () => {
    if (!servicesMenu || !servicesMenuBtn) return;
    clearTimeout(ddTimer);
    servicesMenu.hidden = false;
    servicesMenuBtn.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => {
      servicesMenu.classList.add("is-open");
      if (hasGsap && !reducedMotion) {
        gsap.fromTo(
          servicesMenu.querySelectorAll(".dropdown-item"),
          { x: -10, autoAlpha: 0 },
          { x: 0, autoAlpha: 1, duration: 0.28, stagger: 0.04, ease: "power2.out", overwrite: true }
        );
      }
    });
  };
  const closeDropdown = () => {
    if (!servicesMenu || !servicesMenuBtn || servicesMenu.hidden) return;
    clearTimeout(ddTimer);
    servicesMenu.classList.remove("is-open");
    servicesMenuBtn.setAttribute("aria-expanded", "false");
    if (reducedMotion) {
      servicesMenu.hidden = true;
    } else {
      ddTimer = setTimeout(() => { servicesMenu.hidden = true; }, 220);
    }
  };

  servicesMenuBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    servicesMenuBtn.getAttribute("aria-expanded") === "true" ? closeDropdown() : openDropdown();
  });
  if (window.matchMedia("(pointer: fine)").matches && servicesDropdown) {
    servicesDropdown.addEventListener("mouseenter", openDropdown);
    servicesDropdown.addEventListener("mouseleave", closeDropdown);
  }
  document.addEventListener("click", (e) => {
    if (servicesDropdown && !servicesDropdown.contains(e.target)) closeDropdown();
  });

  /* ---------- Acordeones animados en Servicios ---------- */
  document.querySelectorAll("[data-accordion]").forEach((row) => {
    const toggle = row.querySelector(".accordion-toggle");
    const panel = row.querySelector(".service-accordion-body");
    if (!toggle || !panel) return;
    let accTimer = null;

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      clearTimeout(accTimer);

      if (isOpen) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "Detalles +";
        panel.classList.remove("is-open");
        if (reducedMotion) {
          panel.hidden = true;
        } else {
          accTimer = setTimeout(() => {
            panel.hidden = true;
            if (hasST) ScrollTrigger.refresh();
          }, 320);
        }
      } else {
        toggle.setAttribute("aria-expanded", "true");
        toggle.textContent = "Cerrar −";
        panel.hidden = false;
        requestAnimationFrame(() => {
          panel.classList.add("is-open");
          if (hasGsap && !reducedMotion) {
            gsap.fromTo(
              panel.querySelectorAll("li"),
              { y: 8, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.3, stagger: 0.04, ease: "power2.out", delay: 0.06 }
            );
          }
          if (hasST) setTimeout(() => ScrollTrigger.refresh(), 360);
        });
      }
    });
  });

  /* ---------- Sidebars (Drawers) ---------- */
  let lastFocused = null;
  const openOverlay = (el, focusTarget) => {
    if (!el) return;
    closeDropdown();
    lastFocused = document.activeElement;
    el.hidden = false;
    el.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      el.classList.add("is-open");
      if (hasGsap && !reducedMotion && el.id === "briefDrawer") {
        gsap.fromTo(
          el.querySelectorAll(".brief-form > *"),
          { y: 12, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.36, stagger: 0.04, ease: "power3.out", delay: 0.14, overwrite: true }
        );
      }
    });
    const target = focusTarget || el.querySelector("button, input, select, textarea, a");
    if (target) setTimeout(() => target.focus(), reducedMotion ? 0 : 140);
  };

  const closeOverlay = (el, delay = 360) => {
    if (!el || el.hidden) return;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    const finish = () => {
      el.hidden = true;
      lastFocused?.focus?.();
    };
    if (reducedMotion) finish();
    else setTimeout(finish, delay);
  };

  const mobileDrawer = document.getElementById("mobileDrawer");
  const briefDrawer = document.getElementById("briefDrawer");
  const menuToggle = document.getElementById("menuToggle");

  menuToggle?.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "true");
    openOverlay(mobileDrawer);
  });

  document.querySelectorAll("[data-close-drawer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-close-drawer");
      if (id === "mobileDrawer") menuToggle?.setAttribute("aria-expanded", "false");
      closeOverlay(document.getElementById(id), 360);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeDropdown();
    if (mobileDrawer && !mobileDrawer.hidden) {
      menuToggle?.setAttribute("aria-expanded", "false");
      closeOverlay(mobileDrawer, 360);
    }
    if (briefDrawer && !briefDrawer.hidden) closeOverlay(briefDrawer, 360);
  });

  /* ---------- Filtro de Trabajo ---------- */
  const workTabs = document.querySelectorAll("[data-work-filter]");
  const workItems = document.querySelectorAll("#workList .work-item");
  workTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const val = tab.getAttribute("data-work-filter");
      workTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      const shown = [];
      workItems.forEach((item) => {
        const show = val === "all" || item.getAttribute("data-work-cat") === val;
        item.hidden = !show;
        if (show) {
          item.classList.add("is-visible");
          const plate = item.querySelector(".work-plate");
          const body = item.querySelector(".work-body");
          if (hasGsap && plate) gsap.set(plate, { clearProps: "clip-path" });
          if (hasGsap && body) gsap.set(body, { autoAlpha: 1, y: 0 });
          shown.push(item);
        }
      });
      if (hasGsap && !reducedMotion && shown.length) {
        gsap.fromTo(
          shown,
          { y: 14, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.06, ease: "power3.out", clearProps: "transform,opacity,visibility", overwrite: true }
        );
      }
      if (hasST) setTimeout(() => ScrollTrigger.refresh(), 80);
    });
  });

  /* ---------- Sidebar de Consulta & Chips ---------- */
  const briefForm = document.getElementById("briefForm");
  const briefService = document.getElementById("briefService");
  const briefName = document.getElementById("briefName");
  const briefContact = document.getElementById("briefContact");
  const briefStage = document.getElementById("briefStage");
  const briefDetails = document.getElementById("briefDetails");
  const copyBriefBtn = document.getElementById("copyBriefBtn");
  const serviceChips = document.querySelectorAll("[data-service-chip]");

  const selectService = (value) => {
    if (!value) return;
    if (briefService) briefService.value = value;
    serviceChips.forEach((chip) => {
      const active = chip.getAttribute("data-service-chip") === value;
      chip.classList.toggle("is-selected", active);
      chip.setAttribute("aria-checked", active ? "true" : "false");
    });
  };
  serviceChips.forEach((chip) => {
    chip.addEventListener("click", () => selectService(chip.getAttribute("data-service-chip")));
  });

  const clearErrors = () => {
    ["errName", "errContact", "errDetails"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = "";
        el.closest(".field-editorial")?.classList.remove("has-error");
      }
    });
  };
  const setFieldError = (id, msg) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.closest(".field-editorial")?.classList.toggle("has-error", Boolean(msg));
  };

  document.querySelectorAll("[data-open-brief]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = btn.getAttribute("data-open-brief");
      if (preset) selectService(preset);
      clearErrors();
      if (mobileDrawer && !mobileDrawer.hidden) {
        menuToggle?.setAttribute("aria-expanded", "false");
        mobileDrawer.classList.remove("is-open");
        mobileDrawer.hidden = true;
      }
      openOverlay(briefDrawer, briefName);
    });
  });

  const composeText = () => [
    "Hola Airton,",
    "",
    "Quiero solicitar una propuesta:",
    "",
    `• Servicio: ${briefService.value}`,
    `• Nombre: ${briefName.value.trim() || "(Sin indicar)"}`,
    `• Contacto: ${briefContact.value.trim() || "(Sin indicar)"}`,
    `• Etapa: ${briefStage.value}`,
    "",
    "Resumen del proyecto:",
    briefDetails.value.trim() || "(Pendiente)"
  ].join("\n");

  briefForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors();
    let ok = true;
    if (!briefName.value.trim()) { setFieldError("errName", "Indica tu nombre."); ok = false; }
    if (!briefContact.value.trim()) { setFieldError("errContact", "Indica un correo o WhatsApp."); ok = false; }
    if (briefDetails.value.trim().length < 10) { setFieldError("errDetails", "Describe brevemente qué necesitas."); ok = false; }
    if (!ok) {
      if (hasGsap && !reducedMotion) {
        gsap.fromTo(
          briefForm.querySelectorAll(".has-error"),
          { x: -6 },
          { x: 0, duration: 0.4, ease: "elastic.out(1.2, 0.35)" }
        );
      }
      return;
    }

    const subject = encodeURIComponent(`Propuesta: ${briefService.value} — ${briefName.value.trim()}`);
    const body = encodeURIComponent(composeText());
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    showToast("Abriendo tu correo con el mensaje preparado.");
  });

  [
    [briefName, "errName"],
    [briefContact, "errContact"],
    [briefDetails, "errDetails"]
  ].forEach(([input, errId]) => {
    input?.addEventListener("input", () => setFieldError(errId, ""));
  });

  copyBriefBtn?.addEventListener("click", () => {
    navigator.clipboard?.writeText(composeText()).then(
      () => showToast("Mensaje copiado al portapapeles."),
      () => showToast("No se pudo copiar automáticamente.")
    );
  });

  /* ---------- Iniciar coreografía ---------- */
  initMotion();
})();
