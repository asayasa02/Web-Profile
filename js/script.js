/* ============================================================
   WEB PROFIL — LANDING PAGE — script.js (versi animasi upgrade)
   - Preloader, judul per kata, efek mengetik, counter angka
   - Navbar: scrollspy + indikator geser, mengecil saat scroll
   - Scroll reveal bertahap, timeline tumbuh, parallax blob
   - Kursor kustom, tilt kartu 3D, tombol magnetik, confetti
   - Menu mobile, tab portofolio, progress bar, tombol ke atas
   ============================================================ */
(() => {
  "use strict";

  const doc = document;
  const root = doc.documentElement;
  root.classList.add("js");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const init = () => {
    const body = doc.body;
    const navbar = doc.querySelector(".navbar");
    const navToggle = doc.querySelector(".nav-toggle");
    const navLinks = doc.querySelector(".nav-links");

    /* ---------- 1. Menu mobile ---------- */
    if (navToggle && navLinks) {
      navToggle.addEventListener("click", () => {
        navToggle.classList.toggle("open");
        navLinks.classList.toggle("open");
      });
      navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
          navToggle.classList.remove("open");
          navLinks.classList.remove("open");
        });
      });
    }

    /* ---------- 2. Indikator menu aktif (geser) ---------- */
    let indicator = null;
    let indicatorPlaced = false;
    if (navLinks) {
      indicator = doc.createElement("span");
      indicator.className = "nav-indicator";
      navLinks.prepend(indicator);
    }
    const moveIndicator = () => {
      if (!indicator || !navLinks) return;
      const a = navLinks.querySelector("a.active:not(.nav-cta)");
      if (!a || window.innerWidth <= 720) { indicator.classList.remove("show"); return; }
      if (!indicatorPlaced) {
        indicator.style.transition = "none";
      }
      indicator.style.width = a.offsetWidth + "px";
      indicator.style.height = a.offsetHeight + "px";
      indicator.style.top = a.offsetTop + "px";
      indicator.style.transform = "translateX(" + a.offsetLeft + "px)";
      indicator.classList.add("show");
      if (!indicatorPlaced) {
        void indicator.offsetWidth;
        indicator.style.transition = "";
        indicatorPlaced = true;
      }
    };

    /* ---------- 3. Scrollspy ---------- */
    const sections = doc.querySelectorAll("section[id]");
    const navAnchors = doc.querySelectorAll(".nav-links a[href^='#']");
    if ("IntersectionObserver" in window && sections.length) {
      const spy = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navAnchors.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
            moveIndicator();
          }
        });
      }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
      sections.forEach(sec => spy.observe(sec));
    }

    /* ---------- 4. Scroll: progress, navbar, timeline, parallax blob ---------- */
    const progressBar = doc.querySelector(".scroll-progress");
    const backTop = doc.querySelector(".back-top");
    const timelines = doc.querySelectorAll(".timeline");
    const blobs = Array.from(doc.querySelectorAll(".blob"));
    const blobSpeed = [0.06, -0.04, 0.09, -0.07];
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const docH = root.scrollHeight - window.innerHeight;
      if (progressBar) progressBar.style.width = (docH > 0 ? (y / docH) * 100 : 0) + "%";
      if (backTop) backTop.classList.toggle("show", y > 480);
      if (navbar) navbar.classList.toggle("scrolled", y > 30);

      timelines.forEach(tl => {
        const r = tl.getBoundingClientRect();
        const p = clamp((window.innerHeight * 0.65 - r.top) / r.height, 0, 1);
        tl.style.setProperty("--progress", (p * 100).toFixed(1) + "%");
      });

      if (!reduced) {
        blobs.forEach((b, i) => { b.style.translate = "0 " + (y * (blobSpeed[i] || 0.05)).toFixed(1) + "px"; });
      }
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", () => { update(); moveIndicator(); });
    update();

    if (backTop) {
      backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    }

    /* ---------- 5. Tab portofolio ---------- */
    const tabButtons = doc.querySelectorAll(".tab-btn");
    const panels = doc.querySelectorAll(".project-panel[data-panel]");
    tabButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        tabButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        panels.forEach(panel => panel.classList.toggle("active", panel.dataset.panel === target));
      });
    });

    /* ---------- 6. Judul hero dipecah per kata ---------- */
    const heroTitle = doc.querySelector(".hero h1");
    const splitWords = (el) => {
      let idx = 0;
      let lastInner = null;
      const frag = doc.createDocumentFragment();
      const makeWord = (extraClass) => {
        const w = doc.createElement("span");
        w.className = "split-word" + (extraClass ? " " + extraClass : "");
        w.style.setProperty("--w", idx++);
        const inner = doc.createElement("span");
        w.appendChild(inner);
        frag.appendChild(w);
        lastInner = inner;
        return inner;
      };
      Array.from(el.childNodes).forEach(node => {
        if (node.nodeType === 3) {
          let text = node.textContent;
          const lead = text.match(/^[,.;:!?]+/);
          if (lead && lastInner) {
            lastInner.appendChild(doc.createTextNode(lead[0]));
            text = text.slice(lead[0].length);
          }
          text.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(doc.createTextNode(" ")); return; }
            makeWord().textContent = part;
          });
        } else if (node.nodeName === "BR") {
          frag.appendChild(node.cloneNode());
        } else {
          makeWord("no-clip").appendChild(node.cloneNode(true));
        }
      });
      el.textContent = "";
      el.appendChild(frag);
    };
    if (heroTitle && !reduced) {
      heroTitle.setAttribute("aria-label", Array.from(heroTitle.childNodes).map(n => (n.nodeName === "BR" ? " " : n.textContent)).join("").replace(/\s+/g, " ").trim());
      splitWords(heroTitle);
    }

    /* ---------- 7. Efek mengetik ---------- */
    const startTyped = () => {
      const el = doc.querySelector(".typed");
      if (!el) return;
      const words = (el.dataset.words || "").split("|").filter(Boolean);
      if (!words.length) return;
      if (reduced) { el.textContent = words[0]; return; }
      let w = 0, c = 0, deleting = false;
      el.textContent = "";
      const tick = () => {
        const word = words[w];
        if (!deleting) {
          c++;
          el.textContent = word.slice(0, c);
          if (c === word.length) { deleting = true; setTimeout(tick, 1500); return; }
          setTimeout(tick, 75);
        } else {
          c--;
          el.textContent = word.slice(0, c);
          if (c === 0) { deleting = false; w = (w + 1) % words.length; setTimeout(tick, 350); return; }
          setTimeout(tick, 38);
        }
      };
      setTimeout(tick, 900);
    };

    /* ---------- 8. Counter angka ---------- */
    const startCounters = () => {
      doc.querySelectorAll("[data-count]").forEach((el, i) => {
        const target = Number(el.dataset.count) || 0;
        if (reduced) { el.textContent = target; return; }
        setTimeout(() => {
          const t0 = performance.now();
          const step = (now) => {
            const p = clamp((now - t0) / 1300, 0, 1);
            el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }, 1000 + i * 120);
      });
    };

    /* ---------- 9. Scroll reveal bertahap ---------- */
    const initReveal = () => {
      doc.querySelectorAll(".skill-grid, .contact-grid, .figma-grid, .project-panel, .about-grid").forEach(group => {
        group.querySelectorAll(":scope > .reveal").forEach((el, i) => {
          el.style.transitionDelay = (i * 100) + "ms";
        });
      });
      doc.querySelectorAll(".skill-card .pill").forEach((p, i, all) => {
        const siblings = Array.from(p.parentElement.children);
        p.style.setProperty("--i", siblings.indexOf(p));
      });

      const revealEls = doc.querySelectorAll(".reveal");
      if (!("IntersectionObserver" in window)) {
        revealEls.forEach(el => el.classList.add("in-view", "revealed"));
        doc.querySelectorAll(".timeline-item").forEach(el => el.classList.add("in-view"));
        return;
      }
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add("in-view");
          io.unobserve(el);
          if (el.matches(".skill-card, .project-card, .contact-card, .figma-card")) {
            const rawDelay = getComputedStyle(el).transitionDelay || "0s";
            const delay = (parseFloat(rawDelay) || 0) * (/ms\s*(,|$)/.test(rawDelay) ? 1 : 1000);
            setTimeout(() => {
              el.style.transitionDelay = "";
              el.classList.add("revealed");
            }, 800 + delay);
          }
        });
      }, { threshold: 0.15 });
      revealEls.forEach(el => io.observe(el));

      const tio = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) { entry.target.classList.add("in-view"); tio.unobserve(entry.target); }
        });
      }, { threshold: 0.45 });
      doc.querySelectorAll(".timeline-item").forEach(el => tio.observe(el));
    };

    /* ---------- 10. Interaksi desktop: kursor, tilt, magnet, parallax ---------- */
    if (canHover && !reduced) {
      // kursor
      const glow = doc.createElement("div");
      const ring = doc.createElement("div");
      glow.className = "cursor-glow";
      ring.className = "cursor-ring";
      body.append(glow, ring);
      let mx = window.innerWidth / 2, my = window.innerHeight / 2;
      let gx = mx, gy = my, rx = mx, ry = my, seen = false;
      window.addEventListener("mousemove", (e) => {
        mx = e.clientX; my = e.clientY;
        if (!seen) { seen = true; gx = rx = mx; gy = ry = my; body.classList.add("cursor-on"); }
        const t = e.target;
        ring.classList.toggle("active", !!(t && t.closest && t.closest("a, button, .photo-blob, #prestasi .project-card")));
      }, { passive: true });
      root.addEventListener("mouseleave", () => body.classList.remove("cursor-on"));
      root.addEventListener("mouseenter", () => { if (seen) body.classList.add("cursor-on"); });
      const loop = () => {
        gx += (mx - gx) * 0.1; gy += (my - gy) * 0.1;
        rx += (mx - rx) * 0.28; ry += (my - ry) * 0.28;
        glow.style.transform = "translate3d(" + gx + "px," + gy + "px,0)";
        ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
        requestAnimationFrame(loop);
      };
      loop();

      // tilt kartu 3D
      doc.querySelectorAll(".project-card, .skill-card, .contact-card, .figma-card").forEach(card => {
        card.addEventListener("mouseenter", () => {
          card.style.transition = "transform .12s ease-out, box-shadow .25s, background .2s";
        });
        card.addEventListener("mousemove", (e) => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = "perspective(900px) rotateX(" + (-y * 7).toFixed(2) + "deg) rotateY(" + (x * 7).toFixed(2) + "deg) translateY(-6px)";
        });
        card.addEventListener("mouseleave", () => {
          card.style.transform = "";
          card.style.transition = "";
        });
      });

      // tombol magnetik
      doc.querySelectorAll(".btn, .nav-cta, .back-top").forEach(el => {
        el.addEventListener("mousemove", (e) => {
          const r = el.getBoundingClientRect();
          const x = e.clientX - (r.left + r.width / 2);
          const y = e.clientY - (r.top + r.height / 2);
          el.style.translate = (x * 0.22).toFixed(1) + "px " + (y * 0.3).toFixed(1) + "px";
        });
        el.addEventListener("mouseleave", () => { el.style.translate = ""; });
      });

      // parallax hero
      const hero = doc.getElementById("beranda");
      const photo = doc.querySelector(".photo-blob");
      const depthEls = Array.from(doc.querySelectorAll("[data-depth]"));
      if (hero) {
        hero.addEventListener("mousemove", (e) => {
          const r = hero.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          if (photo) photo.style.transform = "perspective(900px) rotateY(" + (px * 10).toFixed(2) + "deg) rotateX(" + (-py * 10).toFixed(2) + "deg)";
          depthEls.forEach(el => {
            const d = parseFloat(el.dataset.depth) || 10;
            el.style.translate = (px * d).toFixed(1) + "px " + (py * d).toFixed(1) + "px";
          });
        });
        hero.addEventListener("mouseleave", () => {
          if (photo) photo.style.transform = "";
          depthEls.forEach(el => { el.style.translate = ""; });
        });
      }
    }

    /* ---------- 11. Confetti (klik foto profil / kartu prestasi) ---------- */
    const confetti = (x, y) => {
      const colors = ["#ff4f9a", "#ffc93c", "#d92e79", "#ffe1ef", "#201620"];
      for (let i = 0; i < 26; i++) {
        const p = doc.createElement("i");
        p.className = "confetti";
        const ang = Math.random() * Math.PI * 2;
        const dist = 70 + Math.random() * 130;
        p.style.cssText =
          "left:" + x + "px;top:" + y + "px;background:" + colors[i % colors.length] + ";" +
          "--dx:" + (Math.cos(ang) * dist).toFixed(0) + "px;" +
          "--dy:" + (Math.sin(ang) * dist - 60).toFixed(0) + "px;" +
          "--r:" + (Math.random() * 720 - 360).toFixed(0) + "deg;";
        body.appendChild(p);
        setTimeout(() => p.remove(), 1300);
      }
    };
    if (!reduced) {
      doc.querySelectorAll(".photo-blob, #prestasi .project-card").forEach(el => {
        el.addEventListener("click", (e) => confetti(e.clientX, e.clientY));
      });
    }

    /* ---------- 12. Preloader → mulai semua animasi ---------- */
    const preloader = doc.querySelector(".preloader");
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      body.classList.add("is-ready");
      if (preloader) {
        preloader.classList.add("done");
        setTimeout(() => preloader.remove(), 1200);
      }
      initReveal();
      startTyped();
      startCounters();
      moveIndicator();
    };
    const minWait = new Promise(res => setTimeout(res, reduced ? 0 : 1100));
    const loaded = new Promise(res => {
      const ready = () => {
        const f = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
        f.then(res, res);
      };
      if (doc.readyState === "complete") ready();
      else window.addEventListener("load", ready, { once: true });
    });
    Promise.all([minWait, loaded]).then(start);
    setTimeout(start, 4000); // pengaman kalau ada yang macet
  };

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init);
  else init();
})();