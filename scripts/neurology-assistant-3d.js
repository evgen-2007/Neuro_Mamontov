/* Interactive 3D anatomical navigator for NeuroGuide.
   Three.js model with orbit controls, region selection and accessible fallbacks. */
(async function () {
  'use strict';
  const host = document.getElementById('naPerson');
  const stage = document.querySelector('.na-stage');
  if (!host || !stage) return;

  const lang = (document.documentElement.lang || 'uk').slice(0, 2);
  const words = {
    uk: { rotate:'Перетягуйте модель, щоб обертати', zoomIn:'Збільшити', zoomOut:'Зменшити', reset:'Початковий вигляд', spin:'Автообертання', stop:'Зупинити обертання', load:'Завантаження 3D-моделі…', fail:'Не вдалося завантажити 3D-модель. Перевірте підключення до Інтернету або скористайтеся списком ділянок нижче.' },
    en: { rotate:'Drag to rotate the model', zoomIn:'Zoom in', zoomOut:'Zoom out', reset:'Reset view', spin:'Auto-rotate', stop:'Stop rotation', load:'Loading 3D model…', fail:'The 3D model could not be loaded. Check your internet connection or use the body-region list below.' },
    pl: { rotate:'Przeciągnij, aby obracać model', zoomIn:'Powiększ', zoomOut:'Pomniejsz', reset:'Widok początkowy', spin:'Automatyczny obrót', stop:'Zatrzymaj obrót', load:'Ładowanie modelu 3D…', fail:'Nie udało się załadować modelu 3D. Sprawdź połączenie z Internetem lub użyj listy obszarów poniżej.' }
  }[lang] || { rotate:'Drag to rotate the model', zoomIn:'Zoom in', zoomOut:'Zoom out', reset:'Reset view', spin:'Auto-rotate', stop:'Stop rotation', load:'Loading 3D model…', fail:'The 3D model could not be loaded. Use the body-region list below.' };

  const status = document.createElement('div');
  status.className = 'na-3d-status';
  status.setAttribute('role', 'status');
  status.textContent = words.load;
  host.replaceChildren(status);
  host.classList.add('na-person-3d');

  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js');
    const { OrbitControls } = await import('https://cdn.jsdelivr.net/npm/three@0.161.0/examples/jsm/controls/OrbitControls.js');
    status.remove();

    const scene = new THREE.Scene();
    scene.background = null;
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 2.65, 9.2);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.className = 'na-3d-canvas';
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute('aria-label', words.rotate);
    host.replaceChildren(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 2.55, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.minDistance = 5.8;
    controls.maxDistance = 13;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI - 0.35;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.8;

    scene.add(new THREE.HemisphereLight(0xeaf4ff, 0x243b64, 2.0));
    const key = new THREE.DirectionalLight(0xffffff, 3.0);
    key.position.set(4, 7, 8); scene.add(key);
    const fill = new THREE.DirectionalLight(0x60a5fa, 1.7);
    fill.position.set(-5, 3, -4); scene.add(fill);
    const rim = new THREE.PointLight(0x38bdf8, 22, 15);
    rim.position.set(0, 4, -3); scene.add(rim);

    const bodyRoot = new THREE.Group();
    scene.add(bodyRoot);
    const regionGroups = Array.from({ length: 10 }, () => new THREE.Group());
    regionGroups.forEach(g => bodyRoot.add(g));
    const skin = new THREE.MeshPhysicalMaterial({ color: 0x9fc7e8, roughness: 0.48, metalness: 0.04, clearcoat: 0.22, clearcoatRoughness: 0.5 });
    const skinLight = new THREE.MeshPhysicalMaterial({ color: 0xc3def2, roughness: 0.42, metalness: 0.02 });
    const jointMat = new THREE.MeshStandardMaterial({ color: 0x8db8dc, roughness: 0.5 });
    const nerveMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 1.35, roughness: 0.35 });
    const brainMat = new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, emissive: 0x075985, emissiveIntensity: 0.22, roughness: 0.55 });
    const selectedMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.7, roughness: 0.35 });

    function ellipsoid(group, pos, scale, material=skin, detail=32) {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, detail, Math.max(16, detail/2)), material);
      mesh.position.set(...pos); mesh.scale.set(...scale); mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.userData.baseMaterial = material; group.add(mesh); return mesh;
    }
    function bone(group, a, b, radius, material=skin) {
      const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
      const delta = new THREE.Vector3().subVectors(vb, va);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius*0.88, radius, delta.length(), 24, 1, false), material);
      mesh.position.copy(va).add(vb).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), delta.normalize());
      mesh.castShadow = true; mesh.userData.baseMaterial = material; group.add(mesh);
      ellipsoid(group, a, [radius,radius,radius], material, 20);
      ellipsoid(group, b, [radius,radius,radius], material, 20);
      return mesh;
    }
    function nerve(group, points, radius=0.018) {
      const curve = new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, radius, 8, false), nerveMat);
      group.add(mesh);
    }

    // Head, face and neck.
    const head = regionGroups[0];
    ellipsoid(head,[0,4.78,0],[0.43,0.54,0.37],skinLight);
    ellipsoid(head,[0,4.86,-0.005],[0.34,0.34,0.34],brainMat);
    ellipsoid(head,[-0.12,4.92,0.035],[0.16,0.22,0.22],brainMat,24);
    ellipsoid(head,[0.12,4.92,0.035],[0.16,0.22,0.22],brainMat,24);
    ellipsoid(head,[0,4.55,0.18],[0.22,0.17,0.2],skinLight,24);
    const face=regionGroups[1];
    const eyeMat=new THREE.MeshStandardMaterial({color:0x31577c,roughness:0.3});
    ellipsoid(face,[-0.145,4.83,0.323],[0.052,0.035,0.025],eyeMat,20);
    ellipsoid(face,[0.145,4.83,0.323],[0.052,0.035,0.025],eyeMat,20);
    ellipsoid(face,[0,4.72,0.345],[0.055,0.105,0.06],skinLight,20);
    const mouthCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-0.09,4.59,0.33),new THREE.Vector3(0,4.565,0.35),new THREE.Vector3(0.09,4.59,0.33)]);
    face.add(new THREE.Mesh(new THREE.TubeGeometry(mouthCurve,12,0.012,8,false),eyeMat));
    ellipsoid(head,[-0.435,4.78,0],[0.075,0.13,0.09],skin);
    ellipsoid(head,[0.435,4.78,0],[0.075,0.13,0.09],skin);
    const neck=regionGroups[2];
    bone(neck,[0,4.35,0],[0,4.15,0],0.17,skin);
    // Torso and back are separately selectable, with natural anatomical proportions.
    const chest=regionGroups[3];
    ellipsoid(chest,[0,3.65,0],[0.72,0.67,0.39],skin);
    ellipsoid(chest,[0,3.55,0.015],[0.62,0.45,0.405],skinLight,28);
    ellipsoid(chest,[-0.69,3.94,0],[0.24,0.25,0.27],skin);
    ellipsoid(chest,[0.69,3.94,0],[0.24,0.25,0.27],skin);
    const abdomen=regionGroups[4];
    ellipsoid(abdomen,[0,2.92,0.005],[0.48,0.68,0.32],skin);
    ellipsoid(abdomen,[0,2.52,0],[0.5,0.32,0.31],skinLight,28);
    // Shoulder/arm groups and hands.
    const arms=regionGroups[5], hands=regionGroups[6];
    for (const s of [-1,1]) {
      const shoulder=[s*0.76,3.92,0], elbow=[s*1.03,3.05,0.01], wrist=[s*1.12,2.25,0.015];
      ellipsoid(arms,shoulder,[0.27,0.3,0.28],skin);
      bone(arms,shoulder,elbow,0.19,skin);
      bone(arms,elbow,wrist,0.135,skinLight);
      ellipsoid(hands,[s*1.13,2.02,0.02],[0.14,0.25,0.105],skinLight);
      for(let f=0;f<4;f++){
        const x=s*(1.03+f*0.065);
        bone(hands,[x,1.95,0.02],[x+s*0.012,1.72-(f===1||f===2?0.04:0),0.025],0.032,skinLight);
      }
      bone(hands,[s*1.02,2.08,0.04],[s*0.91,1.91,0.08],0.04,skinLight);
    }
    // Pelvis, thighs, knees, calves and feet.
    const legs=regionGroups[8], feet=regionGroups[9];
    ellipsoid(legs,[0,2.13,0],[0.52,0.36,0.31],skin);
    for (const s of [-1,1]) {
      const hip=[s*0.29,1.98,0], knee=[s*0.34,1.02,0.015], ankle=[s*0.36,0.17,0.025];
      bone(legs,hip,knee,0.235,skin);
      ellipsoid(legs,knee,[0.22,0.23,0.22],skinLight);
      bone(legs,knee,ankle,0.145,skinLight);
      ellipsoid(feet,[s*0.36,0.08,0.15],[0.17,0.12,0.31],skinLight);
      for(let t=0;t<5;t++) ellipsoid(feet,[s*0.36+(t-2)*0.045,0.055,0.37],[0.035,0.045,0.12],skinLight,16);
    }
    // A visible, medically themed nervous-system overlay.
    const spine=regionGroups[7];
    nerve(spine,[[0,4.5,-0.18],[0,4.12,-0.23],[0,3.7,-0.405],[0,3.2,-0.34],[0,2.7,-0.32],[0,2.2,-0.3],[0,1.9,-0.25]],0.027);
    for(const s of [-1,1]){
      nerve(spine,[[0,3.85,-0.36],[s*0.38,3.82,-0.31],[s*0.69,3.9,-0.2],[s*0.8,3.55,-0.15],[s*1.02,3.05,-0.12],[s*1.11,2.3,-0.08]],0.014);
      nerve(spine,[[0,2.1,-0.28],[s*0.28,1.95,-0.22],[s*0.33,1.45,-0.17],[s*0.36,1.02,-0.13],[s*0.36,0.2,-0.08]],0.014);
    }
    // Fine anatomical landmarks make the mannequin read as a 3D educational model.
    const detailMat=new THREE.MeshStandardMaterial({color:0x5b91bb,roughness:0.65});
    for(const s of [-1,1]){
      ellipsoid(chest,[s*0.22,3.62,0.38],[0.055,0.055,0.025],detailMat,16);
    }
    const floor = new THREE.Mesh(new THREE.CircleGeometry(2.1,64),new THREE.MeshBasicMaterial({color:0x60a5fa,transparent:true,opacity:0.075}));
    floor.rotation.x=-Math.PI/2; floor.position.y=-0.055; scene.add(floor);

    const zoneMeshes = [];
    regionGroups.forEach((g,index)=>g.traverse(o=>{if(o.isMesh){o.userData.region=index;zoneMeshes.push(o);}}));
    let selected=-1;
    function selectRegion(index){
      selected=index;
      regionGroups.forEach((g,i)=>g.traverse(o=>{
        if(!o.isMesh)return;
        o.material = i===index ? selectedMat : (o.userData.baseMaterial || skin);
      }));
      const buttons=document.querySelectorAll('.na-regions [data-region]');
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.region)===index)));
    }
    document.querySelectorAll('.na-regions [data-region]').forEach(b=>{
      b.addEventListener('click',()=>selectRegion(Number(b.dataset.region)));
    });

    const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2();
    let down=null;
    renderer.domElement.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};});
    renderer.domElement.addEventListener('pointerup',e=>{
      if(!down || Math.hypot(e.clientX-down.x,e.clientY-down.y)>7){down=null;return;}
      down=null;
      const rect=renderer.domElement.getBoundingClientRect();
      pointer.x=((e.clientX-rect.left)/rect.width)*2-1;
      pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
      raycaster.setFromCamera(pointer,camera);
      const hit=raycaster.intersectObjects(zoneMeshes,false)[0];
      if(hit && Number.isInteger(hit.object.userData.region)){
        const button=document.querySelector('.na-regions [data-region="'+hit.object.userData.region+'"]');
        if(button) button.click();
      }
    });
    renderer.domElement.addEventListener('pointermove',e=>{
      const rect=renderer.domElement.getBoundingClientRect();
      pointer.x=((e.clientX-rect.left)/rect.width)*2-1;
      pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
      raycaster.setFromCamera(pointer,camera);
      const hit=raycaster.intersectObjects(zoneMeshes,false)[0];
      renderer.domElement.style.cursor=hit?'pointer':'grab';
    });

    const help=document.createElement('div');
    help.className='na-3d-help';
    help.textContent=words.rotate;
    stage.appendChild(help);

    const toolbar=document.createElement('div');
    toolbar.className='na-3d-toolbar';
    toolbar.innerHTML='<button type="button" data-zoom="in" aria-label="'+words.zoomIn+'" title="'+words.zoomIn+'">＋</button><button type="button" data-zoom="out" aria-label="'+words.zoomOut+'" title="'+words.zoomOut+'">−</button><button type="button" data-reset aria-label="'+words.reset+'" title="'+words.reset+'">↺</button><button type="button" data-spin aria-pressed="false">'+words.spin+'</button>';
    stage.appendChild(toolbar);
    toolbar.querySelector('[data-zoom="in"]').addEventListener('click',()=>{camera.position.multiplyScalar(0.88);controls.update();});
    toolbar.querySelector('[data-zoom="out"]').addEventListener('click',()=>{camera.position.multiplyScalar(1.12);controls.update();});
    toolbar.querySelector('[data-reset]').addEventListener('click',()=>{
      camera.position.set(0,2.65,9.2);controls.target.set(0,2.55,0);controls.update();controls.autoRotate=false;
      spinButton.setAttribute('aria-pressed','false');spinButton.textContent=words.spin;
    });
    const spinButton=toolbar.querySelector('[data-spin]');
    spinButton.addEventListener('click',()=>{
      controls.autoRotate=!controls.autoRotate;
      spinButton.setAttribute('aria-pressed',String(controls.autoRotate));
      spinButton.textContent=controls.autoRotate?words.stop:words.spin;
    });

    const viewButtons=document.querySelectorAll('[data-view]');
    function setView(back){
      camera.position.set(back?0.001:0,2.65,back?-9.2:9.2);
      controls.target.set(0,2.55,0);controls.update();
    }
    viewButtons.forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view==='back')));
    const observer=new MutationObserver(()=>{
      const back=host.classList.contains('back');
      setView(back);
    });
    observer.observe(host,{attributes:true,attributeFilter:['class']});

    function resize(){
      const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
      renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    }
    const ro=new ResizeObserver(resize);ro.observe(host);resize();
    let frame=0;
    function animate(){
      frame=requestAnimationFrame(animate);
      controls.update();renderer.render(scene,camera);
    }
    animate();
    window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);ro.disconnect();controls.dispose();renderer.dispose();observer.disconnect();},{once:true});
    selectRegion(-1);
  } catch(error) {
    console.error('Neurology assistant 3D model:',error);
    status.textContent=words.fail;
    status.classList.add('is-error');
    host.classList.add('is-fallback');
  }
})();