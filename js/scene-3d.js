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
    const hemi = new THREE.HemisphereLight(0xf5f5f2, 0x101b13, 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xf5f5f2, 1.3);
    key.position.set(6, 9, 8);
    scene.add(key);

    const forestRim = new THREE.PointLight(0x285a32, 3.0, 28, 1.6);
    forestRim.position.set(-5, 3, 4);
    scene.add(forestRim);

    const oliveLimeFill = new THREE.PointLight(0xdfff70, 1.35, 24, 1.7);
    oliveLimeFill.position.set(5, -4, 5);
    scene.add(oliveLimeFill);
  }

  function createGlassMaterial(tint = 0x101b13, opacity = 0.28) {
    return new THREE.MeshPhysicalMaterial({
      color: tint,
      metalness: 0.08,
      roughness: 0.2,
      transparent: true,
      opacity,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      reflectivity: 0.82,
      ior: 1.46
    });
  }

  function createWireOverlay(geometry, color = 0xdfff70, opacity = 0.16) {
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
        glassTint: 0x162619,
        wireOpacity: 0.16
      },
      {
        geo: new THREE.TorusKnotGeometry(0.78, 0.22, 84, 14),
        pos: [5.5, -1.6, -3.2],
        rotSpeed: [-0.14, 0.19],
        floatAmp: 0.28,
        floatSpeed: 0.55,
        glassTint: 0x1b2c1e,
        wireOpacity: 0.14
      },
      {
        geo: new THREE.OctahedronGeometry(0.95, 0),
        pos: [-5.1, -3.5, -2.0],
        rotSpeed: [0.2, -0.17],
        floatAmp: 0.22,
        floatSpeed: 0.72,
        glassTint: 0x162619,
        wireOpacity: 0.18
      },
      {
        geo: new THREE.TorusGeometry(0.92, 0.12, 18, 56),
        pos: [5.2, 3.6, -4.4],
        rotSpeed: [0.12, 0.15],
        floatAmp: 0.2,
        floatSpeed: 0.5,
        glassTint: 0x1b2c1e,
        wireOpacity: 0.14
      }
    ];

    const activeShapes = isSmallScreen ? shapes.slice(0, 2) : shapes;
    activeShapes.forEach((cfg, idx) => {
      const holder = new THREE.Group();
      holder.position.set(...cfg.pos);

      const glassMesh = new THREE.Mesh(
        cfg.geo,
        createGlassMaterial(cfg.glassTint, 0.34)
      );
      holder.add(glassMesh);

      if (cfg.geo.type !== "TorusKnotGeometry" && cfg.geo.type !== "TorusGeometry") {
        holder.add(createWireOverlay(cfg.geo, 0xdfff70, cfg.wireOpacity));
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
        color: 0x3b6328,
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
        color: 0xdfff70,
        opacity: 0.1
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
      0xdfff70,
      "rgba(223, 255, 112, 0.72)",
      0.15,
      8
    );
    const inkParticles = buildParticles(
      inkCount,
      0xa5a89f,
      "rgba(165, 168, 159, 0.45)",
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
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 45);
    camera.position.set(0, 0, 8.6);

    addWarmStudioLights(scene);

    const rig = new THREE.Group();
    scene.add(rig);

    // Subtle soft atmospheric back-torus framed behind the lower shoulders (face stays clear)
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.1, 0.014, 18, 96),
      new THREE.MeshStandardMaterial({
        color: 0xdfff70,
        metalness: 0.2,
        roughness: 0.42,
        transparent: true,
        opacity: 0.16
      })
    );
    haloRing.position.set(0, -0.38, -0.6);
    haloRing.rotation.set(Math.PI * 0.39, -0.22, 0);
    rig.add(haloRing);

    const secondaryRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.01, 16, 84),
      new THREE.MeshStandardMaterial({
        color: 0x3b6328,
        metalness: 0.2,
        roughness: 0.45,
        transparent: true,
        opacity: 0.26
      })
    );
    secondaryRing.position.set(0, -0.42, -0.8);
    secondaryRing.rotation.set(-Math.PI * 0.34, 0.36, 0);
    rig.add(secondaryRing);

    // Smooth subtle 3D spline ribbon sweeping softly behind the lower shoulders
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.6, -1.25, -1.1),
      new THREE.Vector3(-1.1, -0.55, -0.8),
      new THREE.Vector3(1.2, -0.85, -0.7),
      new THREE.Vector3(2.6, -0.25, -1.2)
    ]);
    const ribbonMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 56, 0.016, 8, false),
      new THREE.MeshBasicMaterial({
        color: 0xdfff70,
        transparent: true,
        opacity: 0.14
      })
    );
    rig.add(ribbonMesh);

    // Frosted glass 3D accents positioned gracefully around the silhouette margins (zero overlap with face)
    const accentConfigs = [
      {
        geo: new THREE.IcosahedronGeometry(0.68, 0),
        pos: [-1.95, -0.65, -1.5],
        wireOpacity: 0.14,
        glassOpacity: 0.28,
        floatAmp: 0.14,
        speed: 0.22
      },
      {
        geo: new THREE.OctahedronGeometry(0.46, 0),
        pos: [2.05, -0.15, -1.0],
        wireOpacity: 0.18,
        glassOpacity: 0.34,
        floatAmp: 0.16,
        speed: -0.26
      },
      {
        geo: new THREE.IcosahedronGeometry(0.32, 0),
        pos: [1.88, 1.32, -2.1],
        wireOpacity: 0.15,
        glassOpacity: 0.26,
        floatAmp: 0.12,
        speed: 0.18
      },
      {
        geo: new THREE.DodecahedronGeometry(0.28, 0),
        pos: [-1.82, 1.15, -2.2],
        wireOpacity: 0.12,
        glassOpacity: 0.24,
        floatAmp: 0.11,
        speed: -0.19
      }
    ];

    const activeAccents = isSmallScreen ? accentConfigs.slice(0, 2) : accentConfigs;
    const accents = activeAccents.map((cfg, idx) => {
      const grp = new THREE.Group();
      grp.position.set(...cfg.pos);
      grp.add(
        new THREE.Mesh(cfg.geo, createGlassMaterial(0x162619, cfg.glassOpacity)),
        createWireOverlay(cfg.geo, 0xdfff70, cfg.wireOpacity)
      );
      rig.add(grp);
      return {
        group: grp,
        baseY: cfg.pos[1],
        floatAmp: cfg.floatAmp,
        speed: cfg.speed,
        phase: idx * 1.5
      };
    });

    // Subtle soft glowing halo particles drifting outside the portrait center
    const orbitSatGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const orbitSatMat = createGlassMaterial(0xdfff70, 0.42);
    const satellites = Array.from({ length: isSmallScreen ? 4 : 7 }, (_, i) => {
      const sat = new THREE.Mesh(orbitSatGeo, orbitSatMat);
      rig.add(sat);
      return {
        mesh: sat,
        angle: (i / 7) * Math.PI * 2,
        radiusX: 2.15 + (i % 2) * 0.3,
        radiusZ: 0.7,
        speed: 0.22 + i * 0.03,
        yBase: -0.45 + ((i % 3) - 1) * 0.48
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
      rig.scale.setScalar(rect.width < 340 ? 0.86 : 1);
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
      curMx += (targetMx - curMx) * 0.05;
      curMy += (targetMy - curMy) * 0.05;

      if (stage && !isSmallScreen) {
        const rx = (-curMy * 4.5).toFixed(2);
        const ry = (curMx * 6.0).toFixed(2);
        stage.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      }

      haloRing.rotation.z = t * 0.12;
      secondaryRing.rotation.z = -t * 0.16;
      ribbonMesh.rotation.y = Math.sin(t * 0.2) * 0.05;

      rig.rotation.y = curMx * 0.14;
      rig.rotation.x = curMy * 0.1;

      accents.forEach((a) => {
        a.group.position.y =
          a.baseY + Math.sin(t * 0.65 + a.phase) * a.floatAmp;
        a.group.rotation.x = t * a.speed + a.phase;
        a.group.rotation.y = t * (a.speed * 1.25);
      });

      satellites.forEach((s) => {
        const a = s.angle + t * s.speed;
        s.mesh.position.set(
          Math.cos(a) * s.radiusX,
          s.yBase + Math.sin(a * 1.4) * 0.18,
          -0.6 + Math.sin(a) * s.radiusZ
        );
      });

      renderer.render(scene, camera);
    };

    animate();
  }

  initAmbientScene();
  initHeroThreeStage();
})();
