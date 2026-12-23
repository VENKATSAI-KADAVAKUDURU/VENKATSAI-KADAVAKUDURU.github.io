import * as THREE from "./vendor/three.module.min.js";

(() => {
  const reducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const isSmallScreen = window.innerWidth < 768;

  function createSoftDotTexture(hexColor) {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, hexColor);
    grad.addColorStop(0.45, hexColor);
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(32, 32, 30, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function createRenderer(canvas, maxDpr) {
    try {
      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isSmallScreen,
        powerPreference: "high-performance"
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      return renderer;
    } catch {
      return null;
    }
  }

  function addWarmStudioLights(scene) {
    const hemi = new THREE.HemisphereLight(0xffffff, 0xf3ece8, 1.55);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff7f2, 1.9);
    key.position.set(6, 9, 8);
    scene.add(key);

    const coralRim = new THREE.PointLight(0xd4785b, 3.2, 28, 1.6);
    coralRim.position.set(-5, 3, 4);
    scene.add(coralRim);

    const peachFill = new THREE.PointLight(0xf3b8a2, 2.2, 24, 1.5);
    peachFill.position.set(5, -4, 5);
    scene.add(peachFill);
  }

  function createGlassMaterial(tint = 0xffffff, opacity = 0.62) {
    return new THREE.MeshPhysicalMaterial({
      color: tint,
      metalness: 0.05,
      roughness: 0.14,
      transparent: true,
      opacity,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.92,
      ior: 1.48
    });
  }

  function createWireOverlay(geometry, color = 0xd4785b, opacity = 0.24) {
    const edges = new THREE.EdgesGeometry(geometry, 24);
    const mat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity
    });
    return new THREE.LineSegments(edges, mat);
  }

  function initAmbientScene() {
    const canvas = document.getElementById("bg-3d-canvas");
    if (!canvas) return;

    const renderer = createRenderer(canvas, isSmallScreen ? 1.35 : 1.75);
    if (!renderer) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      44,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      60
    );
    camera.position.set(0, 0, 12);

    addWarmStudioLights(scene);

    const parallaxGroup = new THREE.Group();
    scene.add(parallaxGroup);

    const floatItems = [];
    const shapes = [
      {
        geo: new THREE.IcosahedronGeometry(1.15, 0),
        pos: [-5.4, 2.9, -2.5],
        rotSpeed: [0.16, 0.22],
        floatAmp: 0.24,
        floatSpeed: 0.65,
        glassTint: 0xffffff,
        wireOpacity: 0.28
      },
      {
        geo: new THREE.TorusKnotGeometry(0.78, 0.22, 84, 14),
        pos: [5.5, -1.6, -3.2],
        rotSpeed: [-0.14, 0.19],
        floatAmp: 0.28,
        floatSpeed: 0.55,
        glassTint: 0xfbeee8,
        wireOpacity: 0.16
      },
      {
        geo: new THREE.OctahedronGeometry(0.95, 0),
        pos: [-5.1, -3.5, -2.0],
        rotSpeed: [0.2, -0.17],
        floatAmp: 0.22,
        floatSpeed: 0.72,
        glassTint: 0xffffff,
        wireOpacity: 0.3
      },
      {
        geo: new THREE.TorusGeometry(0.92, 0.12, 18, 56),
        pos: [5.2, 3.6, -4.4],
        rotSpeed: [0.12, 0.15],
        floatAmp: 0.2,
        floatSpeed: 0.5,
        glassTint: 0xf7e4dc,
        wireOpacity: 0.18
      }
    ];

    const activeShapes = isSmallScreen ? shapes.slice(0, 2) : shapes;
    activeShapes.forEach((cfg, idx) => {
      const holder = new THREE.Group();
      holder.position.set(...cfg.pos);

      const glassMesh = new THREE.Mesh(
        cfg.geo,
        createGlassMaterial(cfg.glassTint, 0.54)
      );
      holder.add(glassMesh);

      if (cfg.geo.type !== "TorusKnotGeometry" && cfg.geo.type !== "TorusGeometry") {
        holder.add(createWireOverlay(cfg.geo, 0xd4785b, cfg.wireOpacity));
      }

      parallaxGroup.add(holder);
      floatItems.push({
        mesh: holder,
        baseY: cfg.pos[1],
        rotSpeed: cfg.rotSpeed,
        floatAmp: cfg.floatAmp,
        floatSpeed: cfg.floatSpeed,
        phase: idx * 1.4
      });
    });

    // Smooth 3D architectural curves sweeping subtly behind the page
    const curveConfigs = [
      {
        pts: [
          new THREE.Vector3(-9, 3.5, -6),
          new THREE.Vector3(-3, 1.2, -4.5),
          new THREE.Vector3(3.5, 2.8, -5.5),
          new THREE.Vector3(9, 0.4, -7)
        ],
        radius: 0.032,
        color: 0xd4785b,
        opacity: 0.22
      },
      {
        pts: [
          new THREE.Vector3(-8.5, -2.8, -5.5),
          new THREE.Vector3(-2, -1.1, -4.2),
          new THREE.Vector3(4, -3.2, -5.8),
          new THREE.Vector3(9.5, -1.4, -6.8)
        ],
        radius: 0.026,
        color: 0xb85d40,
        opacity: 0.16
      }
    ];

    const ribbonGroup = new THREE.Group();
    curveConfigs.forEach((c) => {
      const spline = new THREE.CatmullRomCurve3(c.pts);
      const tubeGeo = new THREE.TubeGeometry(spline, 64, c.radius, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: c.color,
        transparent: true,
        opacity: c.opacity
      });
      ribbonGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
    });
    parallaxGroup.add(ribbonGroup);

    // Floating depth particles in coral and charcoal
    function buildParticles(count, colorHex, hexStr, size, spreadZ) {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 18;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
        positions[i * 3 + 2] = -1.5 - Math.random() * spreadZ;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        size,
        map: createSoftDotTexture(hexStr),
        color: colorHex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false
      });
      return new THREE.Points(geo, mat);
    }

    const coralCount = isSmallScreen ? 32 : 76;
    const inkCount = isSmallScreen ? 18 : 42;
    const coralParticles = buildParticles(
      coralCount,
      0xd4785b,
      "rgba(212, 120, 91, 0.9)",
      0.17,
      8
    );
    const inkParticles = buildParticles(
      inkCount,
      0x141312,
      "rgba(20, 19, 18, 0.65)",
      0.11,
      10
    );
    parallaxGroup.add(coralParticles, inkParticles);

    let targetMx = 0;
    let targetMy = 0;
    let curMx = 0;
    let curMy = 0;
    let pageHidden = document.hidden;

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", () => {
      pageHidden = document.hidden;
    });

    if (!reducedMotion && !isSmallScreen) {
      window.addEventListener(
        "pointermove",
        (e) => {
          targetMx = (e.clientX / window.innerWidth) * 2 - 1;
          targetMy = (e.clientY / window.innerHeight) * 2 - 1;
        },
        { passive: true }
      );
    }

    onResize();

    const clock = new THREE.Clock();
    const animate = () => {
      if (reducedMotion) {
        renderer.render(scene, camera);
        return;
      }

      window.requestAnimationFrame(animate);
      if (pageHidden) return;

      const t = clock.getElapsedTime();
      curMx += (targetMx - curMx) * 0.045;
      curMy += (targetMy - curMy) * 0.045;

      const scrollOffset = (window.scrollY || 0) * 0.0014;
      parallaxGroup.position.x = curMx * -0.45;
      parallaxGroup.position.y = curMy * 0.32 + scrollOffset * 0.6;
      parallaxGroup.rotation.y = curMx * 0.06;
      parallaxGroup.rotation.x = curMy * 0.04;

      floatItems.forEach((item) => {
        item.mesh.rotation.x = t * item.rotSpeed[0] + item.phase;
        item.mesh.rotation.y = t * item.rotSpeed[1] + item.phase;
        item.mesh.position.y =
          item.baseY + Math.sin(t * item.floatSpeed + item.phase) * item.floatAmp;
      });

      ribbonGroup.rotation.z = Math.sin(t * 0.18) * 0.04;
      coralParticles.rotation.y = t * 0.018;
      inkParticles.rotation.y = -t * 0.012;

      renderer.render(scene, camera);
    };

    animate();
  }

  function initHeroThreeStage() {
    const canvas = document.getElementById("hero-3d-canvas");
    const stage = document.getElementById("hero-3d-stage");
    if (!canvas) return;

    const renderer = createRenderer(canvas, isSmallScreen ? 1.35 : 1.75);
    if (!renderer) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
    camera.position.set(0, 0, 7.2);

    addWarmStudioLights(scene);

    const rig = new THREE.Group();
    scene.add(rig);

    // Sculptural frosted glass icosahedron core behind the portrait
    const coreGeo = new THREE.IcosahedronGeometry(1.42, 0);
    const coreGlass = new THREE.Mesh(
      coreGeo,
      createGlassMaterial(0xffffff, 0.42)
    );
    const coreWire = createWireOverlay(coreGeo, 0xd4785b, 0.52);
    const coreGroup = new THREE.Group();
    coreGroup.add(coreGlass, coreWire);
    rig.add(coreGroup);

    // Delicate orbital ring & sculptural halo curves
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xd4785b,
      metalness: 0.35,
      roughness: 0.28,
      transparent: true,
      opacity: 0.55
    });
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.05, 0.022, 16, 96),
      ringMat
    );
    outerRing.rotation.set(Math.PI * 0.37, -0.25, 0);
    rig.add(outerRing);

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.72, 0.016, 16, 84),
      new THREE.MeshStandardMaterial({
        color: 0xb85d40,
        metalness: 0.25,
        roughness: 0.35,
        transparent: true,
        opacity: 0.42
      })
    );
    innerRing.rotation.set(-Math.PI * 0.32, 0.42, 0);
    rig.add(innerRing);

    // Small floating glass satellites orbiting Hero core
    const satGeo = new THREE.OctahedronGeometry(0.18, 0);
    const satellites = Array.from({ length: isSmallScreen ? 3 : 5 }, (_, i) => {
      const sat = new THREE.Group();
      sat.add(
        new THREE.Mesh(satGeo, createGlassMaterial(0xfff5ef, 0.72)),
        createWireOverlay(satGeo, 0xd4785b, 0.45)
      );
      rig.add(sat);
      return {
        group: sat,
        angle: (i / 5) * Math.PI * 2,
        radius: 2.15 + (i % 2) * 0.25,
        speed: 0.28 + i * 0.04,
        yOffset: ((i % 3) - 1) * 0.55
      };
    });

    let targetMx = 0;
    let targetMy = 0;
    let curMx = 0;
    let curMy = 0;
    let pageHidden = document.hidden;

    const onResize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height, false);
    };

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", () => {
      pageHidden = document.hidden;
    });

    if (!reducedMotion && !isSmallScreen) {
      window.addEventListener(
        "pointermove",
        (e) => {
          targetMx = (e.clientX / window.innerWidth) * 2 - 1;
          targetMy = (e.clientY / window.innerHeight) * 2 - 1;
        },
        { passive: true }
      );
    }

    onResize();

    const clock = new THREE.Clock();
    const animate = () => {
      if (reducedMotion) {
        renderer.render(scene, camera);
        return;
      }

      window.requestAnimationFrame(animate);
      if (pageHidden) return;

      const t = clock.getElapsedTime();
      curMx += (targetMx - curMx) * 0.06;
      curMy += (targetMy - curMy) * 0.06;

      if (stage && !isSmallScreen) {
        const rx = (-curMy * 5.5).toFixed(2);
        const ry = (curMx * 7.5).toFixed(2);
        stage.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      }

      coreGroup.rotation.y = t * 0.26 + curMx * 0.4;
      coreGroup.rotation.x = Math.sin(t * 0.4) * 0.14 + curMy * 0.28;
      coreGroup.position.y = Math.sin(t * 0.85) * 0.08;

      outerRing.rotation.z = t * 0.16;
      innerRing.rotation.z = -t * 0.22;

      rig.rotation.y = curMx * 0.18;
      rig.rotation.x = curMy * 0.12;

      satellites.forEach((s) => {
        const a = s.angle + t * s.speed;
        s.group.position.set(
          Math.cos(a) * s.radius,
          s.yOffset + Math.sin(a * 1.6) * 0.28,
          Math.sin(a) * s.radius * 0.55
        );
        s.group.rotation.x = t * 0.6;
        s.group.rotation.y = t * 0.8;
      });

      renderer.render(scene, camera);
    };

    animate();
  }

  initAmbientScene();
  initHeroThreeStage();
})();
