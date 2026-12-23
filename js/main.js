(() => {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const SVG_NS = "http://www.w3.org/2000/svg";

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function createSvgIcon(paths, viewBox = "0 0 24 24") {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "contact-icon");
    svg.setAttribute("viewBox", viewBox);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.6");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    paths.forEach((def) => {
      const node = document.createElementNS(SVG_NS, def.tag || "path");
      Object.entries(def.attrs).forEach(([key, value]) => {
        node.setAttribute(key, value);
      });
      svg.appendChild(node);
    });

    return svg;
  }

  function renderMetaAndHero() {
    document.title = data.meta.siteTitle;
    document.getElementById("nav-brand").textContent = data.meta.brandMark;
    document.getElementById("hero-first-name").textContent = data.hero.firstName;
    document.getElementById("hero-last-name").textContent = data.hero.lastName;
    document.getElementById("hero-subtitle").textContent = data.hero.subtitle;
    document.getElementById("hero-tagline").textContent = data.hero.tagline;

    const primaryCta = document.getElementById("hero-primary-cta");
    primaryCta.textContent = `${data.hero.primaryCta.label} ↗`;
    primaryCta.href = data.hero.primaryCta.href;

    const secondaryCta = document.getElementById("hero-secondary-cta");
    secondaryCta.textContent = data.hero.secondaryCta.label;
    secondaryCta.href = data.hero.secondaryCta.href;

    const portraitImg = document.getElementById("hero-portrait-img");
    if (portraitImg && data.hero.portrait) {
      portraitImg.src = data.hero.portrait.src;
      portraitImg.alt = data.hero.portrait.alt;
    }
  }

  function renderAboutAndEducation() {
    document.getElementById("about-heading").textContent = data.about.heading;
    document.getElementById("about-summary").textContent = data.about.summary;

    document.getElementById("education-heading").textContent =
      data.education.heading;
    const eduList = document.getElementById("education-list");
    eduList.textContent = "";

    data.education.items.forEach((item) => {
      const card = createEl("article", "education-card");
      const body = createEl("div", "education-body");

      body.append(
        createEl("p", "education-institution", item.institution),
        createEl("p", "education-degree", item.degree),
        createEl("p", "education-meta", item.meta)
      );

      if (item.location && item.mapUrl) {
        const mapLink = createEl("a", "education-location-link");
        mapLink.href = item.mapUrl;
        mapLink.target = "_blank";
        mapLink.rel = "noopener noreferrer";
        mapLink.setAttribute(
          "aria-label",
          `Open ${item.institution} location in Google Maps`
        );

        const pin = createSvgIcon([
          {
            attrs: {
              d: "M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z"
            }
          },
          {
            tag: "circle",
            attrs: { cx: "12", cy: "11", r: "2.2" }
          }
        ]);
        pin.setAttribute("class", "education-pin-icon");

        mapLink.append(
          pin,
          createEl("span", "", `${item.location} ↗`)
        );
        body.appendChild(mapLink);
      }

      card.appendChild(body);
      eduList.appendChild(card);
    });
  }

  function renderSkills() {
    document.getElementById("skills-heading").textContent = data.skills.heading;
    const list = document.getElementById("skills-list");
    list.textContent = "";

    data.skills.rows.forEach((rowData) => {
      const row = createEl("div", "skill-row");
      const category = createEl("span", "skill-category", rowData.category);
      const itemsWrap = createEl("div", "skill-items");

      rowData.items.forEach((skill, idx) => {
        if (idx > 0) {
          itemsWrap.appendChild(createEl("span", "skill-sep", "|"));
        }
        itemsWrap.appendChild(createEl("span", "", skill));
      });

      row.append(category, itemsWrap);
      list.appendChild(row);
    });
  }

  function renderProjects() {
    document.getElementById("projects-heading").textContent =
      data.projects.heading;
    const list = document.getElementById("projects-list");
    list.textContent = "";

    data.projects.items.forEach((proj) => {
      const card = createEl("article", "project-card");

      const body = createEl("div", "project-body");
      const top = createEl("div", "project-top");
      const title = createEl("h3", "project-title", proj.title);

      const link = createEl("a", "project-link");
      link.href = proj.repoUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", `GitHub repository for ${proj.title}`);
      link.textContent = "GitHub ↗";

      top.append(title, link);
      body.append(
        top,
        createEl("p", "project-desc", proj.description),
        createEl("p", "project-tech", proj.technologies.join(" · "))
      );

      card.appendChild(body);
      list.appendChild(card);
    });
  }

  function renderContactAndFooter() {
    const contactHeading = document.getElementById("contact-heading");
    contactHeading.textContent = "";
    const words = data.contact.heading.trim().split(" ");
    const lastWord = words.pop();
    contactHeading.append(
      createEl("span", "", `${words.join(" ")} `),
      createEl("em", "serif-accent", lastWord)
    );

    const actions = document.getElementById("contact-actions");
    actions.textContent = "";

    // 1. WhatsApp
    const waLink = createEl("a", "contact-btn");
    waLink.id = "contact-whatsapp-btn";
    waLink.href = data.contact.whatsapp.url;
    waLink.target = "_blank";
    waLink.rel = "noopener noreferrer";
    waLink.append(
      createSvgIcon([
        {
          attrs: {
            d: "M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"
          }
        },
        {
          attrs: {
            d: "M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1Zm0 0a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"
          }
        }
      ]),
      createEl("span", "", data.contact.whatsapp.label)
    );

    // 2. Gmail
    const gmailLink = createEl("a", "contact-btn");
    gmailLink.id = "contact-gmail-btn";
    gmailLink.href = data.contact.gmail.url;
    gmailLink.append(
      createSvgIcon([
        {
          tag: "rect",
          attrs: { x: "3", y: "5", width: "18", height: "14", rx: "2" }
        },
        {
          attrs: { d: "M3 7l9 6 9-6" }
        }
      ]),
      createEl("span", "", data.contact.gmail.label)
    );

    // 3. LinkedIn
    const linkedinLink = createEl("a", "contact-btn");
    linkedinLink.id = "contact-linkedin-btn";
    linkedinLink.href = data.contact.linkedin.url;
    linkedinLink.target = "_blank";
    linkedinLink.rel = "noopener noreferrer";
    linkedinLink.append(
      createSvgIcon([
        {
          tag: "rect",
          attrs: { x: "3", y: "3", width: "18", height: "18", rx: "3" }
        },
        {
          attrs: { d: "M8 11v5" }
        },
        {
          attrs: { d: "M8 8v.01" }
        },
        {
          attrs: { d: "M12 16v-5" }
        },
        {
          attrs: { d: "M16 16v-3a2 2 0 1 0-4 0" }
        }
      ]),
      createEl("span", "", data.contact.linkedin.label)
    );

    actions.append(waLink, gmailLink, linkedinLink);

    document.getElementById("footer-text").textContent = data.meta.footerText;
    const footerGithub = document.getElementById("footer-github-link");
    footerGithub.textContent = data.contact.github.label;
    footerGithub.href = data.contact.github.url;
  }

  function initMobileNav() {
    const btn = document.getElementById("mobile-menu-btn");
    const menu = document.getElementById("mobile-nav");
    if (!btn || !menu) return;

    const setOpen = (isOpen) => {
      btn.setAttribute("aria-expanded", String(isOpen));
      menu.hidden = !isOpen;
      btn.firstChild.textContent = isOpen ? "Close" : "Menu";
    };

    btn.addEventListener("click", () => setOpen(menu.hidden));
    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !menu.hidden) {
        setOpen(false);
        btn.focus();
      }
    });
  }

  function isReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function initMotionEffects() {
    const nodes = document.querySelectorAll(".reveal");
    if (isReducedMotion()) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }

    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);

      // Reveal wrapper containers immediately so GSAP owns element transitions
      nodes.forEach((n) => n.classList.add("is-visible"));

      window.gsap.from(".hero-copy > *", {
        y: 18,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform"
      });

      window.gsap.from(".hero-3d-stage", {
        scale: 0.96,
        opacity: 0,
        duration: 0.85,
        delay: 0.12,
        ease: "power3.out",
        clearProps: "transform"
      });

      document.querySelectorAll("main .section").forEach((section) => {
        const targets = section.querySelectorAll(
          ".section-label, .about-text, .education-card, .skill-row, .project-card, .contact-heading, .contact-btn"
        );
        if (!targets.length) return;

        window.gsap.from(targets, {
          y: 18,
          opacity: 0,
          duration: 0.62,
          stagger: 0.07,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            once: true
          }
        });
      });
      return;
    }

    // Native fallback if GSAP is unavailable
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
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
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    nodes.forEach((n) => observer.observe(n));
  }

  function initCard3DTilt() {
    if (isReducedMotion()) return;
    if (
      typeof window.matchMedia === "function" &&
      !window.matchMedia("(hover: hover)").matches
    ) {
      return;
    }

    const targets = document.querySelectorAll(
      ".education-card, .project-card, .contact-btn"
    );
    if (!targets || !targets.length) return;

    targets.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = x / rect.width - 0.5;
        const py = y / rect.height - 0.5;
        card.style.setProperty("--mx", `${x.toFixed(1)}px`);
        card.style.setProperty("--my", `${y.toFixed(1)}px`);
        card.style.transform = `perspective(1000px) rotateX(${(-py * 7).toFixed(
          2
        )}deg) rotateY(${(px * 8).toFixed(2)}deg) translate3d(0, -4px, 8px)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  function initBackgroundParallax() {
    if (isReducedMotion()) return;
    if (typeof window.addEventListener !== "function") return;

    const layers = document.querySelectorAll("[data-parallax]");
    const heroStage = document.getElementById("hero-3d-stage");
    const finePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: fine)").matches;

    let pointerX = 0;
    let pointerY = 0;

    const applyParallax = () => {
      const scrollRatio = Math.min(1.5, (window.scrollY || 0) / 1000);

      if (heroStage && finePointer) {
        heroStage.style.transform = `rotateX(${(-pointerY * 4).toFixed(
          2
        )}deg) rotateY(${(pointerX * 5.5).toFixed(2)}deg)`;
      }

      if (layers && layers.length) {
        layers.forEach((layer) => {
          const strength = Number(layer.getAttribute("data-parallax")) || 10;
          const dx = finePointer ? (-pointerX * strength).toFixed(2) : "0";
          const dyPointer = finePointer ? -pointerY * strength * 0.75 : 0;
          const dyScroll = -scrollRatio * strength * 0.9;
          layer.style.transform = `translate3d(${dx}px, ${(dyPointer + dyScroll).toFixed(2)}px, 0)`;
        });
      }
    };

    if (finePointer) {
      window.addEventListener(
        "pointermove",
        (e) => {
          pointerX = (e.clientX / (window.innerWidth || 1280)) * 2 - 1;
          pointerY = (e.clientY / (window.innerHeight || 800)) * 2 - 1;
          applyParallax();
        },
        { passive: true }
      );
    }

    window.addEventListener("scroll", applyParallax, { passive: true });
  }

  function initLiveGraphicsPlayback() {
    if (isReducedMotion()) return;
    if (typeof window.setInterval !== "function") return;
    const statusEl = document.getElementById("hero-term-status");
    if (!statusEl) return;

    const frames = [
      "ep 12/50 · acc: 96.8%",
      "ep 28/50 · acc: 98.4%",
      "ep 44/50 · acc: 99.1%",
      "eval complete · F1 0.98"
    ];
    let idx = 1;
    window.setInterval(() => {
      idx = (idx + 1) % frames.length;
      statusEl.textContent = frames[idx];
    }, 2400);
  }

  renderMetaAndHero();
  renderAboutAndEducation();
  renderSkills();
  renderProjects();
  renderContactAndFooter();
  initMobileNav();
  initMotionEffects();
  initCard3DTilt();
  initBackgroundParallax();
  initLiveGraphicsPlayback();
})();
