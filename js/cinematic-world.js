(() => {
  if (!window.THREE || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas=document.createElement('canvas');canvas.id='cinematic-world';canvas.setAttribute('aria-hidden','true');
  const readout=document.createElement('div');readout.className='cinematic-world__readout';readout.setAttribute('aria-hidden','true');
  readout.innerHTML='<span>FIELD NOTE // 001</span><strong>ORIGIN: NEPAL</strong>BUILD · SECURE · LEARN';
  document.body.prepend(readout);document.body.prepend(canvas);
  let renderer;try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});}catch(_){canvas.remove();readout.remove();return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setClearColor(0x000000,0);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.1,100);camera.position.set(0,0,10);
  scene.add(new THREE.AmbientLight(0x777777,1.1));
  const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(-4,3,6);scene.add(key);
  const rim=new THREE.PointLight(0xb00020,3.2,16);rim.position.set(4,-2,3);scene.add(rim);
  const texCanvas=document.createElement('canvas');texCanvas.width=texCanvas.height=1024;const ctx=texCanvas.getContext('2d');
  const base=ctx.createLinearGradient(0,0,1024,1024);base.addColorStop(0,'#10070a');base.addColorStop(.42,'#6f071a');base.addColorStop(1,'#17080c');ctx.fillStyle=base;ctx.fillRect(0,0,1024,1024);
  for(let i=0;i<1800;i++){const x=Math.random()*1024,y=Math.random()*1024,r=2+Math.random()*24,g=ctx.createRadialGradient(x-r*.22,y-r*.25,1,x,y,r);g.addColorStop(0,'rgba(245,190,190,.20)');g.addColorStop(.55,'rgba(110,8,28,.12)');g.addColorStop(1,'rgba(0,0,0,.38)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  for(let i=0;i<2600;i++){const x=Math.random()*1024,y=Math.random()*1024;ctx.fillStyle=Math.random()>.5?'rgba(255,220,220,.035)':'rgba(0,0,0,.10)';ctx.fillRect(x,y,1+Math.random()*3,1+Math.random()*3);}
  const texture=new THREE.CanvasTexture(texCanvas);if('colorSpace'in texture&&THREE.SRGBColorSpace)texture.colorSpace=THREE.SRGBColorSpace;
  const world=new THREE.Group();
  const planet=new THREE.Mesh(new THREE.SphereGeometry(1.55,96,96),new THREE.MeshStandardMaterial({map:texture,roughness:.92,metalness:.12,emissive:0x29000a,emissiveIntensity:.22}));world.add(planet);
  const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(1.64,64,64),new THREE.MeshBasicMaterial({color:0xb00020,transparent:true,opacity:.16,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false}));world.add(atmosphere);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.12,.018,8,180),new THREE.MeshBasicMaterial({color:0xf4f4f5,transparent:true,opacity:.46}));ring.rotation.set(1.18,.18,-.28);world.add(ring);
  const ring2=new THREE.Mesh(new THREE.TorusGeometry(2.32,.009,6,180),new THREE.MeshBasicMaterial({color:0xb00020,transparent:true,opacity:.72}));ring2.rotation.set(1.18,.18,-.28);world.add(ring2);
  const moon=new THREE.Mesh(new THREE.SphereGeometry(.24,32,32),new THREE.MeshStandardMaterial({color:0xc8c4c5,roughness:1}));moon.position.set(2.35,.8,.35);world.add(moon);scene.add(world);
  const starGeo=new THREE.BufferGeometry(),positions=new Float32Array(620*3);
  for(let i=0;i<620;i++){const radius=8+Math.random()*18,angle=Math.random()*Math.PI*2;positions[i*3]=Math.cos(angle)*radius;positions[i*3+1]=(Math.random()-.5)*20;positions[i*3+2]=-3-Math.random()*18;}
  starGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xf4f4f5,size:.018,transparent:true,opacity:.55})));
  let active=true,frame=0,scrollY=window.scrollY;const hero=document.getElementById('hero'),about=document.getElementById('about');
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=t=>t*t*(3-2*t);
  const update=()=>{const hr=hero?.getBoundingClientRect(),ar=about?.getBoundingClientRect();if(!hr||!ar)return;
    const start=hr.top+scrollY,end=ar.bottom+scrollY,progress=smooth(clamp((scrollY-start+innerHeight*.25)/Math.max(1,end-start),0,1)),intro=clamp((scrollY-start)/Math.max(1,end-start),0,1),mobile=innerWidth<768;
    world.position.set((1-progress)*(mobile?1.25:2.8)+progress*(mobile?-.55:-2.15),(1-progress)*-.1+progress*.25,-.35);
    world.scale.setScalar((1-intro)*.86+intro*.98);world.rotation.y=.18+progress*.9;world.rotation.x=.12+Math.sin(progress*Math.PI)*.12;
    world.visible=scrollY<end+innerHeight*.4&&scrollY+innerHeight>start-innerHeight*.4;
    document.body.classList.toggle('cinematic-about-active',ar.top<innerHeight*.7&&ar.bottom>innerHeight*.25);renderer.render(scene,camera);
  };
  const resize=()=>{renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();update();};
  const tick=()=>{frame=0;if(!active||document.hidden)return;scrollY=window.scrollY;update();planet.rotation.y+=.0007;moon.rotation.y+=.001;if(world.visible)renderer.render(scene,camera);frame=requestAnimationFrame(tick);};
  const wake=()=>{if(!frame&&active&&!document.hidden)frame=requestAnimationFrame(tick);};
  const visibility=new Map([[hero,false],[about,false]]);
  const observer=new IntersectionObserver(entries=>{entries.forEach(e=>visibility.set(e.target,e.isIntersecting));active=[...visibility.values()].some(Boolean);if(active)wake();else if(frame){cancelAnimationFrame(frame);frame=0;}});
  observer.observe(hero);observer.observe(about);addEventListener('scroll',wake,{passive:true});addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',wake);
  resize();wake();addEventListener('pagehide',()=>{observer.disconnect();renderer.dispose();texture.dispose();starGeo.dispose();});
})();