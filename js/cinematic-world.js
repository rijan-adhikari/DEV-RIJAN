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
  hud.innerHTML = '<span>DEV RIJAN // FIELD LOG</span><strong>FROM NEPAL TO THE UNKNOWN</strong><small>SCROLL TO EXPLORE</small>';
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

  scene.add(new THREE.AmbientLight(0x777078, .42));
  const key = new THREE.DirectionalLight(0xffffff, 1.15);
  key.position.set(-7, 8, 12); scene.add(key);
  const redLight = new THREE.PointLight(0xb00020, 1.25, 30);
  redLight.position.set(4, 1, -8); scene.add(redLight);
  const farLight = new THREE.PointLight(0xf4f4f5, 1.1, 60);
  farLight.position.set(-5, 4, -80); scene.add(farLight);

  const textureLoader = new THREE.TextureLoader();
  textureLoader.setCrossOrigin('anonymous');
  const textureBase = 'https://cloud.solarsystemscope.com/textures/download/';
  const textureFiles = {
    sun: '2k_sun.jpg',
    mercury: '2k_mercury.jpg',
    venus: '2k_venus_surface.jpg',
    earth: '2k_earth_daymap.jpg',
    earthClouds: '2k_earth_clouds.jpg',
    mars: '2k_mars.jpg',
    jupiter: '2k_jupiter.jpg',
    saturn: '2k_saturn.jpg',
    saturnRings: '2k_saturn_ring_alpha.png',
    uranus: '2k_uranus.jpg',
    neptune: '2k_neptune.jpg',
    moon: '2k_moon.jpg',
    milkyWay: '2k_stars_milky_way.jpg'
  };
  const textureCache = new Map();
  function fallbackMap(name) {
    const canvas = document.createElement('canvas');
    canvas.width = 2048; canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const ocean = ctx.createLinearGradient(0, 0, 0, h);
    ocean.addColorStop(0, '#071a35'); ocean.addColorStop(.5, '#0b4772'); ocean.addColorStop(1, '#07162c');
    ctx.fillStyle = ocean; ctx.fillRect(0, 0, w, h);
    if (name === 'earth' || name === 'earthClouds') {
      const continents = [
        [[.08,.25],[.16,.13],[.24,.17],[.28,.29],[.25,.43],[.20,.52],[.17,.69],[.12,.62],[.10,.46]],
        [[.26,.55],[.32,.59],[.34,.72],[.31,.88],[.27,.78]],
        [[.43,.18],[.52,.13],[.59,.21],[.64,.35],[.60,.49],[.54,.52],[.51,.68],[.46,.57],[.43,.39]],
        [[.62,.18],[.73,.14],[.84,.22],[.91,.34],[.86,.48],[.76,.51],[.70,.42],[.65,.32]],
        [[.77,.55],[.84,.56],[.88,.67],[.84,.79],[.78,.75]]
      ];
      if (name === 'earth') {
        continents.forEach((poly,i) => {
          ctx.beginPath(); poly.forEach(([x,y],j)=>j?ctx.lineTo(x*w,y*h):ctx.moveTo(x*w,y*h)); ctx.closePath();
          const land=ctx.createLinearGradient(0,i*120,w,h);
          land.addColorStop(0,'#c4a46a'); land.addColorStop(.28,'#6f8b45'); land.addColorStop(.62,'#a88a55'); land.addColorStop(1,'#426b3c');
          ctx.fillStyle=land; ctx.fill();
          ctx.strokeStyle='rgba(225,205,151,.35)'; ctx.lineWidth=5; ctx.stroke();
        });
        for(let i=0;i<17000;i++){
          const x=Math.random()*w,y=Math.random()*h;
          ctx.fillStyle=Math.random()>.48?'rgba(220,190,120,.12)':'rgba(20,65,34,.13)';
          ctx.fillRect(x,y,2+Math.random()*8,2+Math.random()*5);
        }
      } else {
        ctx.clearRect(0,0,w,h);
        for(let i=0;i<1800;i++){
          const x=Math.random()*w,y=Math.random()*h;
          ctx.fillStyle='rgba(255,255,255,'+(Math.random()*.16)+')';
          ctx.beginPath();ctx.ellipse(x,y,12+Math.random()*55,2+Math.random()*9,Math.random(),0,Math.PI*2);ctx.fill();
        }
      }
    } else if (name === 'mars') {
      ctx.fillStyle='#a34f32';ctx.fillRect(0,0,w,h);
      for(let i=0;i<9000;i++){ctx.fillStyle=Math.random()>.5?'rgba(65,30,24,.2)':'rgba(231,157,91,.18)';ctx.fillRect(Math.random()*w,Math.random()*h,3+Math.random()*24,2+Math.random()*10);}
    } else {
      const colors={sun:['#fff0a6','#e97825'],jupiter:['#d9b88c','#81533a'],saturn:['#e0c99c','#92744d'],venus:['#e6c58b','#9a6840'],mercury:['#a8a39b','#55514d'],uranus:['#b8e2e4','#4d9da8'],neptune:['#477de0','#101c68'],moon:['#b7b4ad','#55545a'],milkyWay:['#101321','#020308']};
      const pair=colors[name]||['#a0a0a0','#303030'];ctx.fillStyle=pair[0];ctx.fillRect(0,0,w,h);
      for(let i=0;i<3000;i++){ctx.fillStyle=pair[1];ctx.globalAlpha=.08+Math.random()*.3;ctx.fillRect(Math.random()*w,Math.random()*h,10+Math.random()*100,2+Math.random()*18);}ctx.globalAlpha=1;
    }
    const texture=new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace; texture.needsUpdate=true; return texture;
  }
  function cityLightsMap() {
    const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#000';ctx.fillRect(0,0,2048,1024);
    for(let i=0;i<11500;i++){
      const x=Math.random()*2048,y=Math.random()*1024;
      const cluster=Math.sin(x*.009)*Math.cos(y*.013)+Math.random()*.8;
      if(cluster>.15){ctx.fillStyle=Math.random()>.8?'rgba(255,224,150,.95)':'rgba(255,190,90,.68)';ctx.fillRect(x,y,1+Math.random()*2.2,1+Math.random()*2.2);}
    }
    const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;return t;
  }
  const cityLights=cityLightsMap();
  function loadMap(name, srgb = true) {
    if (!textureCache.has(name)) {
      const texture = textureLoader.load(textureBase + textureFiles[name], undefined, undefined, () => {
        const fallback=fallbackMap(name); texture.image=fallback.image; texture.needsUpdate=true;
      });
      if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      textureCache.set(name, texture);
    }
    return textureCache.get(name);
  }
  const world = new THREE.Group();
  scene.add(world);
  const red = 0xb00020, white = 0xf4f4f5;
  const material = (color, roughness = .86, metalness = .02, mapName = null) => {
    const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    if (mapName) {
      mat.map = loadMap(mapName);
      mat.needsUpdate = true;
    }
    return mat;
  };
  const addPlanet = (x, y, z, radius, color, ringed = false, mapName = null) => {
    const group = new THREE.Group(); group.position.set(x, y, z); world.add(group);
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 72, 56), material(color, .9, .01, mapName));
    group.add(sphere);
    if (mapName === 'earth' || mapName === 'venus' || mapName === 'neptune') {
      const atmosphereColor = mapName === 'earth' ? 0x78b8ed : mapName === 'venus' ? 0xd5a66b : 0x547be1;
      const haze = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.025, 48, 32),
        new THREE.MeshBasicMaterial({ color: atmosphereColor, transparent: true, opacity: .075, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
      group.add(haze);
    }
    if (ringed) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.55, radius * .012, 8, 180),
        new THREE.MeshBasicMaterial({ color: 0xc5b7a6, transparent: true, opacity: .32 }));
      ring.rotation.set(1.18, .2, -.3); group.add(ring);
    }
    return group;
  };

  // Hero: a textured Martian world, framed to the right of the existing copy.
  const heroPlanet = addPlanet(3.45, .05, -5.5, 2.55, 0xffffff, false, 'mars');
  const heroMoon = new THREE.Mesh(new THREE.SphereGeometry(.36, 32, 24), material(0xffffff, .98, .0, 'moon'));
  heroMoon.position.set(6.25, 1.85, -4.7); world.add(heroMoon);
  const heroOrbit = new THREE.Mesh(new THREE.TorusGeometry(4.05, .009, 8, 180),
    new THREE.MeshBasicMaterial({ color: 0xbab3aa, transparent: true, opacity: .15 }));
  heroOrbit.position.set(3.45, .05, -5.5); heroOrbit.rotation.set(1.23, .15, -.25); world.add(heroOrbit);

  // Spatial landmarks form one continuous route through the portfolio sections.
  const portal = (z, x, radius, tilt = .35) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, .012, 6, 180),
      new THREE.MeshBasicMaterial({ color: 0x9d9690, transparent: true, opacity: .25 }));
    ring.rotation.set(tilt, .18, -.22); g.add(ring);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(.055, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xb00020, transparent: true, opacity: .8 }));
    beacon.position.set(radius, 0, 0); g.add(beacon);
    return g;
  };
  const aboutGate = portal(-25, -2.1, 3.0, .65);
  const skillPlanet = addPlanet(2.5, .35, -47, 1.75, 0xffffff, false, 'jupiter');
  const labShard = addPlanet(-2.6, .1, -68, 1.85, 0xffffff, false, 'mars');
  const projectGate = portal(-89, 2.2, 3.8, 1.0);
  const githubPlanet = addPlanet(-2.4, -.2, -111, 1.3, 0xffffff, false, 'earth');
  const eduMoon = new THREE.Mesh(new THREE.SphereGeometry(1.65, 64, 48), material(0xffffff, .98, .0, 'moon'));
  eduMoon.position.set(2.1, .4, -132); world.add(eduMoon);
  const certGate = portal(-151, -2.1, 2.5, .45);
  const journeyCore = new THREE.Mesh(new THREE.SphereGeometry(1.8, 64, 48), material(0xffffff, .9, .01, 'saturn'));
  journeyCore.position.set(2.4, 0, -171); world.add(journeyCore);
  const contactSun = new THREE.Mesh(new THREE.SphereGeometry(3.0, 48, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff, map: loadMap('sun'), transparent: true, opacity: .94 }));
  contactSun.position.set(-1.2, .1, -194); world.add(contactSun);
  const contactHalo = new THREE.Mesh(new THREE.TorusGeometry(4.2, .009, 8, 180),
    new THREE.MeshBasicMaterial({ color: 0xc9b8a8, transparent: true, opacity: .22 }));
  contactHalo.position.copy(contactSun.position); contactHalo.rotation.set(1.1, .3, .2); world.add(contactHalo);

  // A distant, restrained Solar System vista built from real mapped planetary surfaces.
  // Planetary textures: Solar System Scope, CC BY 4.0 (see public/ASSET-CREDITS.txt).
  const solarSystem = new THREE.Group();
  solarSystem.position.set(-4.2, 3.8, -112);
  solarSystem.scale.setScalar(.48);
  solarSystem.rotation.set(.18, -.12, -.24);
  world.add(solarSystem);

  const sun = new THREE.Mesh(new THREE.SphereGeometry(2.55, 96, 64),
    new THREE.MeshBasicMaterial({ map: loadMap('sun'), color: 0xffffff }));
  solarSystem.add(sun);
  const sunCorona = new THREE.Mesh(new THREE.SphereGeometry(3.0, 64, 48),
    new THREE.MeshBasicMaterial({ color: 0xffc17a, transparent: true, opacity: .055, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  solarSystem.add(sunCorona);
  const sunLight = new THREE.PointLight(0xffd4a1, 10, 90);
  solarSystem.add(sunLight);

  const solarBodies = [];
  const solarSpecs = [
    { name:'Mercury', map:'mercury', orbit:4.1, radius:.24, speed:.0010 },
    { name:'Venus', map:'venus', orbit:5.6, radius:.38, speed:.00075 },
    { name:'Earth', map:'earth', orbit:7.5, radius:.43, speed:.0006 },
    { name:'Mars', map:'mars', orbit:9.5, radius:.32, speed:.00048 },
    { name:'Jupiter', map:'jupiter', orbit:12.8, radius:1.05, speed:.00032 },
    { name:'Saturn', map:'saturn', orbit:16.2, radius:.82, speed:.00025 },
    { name:'Uranus', map:'uranus', orbit:19.1, radius:.58, speed:.00019 },
    { name:'Neptune', map:'neptune', orbit:21.8, radius:.56, speed:.00015 }
  ];
  solarSpecs.forEach((spec,index)=>{
    const orbit=new THREE.Group();
    orbit.rotation.z=(index%2?1:-1)*(.018+index*.009);
    solarSystem.add(orbit);
    const track=new THREE.Mesh(
      new THREE.TorusGeometry(spec.orbit,.008,5,180),
      new THREE.MeshBasicMaterial({color:0xbcb5aa,transparent:true,opacity:.10})
    );
    track.rotation.x=Math.PI/2; orbit.add(track);

    const planet=new THREE.Mesh(
      new THREE.SphereGeometry(spec.radius,64,48),
      new THREE.MeshStandardMaterial({map:loadMap(spec.map),roughness:.94,metalness:0})
    );
    planet.position.set(spec.orbit,0,0);
    orbit.add(planet);

    if(spec.name==='Earth'){
      const clouds=new THREE.Mesh(
        new THREE.SphereGeometry(spec.radius*1.012,48,32),
        new THREE.MeshStandardMaterial({color:0xffffff,alphaMap:loadMap('earthClouds',false),transparent:true,opacity:.34,roughness:1,depthWrite:false})
      );
      planet.add(clouds);
      solarBodies.push({orbit,planet,clouds,speed:spec.speed});
    } else if(spec.name==='Saturn'){
      const innerRadius=spec.radius*1.2, outerRadius=spec.radius*2.15;
      const ringGeometry=new THREE.RingGeometry(innerRadius,outerRadius,192);
      const ringUv=ringGeometry.attributes.uv;
      const ringPositions=ringGeometry.attributes.position;
      for(let vertex=0;vertex<ringPositions.count;vertex++){
        const radius=Math.hypot(ringPositions.getX(vertex),ringPositions.getY(vertex));
        ringUv.setXY(vertex,(radius-innerRadius)/(outerRadius-innerRadius),.5);
      }
      ringUv.needsUpdate=true;
      const rings=new THREE.Mesh(ringGeometry,
        new THREE.MeshStandardMaterial({color:0xd5c6a9,alphaMap:loadMap('saturnRings',false),transparent:true,opacity:.78,roughness:1,side:THREE.DoubleSide,depthWrite:false})
      );
      rings.rotation.x=Math.PI/2.25;
      planet.add(rings);
      solarBodies.push({orbit,planet,rings,speed:spec.speed});
    } else {
      solarBodies.push({orbit,planet,speed:spec.speed});
    }
  });

  // A low-contrast Milky Way sky sphere adds depth without competing with page content.
  const galaxy = new THREE.Mesh(
    new THREE.SphereGeometry(238,48,32),
    new THREE.MeshBasicMaterial({map:loadMap('milkyWay'),side:THREE.BackSide,transparent:true,opacity:.38,depthWrite:false})
  );
  galaxy.position.set(0,0,-82);
  galaxy.renderOrder = -5;
  world.add(galaxy);

  // Deep-space star field distributed along the entire camera route.
  const starCount = innerWidth < 768 ? 420 : 760;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - .5) * 44;
    starPositions[i * 3 + 1] = (Math.random() - .5) * 28;
    starPositions[i * 3 + 2] = 14 - Math.random() * 230;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xd9d4ce, size: .022, transparent: true, opacity: .42 }));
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
    const z = 9 - progress * 204;
    const x = Math.sin(progress * Math.PI * 5.2) * .9;
    const y = Math.sin(progress * Math.PI * 3.4) * .34;
    camera.position.set(x, y, z);
    camera.lookAt(x + Math.sin(progress * Math.PI * 4.6) * .34, y, z - 12);
    heroPlanet.rotation.y += reduced ? 0 : .0008;\n    heroClouds.rotation.y += reduced ? 0 : .00105;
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
      if (body.clouds) body.clouds.rotation.y += body.speed * 1.35;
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