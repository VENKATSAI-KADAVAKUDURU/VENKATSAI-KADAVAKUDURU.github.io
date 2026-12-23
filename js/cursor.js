(() => {
  const canUseCustomCursor =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: fine) and (hover: hover)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!canUseCustomCursor) return;

  const trailCanvas = document.createElement("canvas");
  trailCanvas.id = "cursor-trail-canvas";
  trailCanvas.className = "cursor-trail-canvas";
  trailCanvas.setAttribute("aria-hidden", "true");

  const ring = document.createElement("div");
  ring.id = "cursor-ring";
  ring.className = "custom-cursor-ring";
  ring.setAttribute("aria-hidden", "true");

  const dot = document.createElement("div");
  dot.id = "cursor-dot";
  dot.className = "custom-cursor-dot";
  dot.setAttribute("aria-hidden", "true");

  document.body.append(trailCanvas, ring, dot);
  document.body.classList.add("has-custom-cursor");

  const ctx = trailCanvas.getContext("2d");
  const particles = [];

  let width = window.innerWidth;
  let height = window.innerHeight;
  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    trailCanvas.width = Math.round(width * dpr);
    trailCanvas.height = Math.round(height * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  let mouseX = -100;
  let mouseY = -100;
  let dotX = -100;
  let dotY = -100;
  let ringX = -100;
  let ringY = -100;
  let visible = false;
  let activeMagneticEl = null;

  const magneticSelectors =
    ".btn, .nav-pill a, .brand, .project-link, .footer-link";
  const interactiveSelectors =
    "a, button, .project-card, .education-card, .contact-btn";

  function spawnTrailParticle(x, y) {
    if (particles.length > 36) particles.shift();
    particles.push({
      x: x + (Math.random() - 0.5) * 4,
      y: y + (Math.random() - 0.5) * 4,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45 - 0.15,
      size: 1.4 + Math.random() * 1.8,
      alpha: 0.52,
      decay: 0.022 + Math.random() * 0.014,
      warm: Math.random() > 0.35
    });
  }

  let lastSpawnX = -100;
  let lastSpawnY = -100;

  window.addEventListener(
    "pointermove",
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        dotX = mouseX;
        dotY = mouseY;
        ringX = mouseX;
        ringY = mouseY;
        visible = true;
        dot.classList.add("is-active");
        ring.classList.add("is-active");
      }

      if (Math.hypot(mouseX - lastSpawnX, mouseY - lastSpawnY) > 7) {
        spawnTrailParticle(mouseX, mouseY);
        lastSpawnX = mouseX;
        lastSpawnY = mouseY;
      }

      const target = e.target;
      const isTextInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      dot.classList.toggle("is-hidden", Boolean(isTextInput));
      ring.classList.toggle("is-hidden", Boolean(isTextInput));

      const hovered = target && target.closest ? target.closest(interactiveSelectors) : null;
      ring.classList.toggle("is-hover", Boolean(hovered));
      dot.classList.toggle("is-hover", Boolean(hovered));

      const mag = target && target.closest ? target.closest(magneticSelectors) : null;
      if (activeMagneticEl && activeMagneticEl !== mag) {
        activeMagneticEl.style.transform = "";
      }
      activeMagneticEl = mag;

      if (activeMagneticEl) {
        const rect = activeMagneticEl.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dx = Math.max(-7, Math.min(7, (mouseX - cx) * 0.22));
        const dy = Math.max(-7, Math.min(7, (mouseY - cy) * 0.22));
        activeMagneticEl.style.transform = `translate3d(${dx.toFixed(
          2
        )}px, ${dy.toFixed(2)}px, 0)`;
      }
    },
    { passive: true }
  );

  window.addEventListener("pointerdown", () => {
    ring.classList.add("is-pressed");
    dot.classList.add("is-pressed");
  });

  window.addEventListener("pointerup", () => {
    ring.classList.remove("is-pressed");
    dot.classList.remove("is-pressed");
  });

  document.addEventListener("mouseleave", () => {
    visible = false;
    dot.classList.remove("is-active");
    ring.classList.remove("is-active");
    if (activeMagneticEl) {
      activeMagneticEl.style.transform = "";
      activeMagneticEl = null;
    }
  });

  function render() {
    dotX += (mouseX - dotX) * 0.42;
    dotY += (mouseY - dotY) * 0.42;
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;

    dot.style.transform = `translate3d(${dotX.toFixed(2)}px, ${dotY.toFixed(
      2
    )}px, 0) translate(-50%, -50%)`;
    ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(
      2
    )}px, 0) translate(-50%, -50%)`;

    if (ctx) {
      ctx.clearRect(0, 0, width, height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.fillStyle = p.warm
          ? `rgba(223, 255, 112, ${(p.alpha * 0.72).toFixed(3)})`
          : `rgba(165, 168, 159, ${(p.alpha * 0.45).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    window.requestAnimationFrame(render);
  }

  window.requestAnimationFrame(render);
})();
