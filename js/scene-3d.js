import * as THREE from "./vendor/three.module.min.js";

(() => {
  const PALETTE = {
    black: 0x030504,
    forest: 0x101b13,
    olive: 0x35472b,
    lime: 0xdfff70,
    grey: 0xa5a89f
  };

  const reducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const isSmallScreen = window.innerWidth < 768;

  function createSoftDotTexture(rgbaColor) {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grad.addColorStop(0, rgbaColor);
    grad.addColorStop(0.42, rgbaColor);
    grad.addColorStop(1, "rgba(3, 5, 4, 0)");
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
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      return renderer;
    } catch {
      return null;
    }
  }

  function addStudioLights(scene) {
    const hemi = new THREE.HemisphereLight(PALETTE.grey, PALETTE.black, 1.1);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xeef2ec, 1.25);
    key.position.set(5, 8, 7);
    scene.add(key);

    const forestLight = new THREE.PointLight(0x284e30, 3.2, 30, 1.5);
    forestLight.position.set(-6, 3, 5);
    scene.add(forestLight);

    const oliveLight = new THREE.PointLight(PALETTE.olive, 2.6, 26, 1.5);
    oliveLight.position.set(6, -3, 4);
    scene.add(oliveLight);

    const rimLime = new THREE.PointLight(PALETTE.lime, 0.85, 22, 1.8);
    rimLime.position.set(0, -5, 6);
    scene.add(rimLime);
  }

  function createGlassMaterial(tint = PALETTE.forest, opacity = 0.34) {
    return new THREE.MeshPhysicalMaterial({
      color: tint,
      metalness: 0.14,
      roughness: 0.2,
      transparent: true,
      opacity,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
      reflectivity: 0.85,
      ior: 1.46
    });
  }

  function createMetallicMaterial(tint = PALETTE.olive, opacity = 0.32) {
    return new THREE.MeshStandardMaterial({
      color: tint,
      metalness: 0.55,
      roughness: 0.38,
      transparent: true,
      opacity
    });
  }

  function createWireOverlay(geometry, color = PALETTE.olive, opacity = 0.28) {
    const edges = new THREE.EdgesGeometry(geometry, 20);
    const mat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity
    });
    return new THREE.LineSegments(edges, mat);
  }

  function buildNetworkLines(points, color = PALETTE.olive, opacity = 0.22) {
    const positions = [];
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        if (points[i].distanceTo(points[j]) < 4.6) {
          positions.push(
            points[i].x,
            points[i].y,
            points[i].z,
            points[j].x,
            points[j].y,
            points[j].z
          );
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3)
    );
    const mat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity
    });
    return new THREE.LineSegments(geo, mat);
  }

  function buildPerspectiveGrid(width, depth, segsX, segsZ, color, opacity) {
    const positions = [];
    const halfW = width * 0.5;
    const halfD = depth * 0.5;
    for (let i = 0; i <= segsX; i++) {
      const x = -halfW + (i / segsX) * width;
      positions.push(x, 0, -halfD, x, 0, halfD);
    }
    for (let j = 0; j <= segsZ; j++) {
      const z = -halfD + (j / segsZ) * depth;
      positions.push(-halfW, 0, z, halfW, 0, z);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3)
    );
    const mat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity
    });
    return new THREE.LineSegments(geo, mat);
  }

  /* ========================================================================
     1. FULL-PAGE SCROLL-MAPPED 3D ARCHITECTURAL ENVIRONMENT (#bg-3d-canvas)
     ======================================================================== */
  function initAmbientScene() {
    const canvas = document.getElementById("bg-3d-canvas");
    if (!canvas) return;

    const renderer = createRenderer(canvas, isSmallScreen ? 1.25 : 1.65);
    if (!renderer) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      80
    );
    camera.position.set(0, 0, 12.5);

    addStudioLights(scene);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const animatedItems = [];
    const addFloatingObj = (obj, basePos, rotSpeed, floatAmp, floatSpeed, phase) => {
      obj.position.set(...basePos);
      worldGroup.add(obj);
      animatedItems.push({
        obj,
        baseY: basePos[1],
        rotSpeed,
        floatAmp,
        floatSpeed,
        phase
      });
    };

    // --- ZONE A (About Section ~ y: -3.2): Floating objects & interconnected network lines ---
    const aboutPts = [
      new THREE.Vector3(-6.2, -1.6, -3.5),
      new THREE.Vector3(-4.4, -3.1, -2.4),
      new THREE.Vector3(-6.0, -4.5, -4.0),
      new THREE.Vector3(5.8, -2.1, -3.6),
      new THREE.Vector3(4.5, -3.6, -2.2),
      new THREE.Vector3(6.1, -4.9, -4.2)
    ];
    if (!isSmallScreen) {
      const leftNet = buildNetworkLines(aboutPts.slice(0, 3), PALETTE.olive, 0.28);
      const rightNet = buildNetworkLines(aboutPts.slice(3, 6), PALETTE.grey, 0.16);
      worldGroup.add(leftNet, rightNet);
    }

    const aboutPoly = new THREE.Group();
    const aboutGeo = new THREE.IcosahedronGeometry(0.95, 0);
    aboutPoly.add(
      new THREE.Mesh(aboutGeo, createGlassMaterial(PALETTE.forest, 0.36)),
      createWireOverlay(aboutGeo, PALETTE.olive, 0.34)
    );
    addFloatingObj(aboutPoly, [-5.6, -3.2, -2.8], [0.1, 0.14], 0.2, 0.55, 0.4);

    const aboutSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 24),
      createGlassMaterial(PALETTE.olive, 0.42)
    );
    addFloatingObj(aboutSphere, [5.4, -3.4, -2.4], [0.06, 0.12], 0.22, 0.62, 1.8);

    // --- ZONE B (Skills Section ~ y: -7.2): Digital grid pattern & technical wireframes ---
    const skillsGrid = buildPerspectiveGrid(14, 7, 14, 7, PALETTE.olive, 0.14);
    skillsGrid.position.set(0, -7.8, -6.5);
    skillsGrid.rotation.set(0.58, 0.14, 0.04);
    worldGroup.add(skillsGrid);

    const skillWire = new THREE.Group();
    const octaGeo = new THREE.OctahedronGeometry(0.75, 0);
    skillWire.add(
      new THREE.Mesh(octaGeo, createGlassMaterial(PALETTE.forest, 0.28)),
      createWireOverlay(octaGeo, PALETTE.lime, 0.16)
    );
    addFloatingObj(skillWire, [5.6, -7.0, -3.0], [-0.12, 0.16], 0.18, 0.6, 2.5);

    // --- ZONE C (Projects Section ~ y: -11.4): Elegant 3D orbital rings & perspective frame ---
    const projOrbit = new THREE.Group();
    const projRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.02, 16, 80),
      createMetallicMaterial(PALETTE.olive, 0.42)
    );
    projRing1.rotation.set(1.1, 0.35, 0);
    const projRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.85, 0.015, 16, 64),
      createMetallicMaterial(PALETTE.lime, 0.18)
    );
    projRing2.rotation.set(-0.9, -0.45, 0);
    const projCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 20, 20),
      createGlassMaterial(PALETTE.olive, 0.48)
    );
    projOrbit.add(projRing1, projRing2, projCore);
    addFloatingObj(projOrbit, [-5.5, -11.2, -3.2], [0.08, 0.14], 0.22, 0.52, 0.9);

    const projKnot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.65, 0.18, 72, 12),
      createGlassMaterial(PALETTE.forest, 0.35)
    );
    addFloatingObj(projKnot, [5.8, -11.6, -3.8], [-0.1, 0.15], 0.2, 0.5, 3.2);

    // --- ZONE D (Education Section ~ y: -14.8): Quiet geometric lines & distraction-free depth ---
    if (!isSmallScreen) {
      const eduCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-8.0, -14.0, -5.8),
        new THREE.Vector3(-3.0, -15.2, -5.2),
        new THREE.Vector3(3.5, -14.4, -5.6),
        new THREE.Vector3(8.5, -15.5, -6.2)
      ]);
      const eduRibbon = new THREE.Mesh(
        new THREE.TubeGeometry(eduCurve, 56, 0.018, 8, false),
        new THREE.MeshBasicMaterial({
          color: PALETTE.olive,
          transparent: true,
          opacity: 0.24
        })
      );
      worldGroup.add(eduRibbon);
    }

    // --- ZONE E (Contact Section ~ y: -18.2): Minimal abstract 3D curves & soft spheres ---
    const contactCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-8.5, -17.6, -5.2),
      new THREE.Vector3(-2.5, -18.7, -4.4),
      new THREE.Vector3(2.8, -17.5, -4.8),
      new THREE.Vector3(8.8, -18.5, -5.8)
    ]);
    const contactTube = new THREE.Mesh(
      new THREE.TubeGeometry(contactCurve, 64, 0.024, 8, false),
      new THREE.MeshBasicMaterial({
        color: PALETTE.lime,
        transparent: true,
        opacity: 0.12
      })
    );
    worldGroup.add(contactTube);

    const contactSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 24, 24),
      createGlassMaterial(PALETTE.forest, 0.36)
    );
    addFloatingObj(contactSphere, [5.4, -18.0, -3.2], [0.05, 0.09], 0.16, 0.48, 4.1);

    // Subtle multi-layer vertical particle cloud spanning full document height
    function buildParticles(count, colorHex, rgbaStr, size) {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 18;
        positions[i * 3 + 1] = 4 - Math.random() * 24;
        positions[i * 3 + 2] = -2.2 - Math.random() * 8;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        size,
        map: createSoftDotTexture(rgbaStr),
        color: colorHex,
        transparent: true,
        opacity: 0.52,
        depthWrite: false
      });
      return new THREE.Points(geo, mat);
    }

    const oliveDust = buildParticles(
      isSmallScreen ? 22 : 56,
      PALETTE.olive,
      "rgba(53, 71, 43, 0.85)",
      0.16
    );
    const limeDust = buildParticles(
      isSmallScreen ? 10 : 24,
      PALETTE.lime,
      "rgba(223, 255, 112, 0.55)",
      0.11
    );
    const greyDust = buildParticles(
      isSmallScreen ? 12 : 28,
      PALETTE.grey,
      "rgba(165, 168, 159, 0.45)",
      0.1
    );
    worldGroup.add(oliveDust, limeDust, greyDust);

    let targetMx = 0;
    let targetMy = 0;
    let curMx = 0;
    let curMy = 0;
    let curScrollRatio = 0;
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
      curMx += (targetMx - curMx) * 0.04;
      curMy += (targetMy - curMy) * 0.04;

      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const targetScrollRatio = Math.min(1, Math.max(0, (window.scrollY || 0) / maxScroll));
      curScrollRatio += (targetScrollRatio - curScrollRatio) * 0.08;

      // Move smoothly through the 3D world chapters as the user scrolls
      worldGroup.position.y = curScrollRatio * 17.5 + curMy * 0.28;
      worldGroup.position.x = curMx * -0.4;
      worldGroup.rotation.y = curMx * 0.045;
      worldGroup.rotation.x = curMy * 0.03;

      animatedItems.forEach((item) => {
        item.obj.rotation.x = t * item.rotSpeed[0] + item.phase;
        item.obj.rotation.y = t * item.rotSpeed[1] + item.phase;
        item.obj.position.y =
          item.baseY + Math.sin(t * item.floatSpeed + item.phase) * item.floatAmp;
      });

      skillsGrid.rotation.z = Math.sin(t * 0.14) * 0.04;
      oliveDust.rotation.y = t * 0.012;
      limeDust.rotation.y = -t * 0.015;
      greyDust.rotation.y = t * 0.008;

      renderer.render(scene, camera);
    };

    animate();
  }

  /* ========================================================================
     2. HERO SECTION LAYERED 3D STAGE (#hero-3d-canvas) — FACE-SAFE FRAMING
     ======================================================================== */
  function initHeroThreeStage() {
    const canvas = document.getElementById("hero-3d-canvas");
    const stage = document.getElementById("hero-3d-stage");
    if (!canvas) return;

    const renderer = createRenderer(canvas, isSmallScreen ? 1.25 : 1.65);
    if (!renderer) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 0, 8.8);

    addStudioLights(scene);

    const rig = new THREE.Group();
    scene.add(rig);

    // Back-layer large geodesic architectural arc behind lower portrait silhouette
    const backShellGeo = new THREE.IcosahedronGeometry(2.35, 1);
    const backShell = createWireOverlay(backShellGeo, PALETTE.olive, 0.16);
    backShell.position.set(0, -0.55, -2.2);
    rig.add(backShell);

    // Dual layered translucent orbital rings positioned safely around lower shoulders
    const outerOrbit = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.016, 18, 96),
      createMetallicMaterial(PALETTE.olive, 0.38)
    );
    outerOrbit.position.set(0, -0.45, -0.8);
    outerOrbit.rotation.set(Math.PI * 0.39, -0.22, 0);
    rig.add(outerOrbit);

    const innerOrbit = new THREE.Mesh(
      new THREE.TorusGeometry(1.8, 0.011, 16, 84),
      createMetallicMaterial(PALETTE.lime, 0.16)
    );
    innerOrbit.position.set(0, -0.48, -1.0);
    innerOrbit.rotation.set(-Math.PI * 0.34, 0.36, 0);
    rig.add(innerOrbit);

    // Sweeping architectural 3D curve ribbon below shoulder plane
    const heroCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.6, -1.35, -1.2),
      new THREE.Vector3(-1.1, -0.65, -0.9),
      new THREE.Vector3(1.1, -0.95, -0.8),
      new THREE.Vector3(2.6, -0.35, -1.3)
    ]);
    const heroRibbon = new THREE.Mesh(
      new THREE.TubeGeometry(heroCurve, 56, 0.016, 8, false),
      new THREE.MeshBasicMaterial({
        color: PALETTE.lime,
        transparent: true,
        opacity: 0.14
      })
    );
    rig.add(heroRibbon);

    // Subtle interconnected constellation graph tucked on lower-side margins
    const constellationNodes = [
      new THREE.Vector3(-2.1, -0.9, -1.3),
      new THREE.Vector3(-1.6, 0.1, -1.6),
      new THREE.Vector3(-2.25, 0.9, -2.0),
      new THREE.Vector3(2.05, -0.7, -1.2),
      new THREE.Vector3(1.8, 0.25, -1.4),
      new THREE.Vector3(2.15, 1.15, -2.1)
    ];
    if (!isSmallScreen) {
      rig.add(buildNetworkLines(constellationNodes, PALETTE.olive, 0.28));
    }

    // Floating frosted dark-forest glass spheres & geometric accents framing the portrait (face stays clear)
    const accentSpecs = [
      {
        geo: new THREE.SphereGeometry(0.46, 24, 24),
        pos: [-2.05, -0.68, -1.4],
        mat: createGlassMaterial(PALETTE.forest, 0.44),
        wire: false,
        floatAmp: 0.14,
        speed: 0.16
      },
      {
        geo: new THREE.IcosahedronGeometry(0.48, 0),
        pos: [2.12, -0.18, -1.1],
        mat: createGlassMaterial(PALETTE.olive, 0.36),
        wire: true,
        wireColor: PALETTE.lime,
        wireOpacity: 0.16,
        floatAmp: 0.15,
        speed: -0.2
      },
      {
        geo: new THREE.SphereGeometry(0.24, 20, 20),
        pos: [1.95, 1.28, -2.0],
        mat: createGlassMaterial(PALETTE.olive, 0.38),
        wire: false,
        floatAmp: 0.11,
        speed: 0.18
      },
      {
        geo: new THREE.OctahedronGeometry(0.28, 0),
        pos: [-1.85, 1.12, -2.1],
        mat: createGlassMaterial(PALETTE.forest, 0.34),
        wire: true,
        wireColor: PALETTE.olive,
        wireOpacity: 0.26,
        floatAmp: 0.1,
        speed: -0.16
      }
    ];

    const activeAccents = isSmallScreen ? accentSpecs.slice(0, 2) : accentSpecs;
    const accents = activeAccents.map((spec, idx) => {
      const grp = new THREE.Group();
      grp.position.set(...spec.pos);
      grp.add(new THREE.Mesh(spec.geo, spec.mat));
      if (spec.wire) {
        grp.add(createWireOverlay(spec.geo, spec.wireColor, spec.wireOpacity));
      }
      rig.add(grp);
      return {
        group: grp,
        baseY: spec.pos[1],
        floatAmp: spec.floatAmp,
        speed: spec.speed,
        phase: idx * 1.45
      };
    });

    // Small muted orbiting particles along lower outer ellipse
    const orbGeo = new THREE.SphereGeometry(0.045, 12, 12);
    const orbMat = createMetallicMaterial(PALETTE.lime, 0.38);
    const orbiters = Array.from({ length: isSmallScreen ? 4 : 7 }, (_, i) => {
      const orb = new THREE.Mesh(orbGeo, orbMat);
      rig.add(orb);
      return {
        mesh: orb,
        angle: (i / 7) * Math.PI * 2,
        rx: 2.2 + (i % 2) * 0.26,
        rz: 0.65,
        speed: 0.18 + i * 0.025,
        yBase: -0.48 + ((i % 3) - 1) * 0.42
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

      backShell.rotation.y = t * 0.05;
      backShell.rotation.x = Math.sin(t * 0.12) * 0.08;
      outerOrbit.rotation.z = t * 0.1;
      innerOrbit.rotation.z = -t * 0.14;
      heroRibbon.rotation.y = Math.sin(t * 0.16) * 0.05;

      rig.rotation.y = curMx * 0.14;
      rig.rotation.x = curMy * 0.09;

      accents.forEach((a) => {
        a.group.position.y =
          a.baseY + Math.sin(t * 0.6 + a.phase) * a.floatAmp;
        a.group.rotation.x = t * a.speed + a.phase;
        a.group.rotation.y = t * (a.speed * 1.2);
      });

      orbiters.forEach((s) => {
        const a = s.angle + t * s.speed;
        s.mesh.position.set(
          Math.cos(a) * s.rx,
          s.yBase + Math.sin(a * 1.4) * 0.16,
          -0.65 + Math.sin(a) * s.rz
        );
      });

      renderer.render(scene, camera);
    };

    animate();
  }

  initAmbientScene();
  initHeroThreeStage();
})();
