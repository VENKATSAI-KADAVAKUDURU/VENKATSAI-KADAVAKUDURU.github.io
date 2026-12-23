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

    const bgImg = document.getElementById("ambient-bg-img");
    if (bgImg && data.hero.vfxBackground) {
      bgImg.src = data.hero.vfxBackground;
    }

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

  function initReveal() {
    const nodes = document.querySelectorAll(".reveal");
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

  function isReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function rotateVertex(x, y, z, rx, ry) {
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    const cosX = Math.cos(rx);
    const sinX = Math.sin(rx);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    return [x1, y2, z2];
  }

  function initHero3DStage() {
    const stage = document.getElementById("hero-3d-stage");
    const canvas = document.getElementById("hero-3d-canvas");
    if (!canvas || typeof canvas.getContext !== "function") return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = isReducedMotion();
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
    ];
    const verts = rawVerts.map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [x / len, y / len, z / len];
    });
    const edges = [
      [0, 11], [0, 5], [0, 1], [0, 7], [0, 10],
      [1, 5], [5, 11], [11, 10], [10, 7], [7, 1],
      [3, 9], [3, 4], [3, 2], [3, 6], [3, 8],
      [4, 9], [2, 4], [6, 2], [8, 6], [9, 8],
      [4, 5], [5, 9], [9, 1], [1, 8], [8, 7],
      [7, 6], [6, 10], [10, 2], [2, 11], [11, 4]
    ];

    const orbitNodes = Array.from({ length: 18 }, (_, i) => ({
      angle: (i / 18) * Math.PI * 2,
      radius: 1.15 + (i % 3) * 0.16,
      yBias: ((i % 5) - 2) * 0.22,
      speed: 0.35 + (i % 4) * 0.12,
      size: i % 3 === 0 ? 2.2 : 1.3
    }));

    let width = 320;
    let height = 400;
    let targetMx = 0;
    let targetMy = 0;
    let curMx = 0;
    let curMy = 0;
    let angle = 0.4;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    if (!reduced) {
      window.addEventListener("pointermove", (e) => {
        const nx = (e.clientX / (window.innerWidth || 1280)) * 2 - 1;
        const ny = (e.clientY / (window.innerHeight || 800)) * 2 - 1;
        targetMx = nx;
        targetMy = ny;
      });
    }

    const draw = () => {
      curMx += (targetMx - curMx) * 0.06;
      curMy += (targetMy - curMy) * 0.06;
      if (!reduced) angle += 0.0055;

      if (stage && !reduced) {
        const rx = (-curMy * 7).toFixed(2);
        const ry = (curMx * 9).toFixed(2);
        stage.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      }

      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.46;
      const scale = Math.min(width, height) * 0.34;
      const fov = 3.2;

      const rotX = 0.32 + curMy * 0.35;
      const rotY = angle + curMx * 0.45;

      const projected = verts.map(([vx, vy, vz]) => {
        const [rx, ry, rz] = rotateVertex(vx, vy, vz, rotX, rotY);
        const depth = fov / (fov + rz + 1.4);
        return {
          x: cx + rx * scale * depth,
          y: cy + ry * scale * depth,
          z: rz,
          depth
        };
      });

      // Draw highlighted faceted wireframe edges in glowing terracotta & charcoal
      ctx.save();
      ctx.shadowColor = "rgba(212, 120, 91, 0.52)";
      ctx.shadowBlur = 12;
      edges.forEach(([a, b]) => {
        const pa = projected[a];
        const pb = projected[b];
        const avgZ = (pa.z + pb.z) * 0.5;
        const alpha = Math.max(0.32, Math.min(0.88, 0.62 - avgZ * 0.22));
        ctx.strokeStyle =
          avgZ < 0
            ? `rgba(212, 120, 91, ${alpha.toFixed(3)})`
            : `rgba(184, 93, 64, ${(alpha * 0.72).toFixed(3)})`;
        ctx.lineWidth = avgZ < 0 ? 2.1 : 1.3;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      });

      // Draw highlighted 3D polyhedron vertices
      projected.forEach((p) => {
        const alpha = p.z < 0 ? 0.96 : 0.62;
        ctx.fillStyle = `rgba(184, 93, 64, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.z < 0 ? 3.5 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw highlighted orbiting coral spatial nodes
      orbitNodes.forEach((node) => {
        const theta = node.angle + angle * node.speed;
        const ox = Math.cos(theta) * node.radius;
        const oz = Math.sin(theta) * node.radius;
        const oy = node.yBias + Math.sin(theta * 2) * 0.12;
        const [rx, ry, rz] = rotateVertex(ox, oy, oz, rotX * 0.6, curMx * 0.25);
        const depth = fov / (fov + rz + 1.4);
        const px = cx + rx * scale * depth;
        const py = cy + ry * scale * depth;
        const alpha = Math.max(0.45, Math.min(0.92, 0.72 - rz * 0.2));
        ctx.fillStyle = `rgba(212, 120, 91, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, (node.size + 1.1) * depth, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      if (!reduced && typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  function initBackground3DMesh() {
    const canvas = document.getElementById("bg-3d-canvas");
    if (!canvas || typeof canvas.getContext !== "function") return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = isReducedMotion();
    let width = 1280;
    let height = 800;
    let time = 0;

    const cols = 18;
    const rows = 14;

    const octaVerts = [
      [0, -1, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, 1, 0]
    ];
    const octaEdges = [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [5, 1], [5, 2], [5, 3], [5, 4],
      [1, 2], [2, 3], [3, 4], [4, 1]
    ];
    const floatShapes = [
      { xRatio: 0.08, yRatio: 0.28, size: 30, speed: 0.7 },
      { xRatio: 0.92, yRatio: 0.52, size: 36, speed: -0.6 },
      { xRatio: 0.1, yRatio: 0.76, size: 28, speed: 0.85 },
      { xRatio: 0.9, yRatio: 0.86, size: 26, speed: -0.75 }
    ];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth || 1280;
      height = rect.height || window.innerHeight || 800;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      if (!reduced) time += 0.012;
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const horizonY = height * 0.16;
      const fov = 340;
      const spacingX = width / (cols - 4);

      const grid = [];
      for (let r = 0; r < rows; r++) {
        const rowPts = [];
        const z = 110 + r * 54;
        for (let c = 0; c < cols; c++) {
          const x = (c - (cols - 1) / 2) * spacingX;
          const wave =
            Math.sin(c * 0.45 + time) * 18 +
            Math.cos(r * 0.55 - time * 0.8) * 14;
          const y = 210 + wave;
          const scale = fov / (fov + z);
          rowPts.push({
            x: cx + x * scale * 1.45,
            y: horizonY + y * scale * 2.2,
            r
          });
        }
        grid.push(rowPts);
      }

      ctx.save();
      ctx.shadowColor = "rgba(212, 120, 91, 0.35)";
      ctx.shadowBlur = 6;
      ctx.lineWidth = 1.15;
      for (let r = 0; r < rows; r++) {
        const fade = Math.max(0.1, (1 - r / rows) * 0.32);
        ctx.strokeStyle = `rgba(212, 120, 91, ${fade.toFixed(3)})`;
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const pt = grid[r][c];
          if (c === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();

        if (r < rows - 1) {
          for (let c = 0; c < cols; c += 2) {
            const ptA = grid[r][c];
            const ptB = grid[r + 1][c];
            ctx.beginPath();
            ctx.moveTo(ptA.x, ptA.y);
            ctx.lineTo(ptB.x, ptB.y);
            ctx.stroke();

            ctx.fillStyle = `rgba(184, 93, 64, ${Math.min(0.68, fade * 1.4).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(ptA.x, ptA.y, 1.85, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Draw floating 3D octahedrons framing the full page height
      floatShapes.forEach((shape, idx) => {
        const sx = width * shape.xRatio;
        const sy =
          height * shape.yRatio + Math.sin(time * 0.8 + idx) * 14;
        const proj = octaVerts.map(([vx, vy, vz]) => {
          const [rx, ry, rz] = rotateVertex(
            vx,
            vy,
            vz,
            time * 0.6 * shape.speed + idx,
            time * 0.85 * shape.speed
          );
          const depth = 3 / (3 + rz + 1.2);
          return {
            x: sx + rx * shape.size * depth,
            y: sy + ry * shape.size * depth
          };
        });

        ctx.strokeStyle = "rgba(212, 120, 91, 0.36)";
        ctx.lineWidth = 1.25;
        octaEdges.forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(proj[a].x, proj[a].y);
          ctx.lineTo(proj[b].x, proj[b].y);
          ctx.stroke();
        });

        ctx.fillStyle = "rgba(184, 93, 64, 0.65)";
        proj.forEach((p) => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.0, 0, Math.PI * 2);
          ctx.fill();
        });
      });
      ctx.restore();

      if (!reduced && typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  function initCard3DTilt() {
    if (isReducedMotion()) return;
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
        card.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(
          2
        )}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-2px)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  renderMetaAndHero();
  renderAboutAndEducation();
  renderSkills();
  renderProjects();
  renderContactAndFooter();
  initMobileNav();
  initReveal();
  initHero3DStage();
  initBackground3DMesh();
  initCard3DTilt();
})();
