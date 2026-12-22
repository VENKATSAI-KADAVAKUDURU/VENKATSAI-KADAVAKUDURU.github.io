/**
 * Portfolio Rendering & Interactivity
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

  function createSvgIcon(paths, size = 20) {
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

  /**
   * Renders an image with a neutral fallback placeholder if the image file
   * is not yet present in portfolio/images/.
   */
  function renderMediaSlot(container, imageConfig, isPortrait = false) {
    container.textContent = "";

    const placeholder = createEl("div", "media-placeholder");
    const icon = isPortrait
      ? createSvgIcon(
          [
            { tag: "path", attrs: { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" } },
            { tag: "circle", attrs: { cx: "12", cy: "7", r: "4" } }
          ],
          36
        )
      : createSvgIcon(
          [
            { tag: "rect", attrs: { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2" } },
            { tag: "circle", attrs: { cx: "9", cy: "9", r: "2" } },
            { tag: "path", attrs: { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" } }
          ],
          32
        );

    const title = createEl("p", "placeholder-title", imageConfig.placeholderTitle);
    const hint = createEl("p", "placeholder-hint", imageConfig.placeholderHint);
    placeholder.append(icon, title, hint);
    container.appendChild(placeholder);

    if (imageConfig.src) {
      const img = document.createElement("img");
      img.alt = imageConfig.alt;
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
    document.getElementById("brand-mark").textContent = data.meta.brandInitials;
    document.getElementById("brand-name").textContent = data.meta.brandName;
    document.getElementById("footer-copy").textContent = data.meta.footerNote;

    const badgeEl = document.getElementById("hero-location-badge");
    if (badgeEl) badgeEl.textContent = data.hero.availabilityBadge;
    document.getElementById("hero-name").textContent = data.hero.name;
    document.getElementById("hero-role").textContent = data.hero.role;
    document.getElementById("hero-intro").textContent = data.hero.intro;
    document.getElementById("hero-location").textContent = data.hero.location;

    const primaryCta = document.getElementById("hero-primary-cta");
    const primaryLabel = document.getElementById("hero-primary-label");
    if (primaryLabel) {
      primaryLabel.textContent = data.hero.primaryCta.label;
    } else {
      primaryCta.firstChild.textContent = `${data.hero.primaryCta.label} `;
    }
    primaryCta.href = data.hero.primaryCta.href;

    const secondaryCta = document.getElementById("hero-secondary-cta");
    const secondaryLabel = document.getElementById("hero-secondary-label");
    if (secondaryLabel) {
      secondaryLabel.textContent = data.hero.secondaryCta.label;
    } else {
      secondaryCta.textContent = data.hero.secondaryCta.label;
    }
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
        const link = createEl("a", "meta-chip meta-chip-link", `${profile.platform} ↗`);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        socialLinksContainer.appendChild(link);
      });
    }

    const portraitSlot = document.getElementById("hero-portrait-slot");
    renderMediaSlot(portraitSlot, data.hero.portrait, true);

    const quickStatsEl = document.getElementById("hero-quick-stats");
    if (quickStatsEl && Array.isArray(data.hero.quickStats)) {
      quickStatsEl.textContent = "";
      data.hero.quickStats.forEach((stat) => {
        const card = createEl("div", "quick-stat-card");
        card.append(
          createEl("span", "quick-stat-label", stat.label),
          createEl("span", "quick-stat-value", stat.value)
        );
        quickStatsEl.appendChild(card);
      });
    }
  }

  function renderAbout() {
    document.getElementById("about-heading").textContent = data.about.heading;
    document.getElementById("about-subheading").textContent = data.about.subheading;

    const copyContainer = document.getElementById("about-paragraphs");
    copyContainer.textContent = "";
    data.about.paragraphs.forEach((text) => {
      copyContainer.appendChild(createEl("p", "", text));
    });

    const highlightsContainer = document.getElementById("about-highlights");
    highlightsContainer.textContent = "";
    data.about.highlights.forEach((item) => {
      const box = createEl("div", "highlight-item");
      box.append(
        createEl("span", "highlight-label", item.label),
        createEl("span", "highlight-value", item.value)
      );
      highlightsContainer.appendChild(box);
    });
  }

  function renderSkills() {
    document.getElementById("skills-heading").textContent = data.skills.heading;
    document.getElementById("skills-subheading").textContent = data.skills.subheading;

    const grid = document.getElementById("skills-grid");
    grid.textContent = "";

    data.skills.categories.forEach((category) => {
      const card = createEl("article", "card card-interactive reveal");
      card.appendChild(createEl("h3", "skill-card-title", category.title));

      const ul = createEl("ul", "tag-list");
      category.items.forEach((skill) => {
        ul.appendChild(createEl("li", "tag", skill));
      });
      card.appendChild(ul);
      grid.appendChild(card);
    });
  }

  function renderExperience() {
    document.getElementById("experience-heading").textContent = data.experience.heading;
    document.getElementById("experience-subheading").textContent = data.experience.subheading;

    const list = document.getElementById("experience-list");
    list.textContent = "";

    data.experience.items.forEach((exp) => {
      const card = createEl("article", "card experience-card reveal");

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
          techList.appendChild(createEl("li", "tag tag-accent", tech));
        });
        card.appendChild(techList);
      }

      list.appendChild(card);
    });
  }

  function renderProjects() {
    document.getElementById("projects-heading").textContent = data.projects.heading;
    document.getElementById("projects-subheading").textContent = data.projects.subheading;

    const grid = document.getElementById("projects-grid");
    grid.textContent = "";

    data.projects.items.forEach((project) => {
      const card = createEl("article", "card card-interactive project-card reveal");

      const media = createEl("div", "project-media");
      renderMediaSlot(media, project.image, false);
      card.appendChild(media);

      const body = createEl("div", "project-body");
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
        techWrap.appendChild(
          createEl("p", "project-tech-note", project.additionalTechPlaceholder)
        );
      }
      body.appendChild(techWrap);

      const actions = createEl("div", "project-actions");
      if (project.links.repoUrl && project.links.repoUrl.trim()) {
        const repoLink = createEl("a", "btn btn-primary btn-sm", project.links.repoLabel);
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
        const demoLink = createEl("a", "btn btn-secondary btn-sm", project.links.demoLabel || "Live Demo");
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

  function renderEducation() {
    document.getElementById("education-heading").textContent = data.education.heading;
    document.getElementById("education-subheading").textContent = data.education.subheading;

    const grid = document.getElementById("education-grid");
    grid.textContent = "";

    data.education.items.forEach((edu) => {
      const card = createEl("article", "card card-interactive education-card reveal");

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
      grid.appendChild(card);
    });
  }

  function renderCertifications() {
    document.getElementById("certifications-heading").textContent = data.certifications.heading;
    document.getElementById("certifications-subheading").textContent =
      data.certifications.subheading;

    const grid = document.getElementById("certifications-grid");
    grid.textContent = "";

    data.certifications.items.forEach((cert) => {
      const card = createEl("article", "card card-interactive cert-card reveal");

      const iconWrap = createEl("div", "cert-icon");
      iconWrap.appendChild(
        createSvgIcon(
          [
            {
              tag: "path",
              attrs: {
                d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
              }
            },
            { tag: "path", attrs: { d: "m9 12 2 2 4-4" } }
          ],
          20
        )
      );

      const textWrap = createEl("div");
      textWrap.append(
        createEl("h3", "cert-title", cert.title),
        createEl("p", "cert-issuer", cert.issuer)
      );

      card.append(iconWrap, textWrap);
      grid.appendChild(card);
    });
  }

  function renderContact() {
    document.getElementById("contact-heading").textContent = data.contact.heading;
    document.getElementById("contact-subheading").textContent = data.contact.subheading;
    document.getElementById("form-recipient-email").textContent = data.contact.email;

    const container = document.getElementById("contact-details");
    container.textContent = "";

    // Email Card
    const emailCard = createEl("div", "card contact-item");
    const emailMain = createEl("div", "contact-item-main");
    const emailIcon = createEl("div", "contact-icon");
    emailIcon.appendChild(
      createSvgIcon([
        { tag: "rect", attrs: { width: "20", height: "16", x: "2", y: "4", rx: "2" } },
        { tag: "path", attrs: { d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" } }
      ])
    );
    const emailText = createEl("div");
    const emailLink = createEl("a", "contact-value contact-link", data.contact.email);
    emailLink.href = `mailto:${data.contact.email}`;
    emailText.append(createEl("span", "contact-label", "Email"), emailLink);
    emailMain.append(emailIcon, emailText);

    const copyEmailBtn = createEl("button", "btn btn-secondary btn-sm", "Copy");
    copyEmailBtn.type = "button";
    copyEmailBtn.addEventListener("click", () => copyText(data.contact.email, "Email copied"));
    emailCard.append(emailMain, copyEmailBtn);
    container.appendChild(emailCard);

    // Phone Card
    const phoneCard = createEl("div", "card contact-item");
    const phoneMain = createEl("div", "contact-item-main");
    const phoneIcon = createEl("div", "contact-icon");
    phoneIcon.appendChild(
      createSvgIcon([
        {
          tag: "path",
          attrs: {
            d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
          }
        }
      ])
    );
    const phoneText = createEl("div");
    const phoneLink = createEl("a", "contact-value contact-link", data.contact.phone);
    phoneLink.href = data.contact.phoneHref;
    phoneText.append(createEl("span", "contact-label", "Phone"), phoneLink);
    phoneMain.append(phoneIcon, phoneText);

    const copyPhoneBtn = createEl("button", "btn btn-secondary btn-sm", "Copy");
    copyPhoneBtn.type = "button";
    copyPhoneBtn.addEventListener("click", () => copyText(data.contact.phone, "Phone copied"));
    phoneCard.append(phoneMain, copyPhoneBtn);
    container.appendChild(phoneCard);

    // Location Card
    const locCard = createEl("div", "card contact-item");
    const locMain = createEl("div", "contact-item-main");
    const locIcon = createEl("div", "contact-icon");
    locIcon.appendChild(
      createSvgIcon([
        { tag: "path", attrs: { d: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" } },
        { tag: "circle", attrs: { cx: "12", cy: "10", r: "3" } }
      ])
    );
    const locText = createEl("div");
    locText.append(
      createEl("span", "contact-label", "Location"),
      createEl("span", "contact-value", data.contact.location)
    );
    locMain.append(locIcon, locText);
    locCard.appendChild(locMain);
    container.appendChild(locCard);

    // Profile Links (LinkedIn, GitHub, Other)
    const profilesBlock = createEl("div", "profiles-block");
    profilesBlock.appendChild(createEl("h3", "profiles-heading", "Profiles"));
    const profilesList = createEl("div", "profiles-list");

    data.contact.profiles.forEach((profile) => {
      const hasUrl = Boolean(profile.url && profile.url.trim());
      const slot = createEl("div", `profile-slot${hasUrl ? "" : " is-placeholder"}`);
      slot.appendChild(createEl("span", "profile-platform", profile.platform));

      if (hasUrl) {
        const link = createEl("a", "btn btn-secondary btn-sm", "Open Profile ↗");
        link.href = profile.url.trim();
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        slot.appendChild(link);
      } else {
        slot.appendChild(createEl("span", "profile-status", profile.placeholderText));
      }
      profilesList.appendChild(slot);
    });

    profilesBlock.appendChild(profilesList);
    container.appendChild(profilesBlock);
  }

  /* ----------------------------------------------------------------------
     Interactions: Theme, Mobile Nav, Scroll Spy, Toast, Mailto Form, Reveal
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

  function initTheme() {
    const toggle = document.getElementById("theme-toggle");
    const saved = localStorage.getItem("portfolio-theme");
    const initialTheme = saved || "dark";

    applyTheme(initialTheme);

    toggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light";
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

    btn.addEventListener("click", () => {
      setOpen(drawer.hidden);
    });

    links.forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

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
              const matches = link.getAttribute("href") === `#${id}`;
              link.classList.toggle("active", matches);
            });
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
      }
    );

    sections.forEach((sec) => observer.observe(sec));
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
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
      }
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

  function renderFooter() {
    const portraitSlot = document.getElementById("footer-portrait-slot");
    if (portraitSlot) {
      renderMediaSlot(portraitSlot, data.hero.portrait, true);
    }

    const nameEl = document.getElementById("footer-name");
    if (nameEl) nameEl.textContent = data.hero.name;

    const roleEl = document.getElementById("footer-role");
    if (roleEl) roleEl.textContent = data.hero.role;

    const emailEl = document.getElementById("footer-email-link");
    if (emailEl) {
      emailEl.textContent = data.contact.email;
      emailEl.href = `mailto:${data.contact.email}`;
    }

    const phoneEl = document.getElementById("footer-phone-link");
    if (phoneEl) {
      phoneEl.textContent = data.contact.phone;
      phoneEl.href = data.contact.phoneHref;
    }

    const locEl = document.getElementById("footer-location");
    if (locEl) locEl.textContent = data.contact.location;

    const linksEl = document.getElementById("footer-social-links");
    if (linksEl && Array.isArray(data.contact.profiles)) {
      linksEl.textContent = "";
      const seenUrls = new Set();
      data.contact.profiles.forEach((profile) => {
        const url = profile.url && profile.url.trim();
        if (!url || seenUrls.has(url)) return;
        seenUrls.add(url);
        const a = createEl("a", "meta-chip meta-chip-link", `${profile.platform} ↗`);
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        linksEl.appendChild(a);
      });
    }
  }

  function initScrollProgress() {
    const bar = document.getElementById("scroll-progress");
    if (!bar) return;

    function update() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      bar.style.width = `${pct}%`;
    }

    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function prefersReducedMotion() {
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function initLetterReveal() {
    const titleEl = document.getElementById("hero-name");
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
        charSpan.style.animationDelay = `${Math.min(charIdx * 24, 650)}ms`;
        wordSpan.appendChild(charSpan);
        charIdx += 1;
      }
      titleEl.appendChild(wordSpan);
      if (wIdx < words.length - 1) {
        titleEl.appendChild(document.createTextNode(" "));
      }
    });
  }

  function initPointerMotion() {
    const spotlight = document.getElementById("cursor-spotlight");
    const stage = document.getElementById("hero-3d-stage");
    if (prefersReducedMotion()) return;

    window.addEventListener(
      "pointermove",
      (e) => {
        if (spotlight) {
          spotlight.style.setProperty("--mx", `${e.clientX}px`);
          spotlight.style.setProperty("--my", `${e.clientY}px`);
        }
        if (stage && typeof stage.getBoundingClientRect === "function") {
          const rect = stage.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const nx = (e.clientX - (rect.left + rect.width / 2)) / window.innerWidth;
            const ny = (e.clientY - (rect.top + rect.height / 2)) / window.innerHeight;
            stage.style.transform = `perspective(1000px) rotateY(${(nx * 10).toFixed(2)}deg) rotateX(${(-ny * 8).toFixed(2)}deg)`;
          }
        }
      },
      { passive: true }
    );
  }

  function initHero3DCanvas() {
    const canvas = document.getElementById("hero-3d-canvas");
    if (!canvas || typeof canvas.getContext !== "function" || prefersReducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const points = [];
    const totalPoints = 46;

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
      const radius = Math.min(width, height) * 0.4;

      angle += 0.0055;
      const cosY = Math.cos(angle);
      const sinY = Math.sin(angle);
      const cosX = Math.cos(0.32);
      const sinX = Math.sin(0.32);

      // Subtle orbital ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.28);
      ctx.strokeStyle = "rgba(167, 139, 250, 0.22)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.12, radius * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(0.65);
      ctx.strokeStyle = "rgba(34, 211, 238, 0.18)";
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.05, radius * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const projected = points.map((p) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;
        const scale = 1.8 / (2.8 - z2);
        return {
          sx: cx + x1 * radius * scale,
          sy: cy + y2 * radius * scale,
          depth: z2
        };
      });

      projected.forEach((p, idx) => {
        const alpha = Math.max(0.14, Math.min(0.85, (p.depth + 1.2) * 0.38));
        ctx.fillStyle = idx % 2 === 0
          ? `rgba(167, 139, 250, ${alpha.toFixed(2)})`
          : `rgba(34, 211, 238, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.depth > 0 ? 2.4 : 1.5, 0, Math.PI * 2);
        ctx.fill();
      });

      window.requestAnimationFrame(draw);
    }

    window.requestAnimationFrame(draw);
  }

  function initSkillPhysics() {
    const stage = document.getElementById("skills-physics-stage");
    if (!stage || !data.skills || !Array.isArray(data.skills.categories)) return;

    const allSkills = data.skills.categories.flatMap((c) => c.items);
    const orbs = [];
    const stageRect = () => stage.getBoundingClientRect();

    allSkills.forEach((label, idx) => {
      const btn = createEl("button", "physics-orb", label);
      btn.type = "button";
      const size = Math.max(76, Math.min(112, 58 + label.length * 5));
      btn.style.width = `${size}px`;
      btn.style.height = `${size}px`;
      stage.appendChild(btn);

      const orb = {
        el: btn,
        r: size / 2,
        x: 60 + ((idx * 115) % 520),
        y: 55 + ((idx * 65) % 140),
        vx: (idx % 2 === 0 ? 1 : -1) * (0.45 + (idx % 3) * 0.18),
        vy: (idx % 3 === 0 ? 1 : -1) * (0.38 + (idx % 2) * 0.2),
        dragging: false
      };

      btn.addEventListener("pointerdown", (e) => {
        orb.dragging = true;
        btn.setPointerCapture(e.pointerId);
        btn.classList.add("is-dragging");
      });

      btn.addEventListener("pointermove", (e) => {
        if (!orb.dragging) return;
        const rect = stageRect();
        const nextX = e.clientX - rect.left;
        const nextY = e.clientY - rect.top;
        orb.vx = (nextX - orb.x) * 0.35;
        orb.vy = (nextY - orb.y) * 0.35;
        orb.x = nextX;
        orb.y = nextY;
      });

      const release = () => {
        orb.dragging = false;
        btn.classList.remove("is-dragging");
      };
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointercancel", release);

      orbs.push(orb);
    });

    if (prefersReducedMotion()) {
      orbs.forEach((o) => {
        o.el.style.transform = `translate3d(${o.x - o.r}px, ${o.y - o.r}px, 0)`;
      });
      return;
    }

    let pointer = { x: -999, y: -999 };
    stage.addEventListener(
      "pointermove",
      (e) => {
        const rect = stageRect();
        pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      },
      { passive: true }
    );
    stage.addEventListener("pointerleave", () => {
      pointer = { x: -999, y: -999 };
    });

    function step() {
      const rect = stageRect();
      const w = rect.width || 700;
      const h = rect.height || 230;

      for (let i = 0; i < orbs.length; i++) {
        const a = orbs[i];
        if (!a.dragging) {
          // Gentle pointer repulsion
          const dxp = a.x - pointer.x;
          const dyp = a.y - pointer.y;
          const distP = Math.hypot(dxp, dyp);
          if (distP > 0 && distP < a.r + 58) {
            const push = ((a.r + 58 - distP) / (a.r + 58)) * 0.55;
            a.vx += (dxp / distP) * push;
            a.vy += (dyp / distP) * push;
          }

          a.vx *= 0.992;
          a.vy *= 0.992;
          if (Math.hypot(a.vx, a.vy) < 0.25) {
            a.vx += (Math.random() - 0.5) * 0.08;
            a.vy += (Math.random() - 0.5) * 0.08;
          }

          a.x += a.vx;
          a.y += a.vy;
        }

        if (a.x < a.r + 8) {
          a.x = a.r + 8;
          a.vx = Math.abs(a.vx) * 0.9;
        } else if (a.x > w - a.r - 8) {
          a.x = w - a.r - 8;
          a.vx = -Math.abs(a.vx) * 0.9;
        }
        if (a.y < a.r + 8) {
          a.y = a.r + 8;
          a.vy = Math.abs(a.vy) * 0.9;
        } else if (a.y > h - a.r - 8) {
          a.y = h - a.r - 8;
          a.vy = -Math.abs(a.vy) * 0.9;
        }

        for (let j = i + 1; j < orbs.length; j++) {
          const b = orbs[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r + 6;
          if (dist > 0 && dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            if (!a.dragging) {
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              a.vx -= nx * 0.28;
              a.vy -= ny * 0.28;
            }
            if (!b.dragging) {
              b.x += nx * overlap;
              b.y += ny * overlap;
              b.vx += nx * 0.28;
              b.vy += ny * 0.28;
            }
          }
        }

        a.el.style.transform = `translate3d(${(a.x - a.r).toFixed(1)}px, ${(a.y - a.r).toFixed(1)}px, 0)`;
      }

      window.requestAnimationFrame(step);
    }

    window.requestAnimationFrame(step);
  }

  /* ----------------------------------------------------------------------
     Initialize
     ---------------------------------------------------------------------- */
  renderHero();
  renderAbout();
  renderSkills();
  renderExperience();
  renderProjects();
  renderEducation();
  renderCertifications();
  renderContact();
  renderFooter();

  initTheme();
  initMobileNav();
  initScrollSpy();
  initScrollProgress();
  initRevealAnimations();
  initLetterReveal();
  initPointerMotion();
  initHero3DCanvas();
  initSkillPhysics();
  initContactForm();
})();
