/**
 * Portfolio Rendering & 3D / Floating Cursor Interactions
 * Reads content from window.PORTFOLIO_DATA (data/portfolio-data.js)
 */

(function () {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === "string") el.textContent = text;
    return el;
  }

  function createSvgIcon(paths, size = 18) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    paths.forEach((def) => {
      const node = document.createElementNS(svgNS, def.tag);
      Object.entries(def.attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
      svg.appendChild(node);
    });
    return svg;
  }

  function prefersReducedMotion() {
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function renderMediaSlot(container, imageConfig, isPortrait = false) {
    if (!container) return;
    container.textContent = "";

    const placeholder = createEl("div", "media-placeholder");
    const icon = isPortrait
      ? createSvgIcon(
          [
            { tag: "path", attrs: { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" } },
            { tag: "circle", attrs: { cx: "12", cy: "7", r: "4" } }
          ],
          32
        )
      : createSvgIcon(
          [
            { tag: "rect", attrs: { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2" } },
            { tag: "circle", attrs: { cx: "9", cy: "9", r: "2" } },
            { tag: "path", attrs: { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" } }
          ],
          30
        );

    const title = createEl("p", "placeholder-title", imageConfig.placeholderTitle || "Image Placeholder");
    const hint = createEl("p", "placeholder-hint", imageConfig.placeholderHint || "");
    placeholder.append(icon, title, hint);
    container.appendChild(placeholder);

    if (imageConfig.src) {
      const img = document.createElement("img");
      img.alt = imageConfig.alt || "";
      img.loading = "eager";
      img.className = imageConfig.fit === "contain" ? "media-img is-contain is-loading" : "media-img is-loading";

      img.addEventListener("load", () => {
        placeholder.hidden = true;
        img.classList.remove("is-loading");
      });

      img.addEventListener("error", () => {
        img.remove();
        placeholder.hidden = false;
      });

      img.src = imageConfig.src;
      if (img.complete && img.naturalWidth > 0) {
        placeholder.hidden = true;
        img.classList.remove("is-loading");
      }
      container.appendChild(img);
    }
  }

  /* ----------------------------------------------------------------------
     Section Renderers
     ---------------------------------------------------------------------- */
  function renderHero() {
    document.title = data.meta.siteTitle;
    const brandMark = document.getElementById("brand-mark");
    if (brandMark) brandMark.textContent = data.meta.brandInitials.slice(0, 1);

    document.getElementById("footer-copy").textContent = data.meta.footerNote;
    const heroNameEl = document.getElementById("hero-name");
    if (heroNameEl) heroNameEl.textContent = data.hero.name;
    document.getElementById("hero-role").textContent = data.hero.role;
    document.getElementById("hero-intro").textContent = data.hero.intro;
    document.getElementById("hero-location").textContent = data.hero.location.toUpperCase();

    const primaryCta = document.getElementById("hero-primary-cta");
    const primaryLabel = document.getElementById("hero-primary-label");
    if (primaryLabel) primaryLabel.textContent = data.hero.primaryCta.label;
    primaryCta.href = data.hero.primaryCta.href;

    const secondaryCta = document.getElementById("hero-secondary-cta");
    const secondaryLabel = document.getElementById("hero-secondary-label");
    if (secondaryLabel) secondaryLabel.textContent = data.hero.secondaryCta.label;
    secondaryCta.href = data.hero.secondaryCta.href;

    const vfxEl = document.getElementById("page-vfx-bg");
    if (vfxEl && data.hero.vfxBackground) {
      vfxEl.style.backgroundImage = `url("${data.hero.vfxBackground}")`;
    }

    const glassLogoEl = document.getElementById("hero-glass-logo-img");
    if (glassLogoEl && data.hero.glassLogo) {
      glassLogoEl.src = data.hero.glassLogo;
    }

    const socialLinksContainer = document.getElementById("hero-social-links");
    if (socialLinksContainer && data.contact && Array.isArray(data.contact.profiles)) {
      socialLinksContainer.textContent = "";
      const seenUrls = new Set();
      data.contact.profiles.forEach((profile) => {
        const url = profile.url && profile.url.trim();
        if (!url || seenUrls.has(url)) return;
        seenUrls.add(url);
        const link = createEl("a", "", `${profile.platform} ↗`);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        socialLinksContainer.appendChild(link);
      });
    }

    renderMediaSlot(document.getElementById("hero-portrait-slot"), data.hero.portrait, true);
  }

  function renderProjects() {
    document.getElementById("projects-subheading").textContent = data.projects.subheading;

    const grid = document.getElementById("projects-grid");
    grid.textContent = "";

    data.projects.items.forEach((project, idx) => {
      const card = createEl("article", "card project-card figma-hover tilt-card reveal");

      const media = createEl("div", "project-media");
      renderMediaSlot(media, project.image, false);
      card.appendChild(media);

      const body = createEl("div", "project-body");
      const topMeta = createEl("div", "project-top-meta");
      const techLabel = createEl("span", "project-tech-label");
      techLabel.append(
        createSvgIcon(
          [
            { tag: "polyline", attrs: { points: "16 18 22 12 16 6" } },
            { tag: "polyline", attrs: { points: "8 6 2 12 8 18" } }
          ],
          12
        ),
        createEl("span", "", project.technologies.join(" · "))
      );
      topMeta.append(
        createEl("span", "project-index", String(idx + 1).padStart(2, "0")),
        techLabel
      );
      body.appendChild(topMeta);
      body.appendChild(createEl("h3", "project-title", project.title));

      if (project.description && project.description.trim()) {
        body.appendChild(createEl("p", "project-desc", project.description.trim()));
      } else {
        body.appendChild(
          createEl("p", "editable-placeholder-box", project.descriptionPlaceholder)
        );
      }

      const techWrap = createEl("div");
      const techList = createEl("ul", "tag-list");
      project.technologies.forEach((tech) => {
        techList.appendChild(createEl("li", "tag tag-accent", tech));
      });
      techWrap.appendChild(techList);
      if (project.additionalTechPlaceholder) {
        techWrap.appendChild(createEl("p", "project-tech-note", project.additionalTechPlaceholder));
      }
      body.appendChild(techWrap);

      const actions = createEl("div", "project-actions");
      if (project.links.repoUrl && project.links.repoUrl.trim()) {
        const repoLink = createEl("a", "btn btn-vermilion btn-sm");
        repoLink.append(
          createSvgIcon(
            [
              { tag: "line", attrs: { x1: "6", y1: "3", x2: "6", y2: "15" } },
              { tag: "circle", attrs: { cx: "18", cy: "6", r: "3" } },
              { tag: "circle", attrs: { cx: "6", cy: "18", r: "3" } },
              { tag: "path", attrs: { d: "M18 9a9 9 0 0 1-9 9" } }
            ],
            12
          ),
          createEl("span", "", `${project.links.repoLabel} >`)
        );
        repoLink.href = project.links.repoUrl.trim();
        repoLink.target = "_blank";
        repoLink.rel = "noopener noreferrer";
        actions.appendChild(repoLink);
      } else {
        const repoPlaceholder = createEl(
          "span",
          "btn btn-sm btn-disabled",
          `${project.links.repoLabel} (Add URL)`
        );
        repoPlaceholder.setAttribute("aria-disabled", "true");
        actions.appendChild(repoPlaceholder);
      }

      if (project.links.demoUrl && project.links.demoUrl.trim()) {
        const demoLink = createEl("a", "btn btn-ghost-line btn-sm", `${project.links.demoLabel || "Live Demo"} >`);
        demoLink.href = project.links.demoUrl.trim();
        demoLink.target = "_blank";
        demoLink.rel = "noopener noreferrer";
        actions.appendChild(demoLink);
      }

      body.appendChild(actions);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function renderExperienceAndEducation() {
    document.getElementById("experience-subheading").textContent =
      `${data.experience.subheading} B.Tech CSE CGPA 7.7 at Mohan Babu University.`;

    const list = document.getElementById("experience-list");
    list.textContent = "";

    data.experience.items.forEach((exp) => {
      const card = createEl("article", "card experience-card figma-hover reveal");

      const top = createEl("div", "experience-top");
      const titleGroup = createEl("div");
      titleGroup.append(
        createEl("h3", "experience-role", exp.role),
        createEl("p", "experience-org", exp.organization)
      );
      top.append(titleGroup, createEl("span", "period-badge", exp.period));
      card.appendChild(top);

      const bullets = createEl("ul", "experience-bullets");
      exp.bullets.forEach((point) => {
        bullets.appendChild(createEl("li", "", point));
      });
      card.appendChild(bullets);

      if (exp.technologies && exp.technologies.length) {
        const techList = createEl("ul", "tag-list");
        exp.technologies.forEach((tech) => {
          techList.appendChild(createEl("li", "tag", tech));
        });
        card.appendChild(techList);
      }
      list.appendChild(card);
    });

    const eduGrid = document.getElementById("education-grid");
    eduGrid.textContent = "";

    data.education.items.forEach((edu) => {
      const card = createEl("article", "card education-card figma-hover tilt-card reveal");

      const media = createEl("div", "education-media");
      renderMediaSlot(media, edu.image, false);
      card.appendChild(media);

      const body = createEl("div", "education-body");
      body.append(
        createEl("h3", "education-institution", edu.institution),
        createEl("p", "education-program", edu.program)
      );

      const footer = createEl("div", "education-footer");
      footer.append(
        createEl("span", "education-period", edu.period),
        createEl("span", "education-score", `${edu.scoreLabel}: ${edu.scoreValue}`)
      );

      body.appendChild(footer);
      card.appendChild(body);
      eduGrid.appendChild(card);
    });
  }

  function renderAboutSkillsCerts() {
    const copyContainer = document.getElementById("about-paragraphs");
    copyContainer.textContent = "";
    data.about.paragraphs.forEach((text) => {
      copyContainer.appendChild(createEl("p", "", text));
    });

    const skillsGrid = document.getElementById("skills-grid");
    skillsGrid.textContent = "";
    data.skills.categories.forEach((category) => {
      const row = createEl("div", "skill-spec-row");
      row.append(
        createEl("span", "skill-spec-key", category.title),
        createEl("span", "skill-spec-val", category.items.join(", "))
      );
      skillsGrid.appendChild(row);
    });

    document.getElementById("certifications-heading").textContent =
      data.certifications.heading.toUpperCase();
    const certsGrid = document.getElementById("certifications-grid");
    certsGrid.textContent = "";
    data.certifications.items.forEach((cert) => {
      const card = createEl("article", "card cert-card figma-hover");
      card.append(
        createEl("h4", "cert-title", cert.title),
        createEl("span", "cert-issuer", cert.issuer)
      );
      certsGrid.appendChild(card);
    });
  }

  function renderContactAndFooter() {
    document.getElementById("contact-subheading").textContent = data.contact.subheading;
    document.getElementById("form-recipient-email").textContent = data.contact.email;

    const emailCta = document.getElementById("contact-email-cta");
    if (emailCta) emailCta.href = `mailto:${data.contact.email}`;

    const copyBtn = document.getElementById("copy-email-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => copyText(data.contact.email, "Email copied"));
    }

    const container = document.getElementById("contact-details");
    container.textContent = "";

    // Email row
    const emailRow = createEl("div", "contact-row-item figma-hover");
    const emailInfo = createEl("div");
    const emailLink = createEl("a", "contact-value contact-link", data.contact.email);
    emailLink.href = `mailto:${data.contact.email}`;
    emailInfo.append(createEl("span", "contact-label", "Email"), emailLink);
    emailRow.appendChild(emailInfo);
    container.appendChild(emailRow);

    // Phone row
    const phoneRow = createEl("div", "contact-row-item figma-hover");
    const phoneInfo = createEl("div");
    const phoneLink = createEl("a", "contact-value contact-link", data.contact.phone);
    phoneLink.href = data.contact.phoneHref;
    phoneInfo.append(createEl("span", "contact-label", "Phone"), phoneLink);
    const copyPhone = createEl("button", "btn btn-ghost-line btn-sm", "Copy");
    copyPhone.type = "button";
    copyPhone.addEventListener("click", () => copyText(data.contact.phone, "Phone copied"));
    phoneRow.append(phoneInfo, copyPhone);
    container.appendChild(phoneRow);

    // Location row
    const locRow = createEl("div", "contact-row-item");
    const locInfo = createEl("div");
    locInfo.append(
      createEl("span", "contact-label", "Location"),
      createEl("span", "contact-value", data.contact.location)
    );
    locRow.appendChild(locInfo);
    container.appendChild(locRow);

    // Unique active profiles + editable slots
    const seenUrls = new Set();
    data.contact.profiles.forEach((profile) => {
      const url = profile.url && profile.url.trim();
      if (url && seenUrls.has(url)) return;
      if (url) seenUrls.add(url);

      const row = createEl("div", "contact-row-item figma-hover");
      const info = createEl("div");
      info.appendChild(createEl("span", "contact-label", profile.platform));

      if (url) {
        const link = createEl("a", "contact-value contact-link", "Open Profile ↗");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        info.appendChild(link);
      } else {
        info.appendChild(createEl("span", "contact-value", profile.placeholderText));
      }
      row.appendChild(info);
      container.appendChild(row);
    });

    // Recently updated standing portrait in Footer & mini footer bar
    renderMediaSlot(document.getElementById("footer-portrait-slot"), data.hero.portrait, true);
    renderMediaSlot(document.getElementById("footer-mini-portrait"), data.hero.portrait, true);
  }

  /* ----------------------------------------------------------------------
     Toast & Clipboard
     ---------------------------------------------------------------------- */
  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  function copyText(value, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(value)
        .then(() => showToast(successMsg))
        .catch(() => fallbackCopy(value, successMsg));
    } else {
      fallbackCopy(value, successMsg);
    }
  }

  function fallbackCopy(value, successMsg) {
    const input = document.createElement("input");
    input.value = value;
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      showToast("Copy unavailable in this browser");
    }
    input.remove();
  }

  /* ----------------------------------------------------------------------
     Theme, Mobile Nav, Scroll Spy, Scroll Progress & Reveal
     ---------------------------------------------------------------------- */
  function initTheme() {
    const toggle = document.getElementById("theme-toggle");
    const saved = localStorage.getItem("portfolio-theme");
    const initialTheme = saved || "dark";

    applyTheme(initialTheme);

    toggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem("portfolio-theme", next);
    });

    function applyTheme(theme) {
      if (theme === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
        toggle.setAttribute("aria-pressed", "true");
      } else {
        document.documentElement.removeAttribute("data-theme");
        toggle.setAttribute("aria-pressed", "false");
      }
    }
  }

  function initMobileNav() {
    const btn = document.getElementById("mobile-menu-toggle");
    const drawer = document.getElementById("mobile-nav");
    const links = drawer.querySelectorAll("a");

    function setOpen(open) {
      drawer.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    }

    btn.addEventListener("click", () => setOpen(drawer.hidden));
    links.forEach((link) => link.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !drawer.hidden) {
        setOpen(false);
        btn.focus();
      }
    });
  }

  function initScrollSpy() {
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const navLinks = Array.from(document.querySelectorAll(".nav-link, .mobile-nav-link"));
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  function initScrollProgress() {
    const bar = document.getElementById("scroll-progress");
    if (!bar) return;

    function update() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      bar.style.width = `${pct}%`;
    }

    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function initRevealAnimations() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  function initContactForm() {
    const form = document.getElementById("contact-form");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("sender-name").value.trim();
      const subject = document.getElementById("email-subject").value.trim();
      const message = document.getElementById("email-message").value.trim();

      const body = `Hi Venkat,\n\n${message}\n\nRegards,\n${name}`;
      const mailtoUrl =
        `mailto:${encodeURIComponent(data.contact.email)}` +
        `?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;

      window.location.href = mailtoUrl;
      showToast("Opening your email app...");
    });
  }

  /* ----------------------------------------------------------------------
     Kinetic Text, 3D Tilt & Parallax, 3D Orbital Canvas, Floating Cursors
     ---------------------------------------------------------------------- */
  function initLetterReveal() {
    const titleEl = document.getElementById("hero-name") || document.getElementById("hero-role");
    if (!titleEl || prefersReducedMotion()) return;
    const text = titleEl.textContent || "";
    if (!text.trim()) return;

    titleEl.setAttribute("aria-label", text);
    titleEl.textContent = "";

    const words = text.split(" ");
    let charIdx = 0;
    words.forEach((word, wIdx) => {
      const wordSpan = createEl("span", "word-wrap");
      for (const ch of word) {
        const charSpan = createEl("span", "char-reveal", ch);
        charSpan.style.animationDelay = `${Math.min(charIdx * 20, 560)}ms`;
        wordSpan.appendChild(charSpan);
        charIdx += 1;
      }
      titleEl.appendChild(wordSpan);
      if (wIdx < words.length - 1) {
        titleEl.appendChild(document.createTextNode(" "));
      }
    });
  }

  function initPointerAnd3DEffects() {
    if (prefersReducedMotion()) return;

    const spotlight = document.getElementById("cursor-spotlight");
    const ring = document.getElementById("custom-pointer-ring");
    const stage = document.getElementById("hero-3d-stage");
    const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
    const tiltCards = Array.from(document.querySelectorAll(".tilt-card"));

    let targetX = window.innerWidth * 0.5 || 500;
    let targetY = window.innerHeight * 0.35 || 300;
    let ringX = targetX;
    let ringY = targetY;
    let pointerActive = false;

    window.addEventListener(
      "pointermove",
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        pointerActive = true;
        if (ring) ring.classList.add("is-active");

        if (spotlight) {
          spotlight.style.setProperty("--mx", `${e.clientX}px`);
          spotlight.style.setProperty("--my", `${e.clientY}px`);
        }

        const nx = (e.clientX / (window.innerWidth || 1280) - 0.5) * 2;
        const ny = (e.clientY / (window.innerHeight || 800) - 0.5) * 2;

        if (stage) {
          stage.style.transform = `perspective(1100px) rotateY(${(nx * 11).toFixed(2)}deg) rotateX(${(-ny * 8).toFixed(2)}deg)`;
        }

        parallaxEls.forEach((el) => {
          const speed = Number(el.getAttribute("data-parallax")) || 0.04;
          const tx = (-nx * speed * 420).toFixed(1);
          const ty = (-ny * speed * 260).toFixed(1);
          el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        });
      },
      { passive: true }
    );

    // 3D tilt per card
    tiltCards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        if (typeof card.getBoundingClientRect !== "function") return;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -7;
        const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });

    // Enlarge custom ring on interactive targets
    const interactiveEls = document.querySelectorAll("a, button, input, .figma-hover");
    interactiveEls.forEach((el) => {
      el.addEventListener("pointerenter", () => ring && ring.classList.add("is-hovering"));
      el.addEventListener("pointerleave", () => ring && ring.classList.remove("is-hovering"));
    });

    function animateRing() {
      if (ring && pointerActive) {
        ringX += (targetX - ringX) * 0.2;
        ringY += (targetY - ringY) * 0.2;
        ring.style.transform = `translate3d(${(ringX - 15).toFixed(1)}px, ${(ringY - 15).toFixed(1)}px, 0)`;
      }
      window.requestAnimationFrame(animateRing);
    }

    window.requestAnimationFrame(animateRing);
  }

  function initHero3DCanvas() {
    const canvas = document.getElementById("hero-3d-canvas");
    if (!canvas || typeof canvas.getContext !== "function" || prefersReducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const points = [];
    const totalPoints = 44;

    for (let i = 0; i < totalPoints; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / totalPoints);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      points.push({
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.sin(phi) * Math.sin(theta),
        z: Math.cos(phi)
      });
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(260, rect.width || 380);
      height = Math.max(320, rect.height || 460);
      canvas.width = width;
      canvas.height = height;
    }

    resize();
    window.addEventListener("resize", resize);

    let angle = 0;
    function draw() {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.46;
      const radius = Math.min(width, height) * 0.42;

      angle += 0.005;
      const cosY = Math.cos(angle);
      const sinY = Math.sin(angle);
      const cosX = Math.cos(0.32);
      const sinX = Math.sin(0.32);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.26);
      ctx.strokeStyle = "rgba(200, 184, 158, 0.34)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.12, radius * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(0.62);
      ctx.strokeStyle = "rgba(250, 245, 236, 0.16)";
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.04, radius * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      points.forEach((p, idx) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;
        const scale = 1.8 / (2.8 - z2);
        const sx = cx + x1 * radius * scale;
        const sy = cy + y2 * radius * scale;
        const alpha = Math.max(0.16, Math.min(0.88, (z2 + 1.2) * 0.4));

        ctx.fillStyle = idx % 2 === 0
          ? `rgba(200, 184, 158, ${alpha.toFixed(2)})`
          : `rgba(250, 245, 236, ${(alpha * 0.78).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, z2 > 0 ? 2.4 : 1.4, 0, Math.PI * 2);
        ctx.fill();
      });

      window.requestAnimationFrame(draw);
    }

    window.requestAnimationFrame(draw);
  }

  function initFloatingCursors() {
    const layer = document.getElementById("floating-cursors-layer");
    const toggleBtn = document.getElementById("toggle-cursors-btn");
    const statusLabel = document.getElementById("dock-count-label");
    if (!layer) return;

    const cursorSpecs = [
      { label: "Java", color: "#d8c8ae", icon: "code" },
      { label: "SQL", color: "#9db4d8", icon: "db" },
      { label: "HTML", color: "#e0c097", icon: "code" },
      { label: "CSS", color: "#8fa8d6", icon: "layers" },
      { label: "JavaScript", color: "#f3e5cb", icon: "zap" },
      { label: "PostgreSQL", color: "#b6c4e2", icon: "db" },
      { label: "VS Code", color: "#cbb799", icon: "terminal" },
      { label: "React.js", color: "#a5bddf", icon: "layers" },
      { label: "Node.js", color: "#c2cfb8", icon: "terminal" },
      { label: "MongoDB", color: "#b5c9b8", icon: "db" },
      { label: "Git", color: "#dfc4b2", icon: "git" },
      { label: "Python", color: "#f6efe2", icon: "code" }
    ];

    const iconMap = {
      code: [
        { tag: "polyline", attrs: { points: "16 18 22 12 16 6" } },
        { tag: "polyline", attrs: { points: "8 6 2 12 8 18" } }
      ],
      db: [
        { tag: "ellipse", attrs: { cx: "12", cy: "5", rx: "9", ry: "3" } },
        { tag: "path", attrs: { d: "M3 5v14a9 3 0 0 0 18 0V5" } }
      ],
      terminal: [
        { tag: "polyline", attrs: { points: "4 17 10 11 4 5" } },
        { tag: "line", attrs: { x1: "12", y1: "19", x2: "20", y2: "19" } }
      ],
      git: [
        { tag: "line", attrs: { x1: "6", y1: "3", x2: "6", y2: "15" } },
        { tag: "circle", attrs: { cx: "18", cy: "6", r: "3" } },
        { tag: "circle", attrs: { cx: "6", cy: "18", r: "3" } },
        { tag: "path", attrs: { d: "M18 9a9 9 0 0 1-9 9" } }
      ],
      layers: [
        { tag: "polygon", attrs: { points: "12 2 2 7 12 12 22 7 12 2" } },
        { tag: "polyline", attrs: { points: "2 17 12 22 22 17" } }
      ],
      zap: [{ tag: "polygon", attrs: { points: "13 2 3 14 12 14 11 22 21 10 12 10 13 2" } }]
    };

    const svgNS = "http://www.w3.org/2000/svg";
    const agents = cursorSpecs.map((spec, idx) => {
      const node = createEl("div", "floating-cursor-node");

      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("class", "floating-cursor-arrow");
      svg.setAttribute("viewBox", "0 0 18 18");
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", "M2 2 L15 7.5 L9.2 9.8 L7 15.5 Z");
      path.setAttribute("fill", spec.color);
      path.setAttribute("stroke", "#08080a");
      path.setAttribute("stroke-width", "1.4");
      svg.appendChild(path);

      const tag = createEl("span", "floating-cursor-tag");
      tag.style.backgroundColor = spec.color;
      const smallIcon = createSvgIcon(iconMap[spec.icon] || iconMap.code, 10);
      smallIcon.setAttribute("class", "floating-cursor-icon");
      tag.append(smallIcon, createEl("span", "", spec.label));

      node.append(svg, tag);
      layer.appendChild(node);

      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      return {
        el: node,
        x: ((idx * 137) % Math.max(300, vw - 120)) + 40,
        y: ((idx * 97) % Math.max(240, vh - 120)) + 50,
        vx: (idx % 2 === 0 ? 1 : -1) * (0.35 + (idx % 4) * 0.14),
        vy: (idx % 3 === 0 ? 1 : -1) * (0.28 + (idx % 3) * 0.12),
        phase: idx * 0.7
      };
    });

    let enabled = !prefersReducedMotion();
    let mouse = { x: -999, y: -999 };

    window.addEventListener(
      "pointermove",
      (e) => {
        mouse = { x: e.clientX, y: e.clientY };
      },
      { passive: true }
    );

    if (toggleBtn) {
      const syncUi = () => {
        toggleBtn.textContent = enabled ? "CURSORS ON" : "CURSORS OFF";
        toggleBtn.setAttribute("aria-pressed", String(enabled));
        layer.classList.toggle("is-paused", !enabled);
        if (statusLabel) {
          statusLabel.textContent = enabled
            ? `${cursorSpecs.length} CURSORS LIVE`
            : "CURSORS PAUSED";
        }
      };
      syncUi();
      toggleBtn.addEventListener("click", () => {
        enabled = !enabled;
        syncUi();
      });
    }

    if (prefersReducedMotion()) return;

    function tick(time) {
      if (enabled) {
        const vw = window.innerWidth || 1280;
        const vh = window.innerHeight || 800;

        agents.forEach((a) => {
          // Gentle autonomous drift
          a.vx += Math.sin(time * 0.0007 + a.phase) * 0.012;
          a.vy += Math.cos(time * 0.0006 + a.phase) * 0.012;

          // Repel smoothly from user's moving cursor
          const dx = a.x - mouse.x;
          const dy = a.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < 130) {
            const force = ((130 - dist) / 130) * 0.85;
            a.vx += (dx / dist) * force;
            a.vy += (dy / dist) * force;
          }

          // Speed cap & damping
          const speed = Math.hypot(a.vx, a.vy);
          if (speed > 2.4) {
            a.vx = (a.vx / speed) * 2.4;
            a.vy = (a.vy / speed) * 2.4;
          } else if (speed > 0.85) {
            a.vx *= 0.985;
            a.vy *= 0.985;
          }

          a.x += a.vx;
          a.y += a.vy;

          if (a.x < 24) {
            a.x = 24;
            a.vx = Math.abs(a.vx);
          } else if (a.x > vw - 110) {
            a.x = vw - 110;
            a.vx = -Math.abs(a.vx);
          }
          if (a.y < 70) {
            a.y = 70;
            a.vy = Math.abs(a.vy);
          } else if (a.y > vh - 76) {
            a.y = vh - 76;
            a.vy = -Math.abs(a.vy);
          }

          a.el.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0)`;
        });
      }
      window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);
  }

  /* ----------------------------------------------------------------------
     Initialize
     ---------------------------------------------------------------------- */
  renderHero();
  renderProjects();
  renderExperienceAndEducation();
  renderAboutSkillsCerts();
  renderContactAndFooter();

  initTheme();
  initMobileNav();
  initScrollSpy();
  initScrollProgress();
  initRevealAnimations();
  initLetterReveal();
  initPointerAnd3DEffects();
  initHero3DCanvas();
  initFloatingCursors();
  initContactForm();
})();
