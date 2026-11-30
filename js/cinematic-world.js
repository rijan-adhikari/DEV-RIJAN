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

  // A distant Solar System with more natural planetary palettes and procedural surface detail.
  // The layout remains stylized for visibility, but materials, lighting and textures aim for a more
  // astronomical appearance rather than flat colored spheres.
  const solarSystem = new THREE.Group();
  solarSystem.position.set(-17.5, 7.5, -112);
  solarSystem.rotation.set(.28, -.16, -.34);
  world.add(solarSystem);

  const sun = new THREE.Mesh(new THREE.SphereGeometry(2.65, 96, 64),
    new THREE.MeshBasicMaterial({ color: 0xfff0c2 }));
  solarSystem.add(sun);
  const sunGlow = new THREE.Mesh(new THREE.SphereGeometry(3.35, 64, 48),
    new THREE.MeshBasicMaterial({ color: 0xffb45e, transparent: true, opacity: .13, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  solarSystem.add(sunGlow);
  const sunCorona = new THREE.Mesh(new THREE.SphereGeometry(3.8, 48, 32),
    new THREE.MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: .045, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  solarSystem.add(sunCorona);
  const sunLight = new THREE.PointLight(0xffd39a, 13, 100);
  sunLight.position.set(0, 0, 0);
  solarSystem.add(sunLight);

  // Create small equirectangular texture maps with planet-specific surface patterns.
  // Canvas textures keep this self-contained: no external image requests or downloads.
  function planetTexture(kind) {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const palettes = {
      mercury: ['#5e5a55','#aaa39a','#77716b','#d0c8bc'],
      venus: ['#a9824e','#d8bd86','#f0d9a6','#b99460'],
      earth: ['#071d49','#1763a0','#2f8c58','#a5a06a','#e5e1d4'],
      mars: ['#713b2b','#ad6044','#d18a62','#8b4937'],
      jupiter: ['#b58c69','#e0c2a0','#f0d9b8','#8b604b','#c69b79'],
      saturn: ['#a58c68','#d7c49c','#eee0bd','#8e785d'],
      uranus: ['#5b9fa8','#91c9ca','#b4dfd9','#6faeb5'],
      neptune: ['#163c86','#2858b5','#477bd2','#102e70']
    };
    const p=palettes[kind];
    const gradient=ctx.createLinearGradient(0,0,0,256);
    p.forEach((c,i)=>gradient.addColorStop(i/(p.length-1),c));
    ctx.fillStyle=gradient; ctx.fillRect(0,0,512,256);

    if(kind==='earth') {
      // Broad irregular continent silhouettes, repeated across the map seam.
      ctx.fillStyle='#56834b';
      const land=[
        [[45,66],[82,42],[119,49],[143,77],[129,105],[107,116],[91,150],[68,139],[55,111]],
        [[145,145],[174,132],[190,153],[184,190],[165,224],[151,199]],
        [[248,57],[278,43],[305,55],[326,78],[314,105],[291,111],[276,91],[253,91]],
        [[293,120],[329,112],[354,133],[347,168],[328,190],[306,172]],
        [[385,63],[418,48],[451,62],[466,91],[442,109],[414,99]],
        [[442,175],[465,164],[480,185],[465,210],[445,202]]
      ];
      land.forEach(poly=>{ctx.beginPath();poly.forEach((pt,i)=>i?ctx.lineTo(...pt):ctx.moveTo(...pt));ctx.closePath();ctx.fill();});
      ctx.globalAlpha=.26; ctx.fillStyle='#d9e8ed';
      for(let i=0;i<34;i++){const x=(i*83)%512,y=(i*47)%256;ctx.beginPath();ctx.ellipse(x,y,18+(i%5)*5,3+(i%3)*2,(i%7)*.3,0,Math.PI*2);ctx.fill();}
      ctx.globalAlpha=1;
    } else if(kind==='jupiter'||kind==='saturn'||kind==='uranus'||kind==='neptune') {
      // Gas/ice giant banding with soft turbulent edges.
      for(let i=0;i<46;i++){
        const y=i*6-2, wave=Math.sin(i*.72)*3.5;
        ctx.globalAlpha=.10+(i%4)*.035;
        ctx.fillStyle=p[(i+2)%p.length];
        ctx.fillRect(0,y+wave,512,2+(i%5));
      }
      if(kind==='jupiter'){
        ctx.globalAlpha=.78; ctx.fillStyle='#a95f45';
        ctx.beginPath();ctx.ellipse(342,145,35,13,-.12,0,Math.PI*2);ctx.fill();
        ctx.globalAlpha=.3;ctx.fillStyle='#f1d7b2';
        ctx.beginPath();ctx.ellipse(342,140,31,7,-.12,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
    } else if(kind==='mercury'||kind==='mars') {
      // Crater fields: overlapping shaded circles at varied scales.
      for(let i=0;i<115;i++){
        const x=(i*137)%512,y=(i*71)%256,r=2+(i%8)*1.8;
        ctx.globalAlpha=.10+(i%3)*.045;ctx.strokeStyle=i%2?'#281f1b':'#f1d5bd';ctx.lineWidth=1.5;
        ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();
        ctx.globalAlpha=.08;ctx.fillStyle='#241c18';ctx.beginPath();ctx.arc(x+1,y+1,r*.72,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
    } else {
      // Venus: dense, soft cloud streaks.
      for(let i=0;i<55;i++){
        ctx.globalAlpha=.08+(i%3)*.04;ctx.strokeStyle=i%2?'#f8e3b7':'#7e5a36';ctx.lineWidth=2+(i%4);
        ctx.beginPath();ctx.moveTo(0,i*5);ctx.bezierCurveTo(130,i*5-18,350,i*5+18,512,i*5-4);ctx.stroke();
      }
      ctx.globalAlpha=1;
    }
    // Subtle fine-grain variation prevents the maps looking perfectly smooth.
    for(let i=0;i<1800;i++){
      const v=(i*53)%512,w=(i*97)%256;
      ctx.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.035)';
      ctx.fillRect(v,w,1,1);
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return tex;
  }

  const solarBodies = [];
  const solarSpecs = [
    { name:'Mercury', kind:'mercury', orbit:4.1, radius:.24, speed:.010 },
    { name:'Venus', kind:'venus', orbit:5.6, radius:.38, speed:.0075 },
    { name:'Earth', kind:'earth', orbit:7.5, radius:.43, speed:.006 },
    { name:'Mars', kind:'mars', orbit:9.5, radius:.32, speed:.0048 },
    { name:'Jupiter', kind:'jupiter', orbit:12.8, radius:1.05, speed:.0032 },
    { name:'Saturn', kind:'saturn', orbit:16.2, radius:.82, speed:.0025 },
    { name:'Uranus', kind:'uranus', orbit:19.1, radius:.58, speed:.0019 },
    { name:'Neptune', kind:'neptune', orbit:21.8, radius:.56, speed:.0015 }
  ];
  solarSpecs.forEach((spec,index)=>{
    const orbit=new THREE.Group();
    orbit.rotation.z=(index%2?1:-1)*(.035+index*.012);
    solarSystem.add(orbit);
    const track=new THREE.Mesh(
      new THREE.TorusGeometry(spec.orbit,.009,6,200),
      new THREE.MeshBasicMaterial({color:0xb8b3ac,transparent:true,opacity:.13})
    );
    track.rotation.x=Math.PI/2; orbit.add(track);

    const texture=planetTexture(spec.kind);
    const planetMat=new THREE.MeshStandardMaterial({
      map:texture, roughness:spec.kind==='earth'?.94:.88, metalness:0,
      emissive:0x080808, emissiveIntensity:.12
    });
    const planet=new THREE.Mesh(new THREE.SphereGeometry(spec.radius,64,48),planetMat);
    planet.position.set(spec.orbit,0,0); orbit.add(planet);

    // Thin atmospheric limb on Earth, Venus and the ice giants.
    const atmospheres={
      Earth:0x6da9dc, Venus:0xd9b77d, Uranus:0x8bd3d5, Neptune:0x4d79d8
    };
    if(atmospheres[spec.name]){
      const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(spec.radius*1.035,48,32),
        new THREE.MeshBasicMaterial({color:atmospheres[spec.name],transparent:true,opacity:.10,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false}));
      planet.add(atmosphere);
    }
    if(spec.name==='Saturn'){
      const ringMat=new THREE.MeshStandardMaterial({color:0xc9b58e,roughness:.94,metalness:0,side:THREE.DoubleSide});
      const rings=new THREE.Mesh(new THREE.RingGeometry(spec.radius*1.18,spec.radius*2.05,128),
        ringMat);
      rings.rotation.x=Math.PI/2.35;
      rings.material.opacity=.82; rings.material.transparent=true;
      planet.add(rings);
      const outerRing=new THREE.Mesh(new THREE.RingGeometry(spec.radius*2.08,spec.radius*2.2,128),
        new THREE.MeshBasicMaterial({color:0x9d8b70,transparent:true,opacity:.32,side:THREE.DoubleSide}));
      outerRing.rotation.copy(rings.rotation); planet.add(outerRing);
    }
    solarBodies.push({orbit,planet,speed:spec.speed});
  });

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
    const z = 9 - progress * 180;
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
    if (!reduced) solarBodies.forEach(body => {
      body.orbit.rotation.y += body.speed;
      body.planet.rotation.y += body.speed * 1.8;
    });
    sun.rotation.y += reduced ? 0 : .00025;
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