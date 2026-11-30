(() => {
  // A continuous 3D camera journey. The document remains readable and accessible;
  // scroll position drives the camera through a single persistent Three.js world.
  if (!window.THREE) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'cinematic-world';
  canvas.setAttribute('aria-hidden', 'true');
  const hud = document.createElement('div');
  hud.className = 'cinematic-world__readout';
  hud.setAttribute('aria-hidden', 'true');
  hud.innerHTML = '<span>WORLD // 01</span><strong>ORIGIN — NEPAL</strong><small>SCROLL TO TRAVEL</small>';
  document.body.prepend(canvas, hud);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (_) {
    canvas.remove(); hud.remove(); return;
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x030305, 0.00135);
  const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 260);
  camera.position.set(0, 0, 9);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.15 : 1.45));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.setClearColor(0x000000, 0);

  scene.add(new THREE.AmbientLight(0x777078, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 2.0);
  key.position.set(-7, 8, 12); scene.add(key);
  const redLight = new THREE.PointLight(0xb00020, 5, 48);
  redLight.position.set(4, 1, -8); scene.add(redLight);
  const farLight = new THREE.PointLight(0xf4f4f5, 2.4, 60);
  farLight.position.set(-5, 4, -80); scene.add(farLight);

  const world = new THREE.Group();
  scene.add(world);
  const red = 0xb00020, white = 0xf4f4f5, dark = 0x10070a;
  const material = (color, roughness = .72, metalness = .18) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const addPlanet = (x, y, z, radius, color, ringed = false) => {
    const group = new THREE.Group(); group.position.set(x, y, z); world.add(group);
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 48), material(color, .88, .12));
    group.add(sphere);
    const haze = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.045, 48, 32),
      new THREE.MeshBasicMaterial({ color: red, transparent: true, opacity: .11, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    group.add(haze);
    if (ringed) {
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.48, radius * .012, 8, 160),
        new THREE.MeshBasicMaterial({ color: white, transparent: true, opacity: .58 }));
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.7, radius * .006, 6, 160),
        new THREE.MeshBasicMaterial({ color: red, transparent: true, opacity: .85 }));
      r1.rotation.set(1.18, .2, -.3); r2.rotation.copy(r1.rotation); group.add(r1, r2);
    }
    return group;
  };

  // Hero: a large physical-looking red world, framed to the right of the existing copy.
  const heroPlanet = addPlanet(3.45, .05, -5.5, 2.55, 0x510817, true);
  const heroMoon = new THREE.Mesh(new THREE.SphereGeometry(.36, 32, 24), material(0xbfc0c4, .98, .02));
  heroMoon.position.set(6.05, 1.55, -4.6); world.add(heroMoon);
  const heroOrbit = new THREE.Mesh(new THREE.TorusGeometry(3.65, .012, 8, 180),
    new THREE.MeshBasicMaterial({ color: white, transparent: true, opacity: .34 }));
  heroOrbit.position.set(3.45, .05, -5.5); heroOrbit.rotation.set(1.23, .15, -.25); world.add(heroOrbit);

  // Spatial landmarks form one continuous route through the portfolio sections.
  const portal = (z, x, radius, tilt = .35) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius + i * .42, i === 1 ? .018 : .009, 8, 180),
        new THREE.MeshBasicMaterial({ color: i === 1 ? white : red, transparent: true, opacity: i === 1 ? .48 : .68 }));
      ring.rotation.set(tilt + i * .08, .18, -.22); g.add(ring);
    }
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(.12, 1),
      new THREE.MeshBasicMaterial({ color: white, wireframe: true, transparent: true, opacity: .85 }));
    g.add(core); return g;
  };
  const aboutGate = portal(-25, -2.1, 3.0, .65);
  const skillPlanet = addPlanet(2.5, .35, -47, 1.75, 0x390712, true);
  const labShard = new THREE.Mesh(new THREE.IcosahedronGeometry(2.35, 1),
    new THREE.MeshStandardMaterial({ color: 0x5d0719, roughness: .35, metalness: .55, flatShading: true, wireframe: false }));
  labShard.position.set(-2.6, .1, -68); labShard.rotation.set(.3, .4, .2); world.add(labShard);
  const projectGate = portal(-89, 2.2, 3.8, 1.0);
  const githubPlanet = addPlanet(-2.4, -.2, -111, 1.3, 0x4a0716, false);
  const eduMoon = new THREE.Mesh(new THREE.SphereGeometry(1.65, 48, 32), material(0x77777d, .98, .04));
  eduMoon.position.set(2.1, .4, -132); world.add(eduMoon);
  const certGate = portal(-151, -2.1, 2.5, .45);
  const journeyCore = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 1),
    new THREE.MeshStandardMaterial({ color: 0x65091c, roughness: .28, metalness: .68, flatShading: true }));
  journeyCore.position.set(2.4, 0, -171); world.add(journeyCore);
  const contactSun = new THREE.Mesh(new THREE.SphereGeometry(3.0, 48, 32),
    new THREE.MeshBasicMaterial({ color: 0x7b0b22, transparent: true, opacity: .72 }));
  contactSun.position.set(-1.2, .1, -194); world.add(contactSun);
  const contactHalo = new THREE.Mesh(new THREE.TorusGeometry(4.2, .018, 8, 180),
    new THREE.MeshBasicMaterial({ color: white, transparent: true, opacity: .48 }));
  contactHalo.position.copy(contactSun.position); contactHalo.rotation.set(1.1, .3, .2); world.add(contactHalo);

  // Deep-space star field distributed along the entire camera route.
  const starCount = innerWidth < 768 ? 900 : 1700;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - .5) * 44;
    starPositions[i * 3 + 1] = (Math.random() - .5) * 28;
    starPositions[i * 3 + 2] = 14 - Math.random() * 230;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: white, size: .035, transparent: true, opacity: .72 }));
  world.add(stars);

  // A pair of long, subtly glowing rails gives the camera a sense of forward motion.
  const railMaterial = new THREE.MeshBasicMaterial({ color: red, transparent: true, opacity: .22 });
  [-1, 1].forEach(side => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 220, 8), railMaterial);
    rail.rotation.x = Math.PI / 2; rail.position.set(side * 7.5, -1.6, -92); world.add(rail);
  });

  const landmarks = [
    ['hero', '00 // ORIGIN', 'THE SIGNAL BEGINS'],
    ['about', '01 // IDENTITY', 'THE PERSON BEHIND THE BUILD'],
    ['skills', '02 // SYSTEMS', 'TOOLS · CRAFT · EXPERIMENTS'],
    ['cyber-lab', '03 // SECURITY', 'OBSERVE · TEST · UNDERSTAND'],
    ['projects', '04 // BUILDS', 'IDEAS TURNED INTO SYSTEMS'],
    ['github', '05 // CODEBASE', 'PUBLIC WORKBENCH'],
    ['education', '06 // FOUNDATION', 'LEARNING IN MOTION'],
    ['certifications', '07 // CREDENTIALS', 'PROOF OF PROGRESS'],
    ['journey', '08 // LONG RANGE', 'THE MISSION CONTINUES'],
    ['contact', '09 // CONNECTION', 'OPEN A CHANNEL']
  ];
  const sections = landmarks.map(([id]) => document.getElementById(id)).filter(Boolean);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let scrollTarget = 0, currentProgress = 0, frame = 0, lastScroll = -1;
  const readoutTop = hud.querySelector('span'), readoutTitle = hud.querySelector('strong'), readoutHint = hud.querySelector('small');

  function measure() {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    scrollTarget = clamp(scrollY / max, 0, 1);
  }
  function resize() {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.1 : 1.45));
    renderer.setSize(innerWidth, innerHeight, false); measure(); render();
  }
  function updateHud() {
    const mid = innerHeight * .52;
    let active = landmarks[0];
    for (const item of landmarks) {
      const el = document.getElementById(item[0]);
      if (el && el.getBoundingClientRect().top <= mid) active = item;
    }
    readoutTop.textContent = active[1];
    readoutTitle.textContent = active[2];
    readoutHint.textContent = 'SCROLL TO TRAVEL';
    hud.classList.toggle('is-visible', scrollY > innerHeight * .32);
  }
  function render() {
    const progress = currentProgress;
    const z = 9 - progress * 211;
    const x = Math.sin(progress * Math.PI * 5.2) * .9;
    const y = Math.sin(progress * Math.PI * 3.4) * .34;
    camera.position.set(x, y, z);
    camera.lookAt(x + Math.sin(progress * Math.PI * 4.6) * .34, y, z - 12);
    heroPlanet.rotation.y += reduced ? 0 : .0008;
    heroMoon.rotation.y += reduced ? 0 : .0014;
    skillPlanet.rotation.y += reduced ? 0 : .0007;
    labShard.rotation.x += reduced ? 0 : .00035;
    labShard.rotation.y += reduced ? 0 : .00055;
    projectGate.rotation.z += reduced ? 0 : .00025;
    githubPlanet.rotation.y += reduced ? 0 : .0008;
    journeyCore.rotation.y += reduced ? 0 : .0007;
    renderer.render(scene, camera);
    updateHud();
  }
  function tick() {
    frame = 0;
    if (document.hidden) return;
    const delta = scrollTarget - currentProgress;
    currentProgress += reduced ? delta : delta * .105;
    render();
    if (Math.abs(delta) > .00012 || !reduced) frame = requestAnimationFrame(tick);
  }
  function wake() { measure(); if (!frame && !document.hidden) frame = requestAnimationFrame(tick); }
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', resize, { passive: true });
  addEventListener('load', wake, { once: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  resize(); wake();
  addEventListener('pagehide', () => {
    if (frame) cancelAnimationFrame(frame);
    renderer.dispose(); starGeo.dispose();
  }, { once: true });
})();