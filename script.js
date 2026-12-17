/**
 * AYUSH PRATAP SINGH — Ukiyo-e Samurai Portfolio Engine
 * Pure ES6+ Vanilla JavaScript (zero external dependencies)
 */

(() => {
  "use strict";

  const EMAIL_ADDRESS = "ayush.pratap.sde@gmail.com";
  const GITHUB_EVENTS_URL = "https://api.github.com/users/Ayush29th/events/public?per_page=10";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ========================================================================
     1. AUTOMATIC TIME-BASED THEME + MANUAL SESSION OVERRIDE
     ======================================================================== */
  const initRoninMode = () => {
    const root = document.documentElement;
    const toggleBtn = document.getElementById("ronin-mode-toggle");
    const labelEl = document.getElementById("ronin-label");
    const autoTagEl = document.getElementById("ronin-auto-tag");
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    const getTimeBasedTheme = () => {
      const hour = new Date().getHours();
      return hour >= 6 && hour < 18 ? "day" : "night";
    };

    let currentTheme = "day";
    let isAutoMode = true;

    const applyTheme = (theme, auto) => {
      currentTheme = theme === "night" ? "night" : "day";
      isAutoMode = Boolean(auto);
      root.setAttribute("data-theme", currentTheme);

      if (toggleBtn) {
        toggleBtn.setAttribute("aria-pressed", String(currentTheme === "night"));
      }
      if (labelEl) {
        labelEl.textContent = currentTheme === "night" ? "[ \u263E NIGHT RONIN ]" : "[ \u2600 DAY SUN ]";
      }
      if (autoTagEl) {
        autoTagEl.hidden = !isAutoMode;
      }
      if (themeMeta) {
        themeMeta.setAttribute("content", currentTheme === "night" ? "#0D1017" : "#F3E7CC");
      }

      window.dispatchEvent(new CustomEvent("ronin:modechange", { detail: { theme: currentTheme } }));
    };

    let sessionOverride = null;
    try {
      const stored = sessionStorage.getItem("userThemeOverride");
      if (stored === "day" || stored === "night") {
        sessionOverride = stored;
      }
    } catch (_) {
      sessionOverride = null;
    }

    if (sessionOverride) {
      applyTheme(sessionOverride, false);
    } else {
      applyTheme(getTimeBasedTheme(), true);
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const nextTheme = currentTheme === "day" ? "night" : "day";
        try {
          sessionStorage.setItem("userThemeOverride", nextTheme);
        } catch (_) {
          // Ignore storage restrictions
        }
        applyTheme(nextTheme, false);
      });
    }

    return {
      isNight: () => currentTheme === "night",
    };
  };

  /* ========================================================================
     2. AMBIENT SAKURA (DAY) / RISING EMBER PARTICLES (NIGHT RONIN)
     ======================================================================== */
  const initAmbientParticles = ({ isNight }) => {
    const canvas = document.getElementById("sakura-canvas");
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;

    const createParticle = (spawnEdge = false) => {
      const night = isNight();
      const isPetal = !night && Math.random() > 0.62;
      const startY = spawnEdge
        ? (night ? height + 12 + Math.random() * 40 : -12 - Math.random() * 40)
        : Math.random() * height;

      return {
        x: Math.random() * width,
        y: startY,
        size: night
          ? 1.4 + Math.random() * 2.5
          : (isPetal ? 2.8 + Math.random() * 3.2 : 1.2 + Math.random() * 2.2),
        vx: -0.35 + Math.random() * 0.7,
        vy: night ? -(0.65 + Math.random() * 1.15) : (0.35 + Math.random() * 0.75),
        swayAmp: night ? 0.35 + Math.random() * 0.5 : 0.25 + Math.random() * 0.55,
        swayFreq: 0.012 + Math.random() * 0.02,
        phase: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.025,
        alpha: 0.5 + Math.random() * 0.45,
        isPetal,
        emberHot: Math.random() > 0.5,
      };
    };

    const resetParticles = () => {
      const targetCount = Math.min(64, Math.max(26, Math.floor((width * height) / 24000)));
      particles = Array.from({ length: targetCount }, () => createParticle(false));
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      resetParticles();
    };

    const draw = () => {
      const night = isNight();
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.phase += p.swayFreq;
        p.x += p.vx + Math.sin(p.phase) * p.swayAmp;
        p.y += p.vy;
        p.angle += p.spin;

        const outOfBounds = night
          ? (p.y < -18 || p.x < -20 || p.x > width + 20)
          : (p.y > height + 18 || p.x < -20 || p.x > width + 20);

        if (outOfBounds) {
          particles[i] = createParticle(true);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        if (night) {
          const flicker = 0.72 + Math.sin(p.phase * 2.4) * 0.28;
          const alpha = Math.max(0.22, p.alpha * flicker);
          ctx.fillStyle = p.emberHot
            ? `rgba(255, 158, 44, ${alpha})`
            : `rgba(255, 77, 77, ${alpha})`;
          ctx.shadowColor = p.emberHot ? "rgba(255, 158, 44, 0.9)" : "rgba(255, 77, 77, 0.9)";
          ctx.shadowBlur = 9;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.isPetal) {
          ctx.fillStyle = `rgba(255, 253, 249, ${p.alpha})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(255, 253, 249, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    resizeCanvas();
    draw();

    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("ronin:modechange", resetParticles);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(draw);
      }
    });
  };

  /* ========================================================================
     3. 2.5D HERO PARALLAX (Distinct Scroll + Mouse Speeds per Layer)
     ======================================================================== */
  const initHeroParallax = () => {
    if (prefersReducedMotion) return;

    const hero = document.querySelector(".hero-section");
    const layers = Array.from(document.querySelectorAll(".parallax-layer"));
    if (!hero || layers.length === 0) return;

    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;
    let currentScroll = window.scrollY;
    let targetScroll = window.scrollY;
    let rafActive = false;

    const renderLayers = () => {
      currentMouseX += (targetMouseX - currentMouseX) * 0.08;
      currentMouseY += (targetMouseY - currentMouseY) * 0.08;
      currentScroll += (targetScroll - currentScroll) * 0.14;

      const clampedScroll = Math.min(hero.offsetHeight, Math.max(0, currentScroll));

      layers.forEach((layer) => {
        const mouseFactor = parseFloat(layer.dataset.mouse || "0.03");
        const scrollFactor = parseFloat(layer.dataset.scroll || "0.08");
        const mx = currentMouseX * mouseFactor * 420;
        const my = currentMouseY * mouseFactor * 240;
        const sy = clampedScroll * scrollFactor;
        layer.style.transform = `translate3d(${mx.toFixed(2)}px, ${(my + sy).toFixed(2)}px, 0)`;
      });

      const mouseDelta = Math.abs(targetMouseX - currentMouseX) + Math.abs(targetMouseY - currentMouseY);
      const scrollDelta = Math.abs(targetScroll - currentScroll);

      if (mouseDelta > 0.002 || scrollDelta > 0.25) {
        window.requestAnimationFrame(renderLayers);
      } else {
        rafActive = false;
      }
    };

    const scheduleRender = () => {
      if (!rafActive) {
        rafActive = true;
        window.requestAnimationFrame(renderLayers);
      }
    };

    hero.addEventListener(
      "mousemove",
      (event) => {
        const rect = hero.getBoundingClientRect();
        targetMouseX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        targetMouseY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        scheduleRender();
      },
      { passive: true }
    );

    hero.addEventListener("mouseleave", () => {
      targetMouseX = 0;
      targetMouseY = 0;
      scheduleRender();
    });

    window.addEventListener(
      "scroll",
      () => {
        targetScroll = window.scrollY;
        scheduleRender();
      },
      { passive: true }
    );

    renderLayers();
  };

  /* ========================================================================
     4. INTERACTIVE HANKO STAMP (Hero + Footer + APS Monogram)
     ======================================================================== */
  const initHankoStamps = () => {
    const triggers = [
      document.getElementById("hero-hanko-btn"),
      document.getElementById("footer-hanko-btn"),
      document.getElementById("footer-aps-seal-btn"),
    ].filter(Boolean);

    const imprints = [
      document.getElementById("hero-hanko-imprint"),
      document.getElementById("footer-hanko-imprint"),
    ].filter(Boolean);

    const stampAll = (clickedBtn) => {
      triggers.forEach((btn) => {
        btn.classList.remove("is-stamping");
        void btn.offsetWidth;
        if (btn === clickedBtn) {
          btn.classList.add("is-stamping");
        }
      });

      imprints.forEach((imprint) => {
        imprint.hidden = false;
        imprint.classList.remove("is-visible");
        void imprint.offsetWidth;
        imprint.classList.add("is-visible");
      });
    };

    triggers.forEach((btn) => {
      btn.addEventListener("click", () => stampAll(btn));
    });
  };

  /* ========================================================================
     5. VERTICAL INK SCROLL PROGRESS (RIGHT VIEWPORT EDGE)
     ======================================================================== */
  const initVerticalInkScroll = () => {
    const fillEl = document.getElementById("ink-scroll-fill");
    const pctEl = document.getElementById("ink-scroll-pct");
    if (!fillEl) return;

    let rafPending = false;

    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      const percent = Math.round(ratio * 100);

      fillEl.style.height = `${percent}%`;
      if (pctEl) {
        pctEl.textContent = `${String(percent).padStart(2, "0")}%`;
      }
      rafPending = false;
    };

    const schedule = () => {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
  };

  /* ========================================================================
     6. DUAL-DISCIPLINE FILTER ([ ALL ] · [ CODE // 開発 ] · [ EDITS // 映像 ])
     ======================================================================== */
  const initDisciplineFilter = () => {
    const filterButtons = Array.from(document.querySelectorAll(".disc-btn[data-filter]"));
    const plates = Array.from(document.querySelectorAll(".woodblock-plate[data-discipline]"));
    const projectsSec = document.getElementById("projects");
    const editsSec = document.getElementById("edits");

    if (filterButtons.length === 0) return;

    const applyFilter = (mode) => {
      filterButtons.forEach((btn) => {
        const active = btn.dataset.filter === mode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      if (mode === "all") {
        if (projectsSec) projectsSec.classList.remove("is-filtered-out");
        if (editsSec) editsSec.classList.remove("is-filtered-out");
        plates.forEach((plate) => plate.classList.remove("is-filtered-out"));
      } else if (mode === "code") {
        if (projectsSec) projectsSec.classList.remove("is-filtered-out");
        if (editsSec) editsSec.classList.add("is-filtered-out");
        plates.forEach((plate) => {
          plate.classList.toggle("is-filtered-out", plate.dataset.discipline !== "code");
        });
      } else if (mode === "edits") {
        if (projectsSec) projectsSec.classList.remove("is-filtered-out");
        if (editsSec) editsSec.classList.remove("is-filtered-out");
        plates.forEach((plate) => {
          plate.classList.toggle("is-filtered-out", plate.dataset.discipline !== "edits");
        });
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
    });

    // Ensure section links from nav/cards always reveal their target
    document.querySelectorAll('a[href="#edits"], a[href="#projects"]').forEach((anchor) => {
      anchor.addEventListener("click", () => {
        const href = anchor.getAttribute("href");
        if (href === "#edits" && editsSec && editsSec.classList.contains("is-filtered-out")) {
          applyFilter("all");
        } else if (href === "#projects" && projectsSec && projectsSec.classList.contains("is-filtered-out")) {
          applyFilter("all");
        }
      });
    });
  };

  /* ========================================================================
     7. LIVE GITHUB ACTIVITY FEED (@Ayush29th) WITH FALLBACK DATA
     ======================================================================== */
  const initGitHubFeed = () => {
    const listEl = document.getElementById("github-feed-list");
    if (!listEl) return;

    const FALLBACK_EVENTS = [
      { type: "PUSH", text: "Ayush29th/Portfolio — Ukiyo-e Samurai UI & SVG architecture", time: "RECENT" },
      { type: "PUSH", text: "Ayush29th/Full-Stack-Web-App — Express REST API & auth routes", time: "RECENT" },
      { type: "CREATE", text: "Ayush29th/Web-Dev-Utilities — Modular vanilla ES6+ DOM tools", time: "RECENT" },
    ];

    const formatAgo = (iso) => {
      const diffMs = Date.now() - new Date(iso).getTime();
      const mins = Math.max(1, Math.floor(diffMs / 60000));
      if (mins < 60) return `${mins}m ago`;
      const hrs = Math.floor(mins / 60);
      if (hrs < 24) return `${hrs}h ago`;
      const days = Math.floor(hrs / 24);
      return `${days}d ago`;
    };

    const sanitizeRepoPath = (raw) => {
      const candidate = typeof raw === "string" ? raw.trim() : "";
      return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(candidate) ? candidate : "Ayush29th";
    };

    const describeEvent = (ev) => {
      const rawRepo = ev.repo && ev.repo.name ? String(ev.repo.name) : "Ayush29th/repo";
      const safeRepoPath = sanitizeRepoPath(rawRepo);
      const repoUrl = `https://github.com/${safeRepoPath}`;
      const type = ev.type ? String(ev.type) : "EVENT";

      if (type === "PushEvent") {
        const commits = ev.payload && Array.isArray(ev.payload.commits) ? ev.payload.commits : [];
        const msg = commits.length > 0 ? String(commits[commits.length - 1].message).split("\n")[0] : "Pushed updates";
        return {
          badge: "PUSH",
          text: `${rawRepo} — ${msg}`,
          time: formatAgo(ev.created_at),
          url: repoUrl,
        };
      }

      if (type === "CreateEvent") {
        const refType = (ev.payload && ev.payload.ref_type ? String(ev.payload.ref_type) : "repository");
        return {
          badge: "CREATE",
          text: `${rawRepo} — Created ${refType}`,
          time: formatAgo(ev.created_at),
          url: repoUrl,
        };
      }

      return {
        badge: type.replace("Event", "").toUpperCase(),
        text: `${rawRepo} — Public repository activity`,
        time: formatAgo(ev.created_at),
        url: repoUrl,
      };
    };

    const renderItems = (items) => {
      listEl.replaceChildren();
      items.forEach((item) => {
        const li = document.createElement("li");
        li.className = "gh-feed-item";

        const badge = document.createElement("span");
        badge.className = "gh-badge";
        badge.textContent = `[${item.badge || item.type}]`;

        const textEl = item.url ? document.createElement("a") : document.createElement("span");
        textEl.className = "gh-repo";
        textEl.textContent = item.text;
        if (item.url) {
          textEl.href = item.url;
          textEl.target = "_blank";
          textEl.rel = "noopener noreferrer";
        }

        const timeEl = document.createElement("span");
        timeEl.className = "gh-time";
        timeEl.textContent = item.time;

        li.append(badge, textEl, timeEl);
        listEl.appendChild(li);
      });
    };

    fetch(GITHUB_EVENTS_URL, { headers: { Accept: "application/vnd.github+json" } })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((events) => {
        if (!Array.isArray(events) || events.length === 0) {
          renderItems(FALLBACK_EVENTS);
          return;
        }
        const topThree = events.slice(0, 3).map(describeEvent);
        renderItems(topThree);
      })
      .catch(() => {
        renderItems(FALLBACK_EVENTS);
      });
  };

  /* ========================================================================
     8. DARK-INK CINEMA LIGHTBOX & HOVER VIDEO PREVIEW
     ======================================================================== */
  const initCinemaAndReels = () => {
    const cards = Array.from(document.querySelectorAll(".torii-reel-card"));
    const lightbox = document.getElementById("cinema-lightbox");
    const closeBtn = document.getElementById("cinema-close");
    const titleEl = document.getElementById("cinema-title");
    const subEl = document.getElementById("cinema-sub");
    const videoEl = document.getElementById("cinema-video");
    const fallbackEl = document.getElementById("cinema-fallback");
    const fallbackSrcEl = document.getElementById("cinema-fallback-src");
    const aspectBadge = document.getElementById("cinema-aspect-badge");
    const tagsEl = document.getElementById("cinema-tags");

    let lastFocused = null;

    const closeLightbox = () => {
      if (!lightbox || lightbox.hidden) return;
      lightbox.hidden = true;
      if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute("src");
        videoEl.load();
      }
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    };

    const openLightbox = (card) => {
      if (!lightbox || !videoEl) return;

      lastFocused = document.activeElement;
      const title = card.dataset.reelTitle || "REEL SHOWCASE";
      const sub = card.dataset.reelSub || "";
      const src = card.dataset.reelSrc || "";
      const tags = (card.dataset.reelTags || "").split(",").map((t) => t.trim()).filter(Boolean);

      if (titleEl) titleEl.textContent = title;
      if (subEl) subEl.textContent = sub;
      if (aspectBadge) aspectBadge.textContent = "DETECTING RATIO...";

      if (tagsEl) {
        tagsEl.replaceChildren();
        tags.forEach((tag) => {
          const li = document.createElement("li");
          li.textContent = tag;
          tagsEl.appendChild(li);
        });
      }

      if (fallbackEl) fallbackEl.hidden = true;
      videoEl.hidden = false;
      videoEl.src = src;

      lightbox.hidden = false;
      if (closeBtn) closeBtn.focus();

      const p = videoEl.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    };

    if (videoEl) {
      videoEl.addEventListener("loadedmetadata", () => {
        if (!aspectBadge) return;
        const isVertical = videoEl.videoHeight > videoEl.videoWidth;
        aspectBadge.textContent = isVertical ? "9:16 // VERTICAL REEL" : "16:9 // WIDESCREEN";
      });

      videoEl.addEventListener("error", () => {
        videoEl.hidden = true;
        if (fallbackEl) fallbackEl.hidden = false;
        if (fallbackSrcEl) fallbackSrcEl.textContent = videoEl.getAttribute("src") || "";
        if (aspectBadge) aspectBadge.textContent = "SLOT STANDBY // MP4 READY";
      });
    }

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (lightbox) {
      lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) closeLightbox();
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && lightbox && !lightbox.hidden) {
        closeLightbox();
      }
    });

    cards.forEach((card) => {
      const frame = card.querySelector(".reel-frame");
      const previewVideo = card.querySelector(".reel-video");
      const overlay = card.querySelector(".reel-overlay");
      let hasError = false;

      if (previewVideo) {
        previewVideo.addEventListener("error", () => {
          hasError = true;
          card.classList.add("has-video-error");
          if (overlay) overlay.textContent = "CLICK TO INSPECT // SLOT";
        });
      }

      if (frame && previewVideo) {
        frame.addEventListener("mouseenter", () => {
          if (hasError) return;
          const p = previewVideo.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        });

        frame.addEventListener("mouseleave", () => {
          if (hasError) return;
          previewVideo.pause();
        });
      }

      card.addEventListener("click", () => openLightbox(card));
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openLightbox(card);
        }
      });
    });
  };

  /* ========================================================================
     9. SMOOTH SCROLLSPY & MOBILE NAVIGATION DRAWER
     ======================================================================== */
  const initScrollSpyAndNav = () => {
    const navLinks = Array.from(document.querySelectorAll(".nav-item[data-nav]"));
    const mobLinks = Array.from(document.querySelectorAll(".mob-link"));
    const burger = document.getElementById("nav-burger");
    const drawer = document.getElementById("mobile-drawer");

    const sections = [
      { id: "home", el: document.getElementById("home") },
      { id: "skills", el: document.getElementById("skills") },
      { id: "projects", el: document.getElementById("projects") },
      { id: "edits", el: document.getElementById("edits") },
      { id: "contact", el: document.getElementById("contact") },
    ].filter((s) => Boolean(s.el));

    const setActiveNav = (activeId) => {
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.nav === activeId);
      });
    };

    const updateActiveOnScroll = () => {
      const scrollMarker = window.scrollY + window.innerHeight * 0.34;
      let currentId = "home";

      for (let i = 0; i < sections.length; i += 1) {
        const { id, el } = sections[i];
        if (!el.classList.contains("is-filtered-out") && scrollMarker >= el.offsetTop) {
          currentId = id;
        }
      }

      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        currentId = "contact";
      }

      setActiveNav(currentId);
    };

    let scrollRaf = false;
    window.addEventListener(
      "scroll",
      () => {
        if (!scrollRaf) {
          scrollRaf = true;
          window.requestAnimationFrame(() => {
            updateActiveOnScroll();
            scrollRaf = false;
          });
        }
      },
      { passive: true }
    );

    updateActiveOnScroll();

    if (burger && drawer) {
      const closeDrawer = () => {
        drawer.hidden = true;
        burger.setAttribute("aria-expanded", "false");
      };

      burger.addEventListener("click", () => {
        const willOpen = drawer.hidden;
        drawer.hidden = !willOpen;
        burger.setAttribute("aria-expanded", String(willOpen));
      });

      mobLinks.forEach((link) => link.addEventListener("click", closeDrawer));

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !drawer.hidden) {
          closeDrawer();
        }
      });
    }
  };

  /* ========================================================================
     10. CLICK-TO-COPY EMAIL & TOAST NOTIFICATION
     ======================================================================== */
  const initContactCopy = () => {
    const copyBtn = document.getElementById("copy-email-btn");
    const toast = document.getElementById("toast-seal");

    let timer = null;

    const showToast = (msg) => {
      if (!toast) return;
      toast.textContent = msg;
      toast.hidden = false;
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        toast.hidden = true;
      }, 2400);
    };

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const email = copyBtn.dataset.email || EMAIL_ADDRESS;
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(email);
          } else {
            const temp = document.createElement("textarea");
            temp.value = email;
            temp.setAttribute("readonly", "");
            temp.style.position = "fixed";
            temp.style.left = "-9999px";
            document.body.appendChild(temp);
            temp.select();
            document.execCommand("copy");
            document.body.removeChild(temp);
          }
          showToast(`COPIED TO CLIPBOARD \u2022 ${email}`);
        } catch (_) {
          showToast(`EMAIL \u2022 ${email}`);
        }
      });
    }
  };

  /* ========================================================================
     BOOT
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    const roninApi = initRoninMode();
    initAmbientParticles(roninApi);
    initHeroParallax();
    initHankoStamps();
    initVerticalInkScroll();
    initDisciplineFilter();
    initGitHubFeed();
    initCinemaAndReels();
    initScrollSpyAndNav();
    initContactCopy();
  });
})();
