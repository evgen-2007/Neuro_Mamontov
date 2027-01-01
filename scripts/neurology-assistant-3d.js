/* Real anatomical GLB viewer for NeuroGuide.
   Model: Open Anatomy 3D (CC BY 4.0); see the on-page attribution. */
(async function () {
  'use strict';
  const host = document.getElementById('naPerson');
  const stage = document.querySelector('.na-stage');
  if (!host || !stage) return;

  const lang = (document.documentElement.lang || 'uk').slice(0, 2);
  const copy = {
    uk: {
      rotate: 'Перетягуйте модель, щоб обертати · коліщатко або кнопки — масштаб',
      zoomIn: 'Збільшити', zoomOut: 'Зменшити', reset: 'Початковий вигляд',
      spin: 'Автообертання', stop: 'Зупинити', loading: 'Завантаження анатомічної 3D-моделі…',
      failed: 'Не вдалося завантажити 3D-модель. Перевірте підключення до Інтернету або скористайтеся списком ділянок нижче.',
      male: 'Чоловіча', female: 'Жіноча', skin: 'Шкіра', skeleton: 'Скелет',
      muscles: 'М’язи', organs: 'Органи', vessels: 'Судини', nerves: 'Нерви',
      credit: 'Анатомічна модель: Open Anatomy 3D. Джерела геометрії: BodyParts3D © DBCLS; HuBMAP; MakeHuman. Зміни та адаптація — Open Anatomy 3D.',
      selected: 'Обрану ділянку підсвічено на моделі.'
    },
    en: {
      rotate: 'Drag to rotate · use the wheel or buttons to zoom',
      zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Reset view',
      spin: 'Auto-rotate', stop: 'Stop', loading: 'Loading anatomical 3D model…',
      failed: 'The 3D model could not be loaded. Check your internet connection or use the body-region list below.',
      male: 'Male', female: 'Female', skin: 'Skin', skeleton: 'Skeleton',
      muscles: 'Muscles', organs: 'Organs', vessels: 'Vessels', nerves: 'Nerves',
      credit: 'Anatomical model: Open Anatomy 3D. Geometry sources: BodyParts3D © DBCLS; HuBMAP; MakeHuman. Adapted by Open Anatomy 3D.',
      selected: 'The selected region is highlighted on the model.'
    },
    pl: {
      rotate: 'Przeciągnij, aby obracać · kółko lub przyciski zmieniają powiększenie',
      zoomIn: 'Powiększ', zoomOut: 'Pomniejsz', reset: 'Widok początkowy',
      spin: 'Automatyczny obrót', stop: 'Zatrzymaj', loading: 'Ładowanie anatomicznego modelu 3D…',
      failed: 'Nie udało się załadować modelu 3D. Sprawdź połączenie z Internetem lub użyj listy obszarów poniżej.',
      male: 'Męska', female: 'Żeńska', skin: 'Skóra', skeleton: 'Szkielet',
      muscles: 'Mięśnie', organs: 'Narządy', vessels: 'Naczynia', nerves: 'Nerwy',
      credit: 'Model anatomiczny: Open Anatomy 3D. Źródła geometrii: BodyParts3D © DBCLS; HuBMAP; MakeHuman. Adaptacja: Open Anatomy 3D.',
      selected: 'Wybrany obszar jest podświetlony na modelu.'
    }
  }[lang] || {
    rotate:'Drag to rotate · use the wheel or buttons to zoom',
    zoomIn:'Zoom in',zoomOut:'Zoom out',reset:'Reset view',spin:'Auto-rotate',stop:'Stop',
    loading:'Loading anatomical 3D model…',failed:'The 3D model could not be loaded. Use the body-region list below.',
    male:'Male',female:'Female',skin:'Skin',skeleton:'Skeleton',muscles:'Muscles',organs:'Organs',vessels:'Vessels',nerves:'Nerves',
    credit:'Anatomical model: Open Anatomy 3D. Geometry sources: BodyParts3D © DBCLS; HuBMAP; MakeHuman. Adapted by Open Anatomy 3D.',
    selected:'The selected region is highlighted on the model.'
  };

  const status = document.createElement('div');
  status.className = 'na-3d-status';
  status.setAttribute('role', 'status');
  status.textContent = copy.loading;
  host.replaceChildren(status);
  host.classList.add('na-person-3d');

  try {
    const [THREE, controlsModule, loaderModule, meshoptModule] = await Promise.all([
      import('https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js'),
      import('https://cdn.jsdelivr.net/npm/three@0.161.0/examples/jsm/controls/OrbitControls.js'),
      import('https://cdn.jsdelivr.net/npm/three@0.161.0/examples/jsm/loaders/GLTFLoader.js'),
      import('https://cdn.jsdelivr.net/npm/three@0.161.0/examples/jsm/libs/meshopt_decoder.module.js')
    ]);
    const { OrbitControls } = controlsModule;
    const { GLTFLoader } = loaderModule;
    const { MeshoptDecoder } = meshoptModule;
    status.remove();

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.01, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.className = 'na-3d-canvas';
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute('aria-label', copy.rotate);
    host.replaceChildren(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xf1f7ff, 0x35465c, 2.1));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.7);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x8dc5ff, 1.15);
    fillLight.position.set(-4, 2, -3);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0x5eead4, 0.65);
    rimLight.position.set(0, 3, -5);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.85;
    controls.enablePan = false;
    controls.minPolarAngle = 0.15;
    controls.maxPolarAngle = Math.PI - 0.15;
    controls.autoRotateSpeed = 0.65;

    const modelHolder = new THREE.Group();
    scene.add(modelHolder);
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const modelBase = 'https://cdn.jsdelivr.net/npm/open-anatomy-3d@0.1.0/models/';
    let modelRoot = null;
    let modelBounds = null;
    let modelCenter = new THREE.Vector3(0, 0.9, 0);
    let fitDistance = 4.8;
    let currentSex = 'male';
    let selectedRegion = -1;
    let modelMeshes = [];
    let resizeObserver = null;
    let animationFrame = 0;
    let disposed = false;

    const layerNames = ['skin', 'skeleton', 'muscles', 'organs', 'vessels', 'nerves'];
    const layerDefaults = { skin: true, skeleton: false, muscles: false, organs: true, vessels: false, nerves: true };
    const layerButtons = new Map();

    function regionForName(rawName) {
      const name = String(rawName || '').toLowerCase();
      if (/cranial_nerves|brain|cerebellum|skull|pituitary|brainstem/.test(name)) return 0;
      if (/eye_|mandible|teeth|tongue|salivary|pharynx/.test(name)) return 1;
      if (/cervical|carotid|larynx|trachea|thyroid|neck|hyoid/.test(name)) return 2;
      if (/heart|lung|bronch|rib|sternum|thoracic|chest|diaphragm|aorta|arteries_thorax|veins_thorax|pulmonary_vessels/.test(name)) return 3;
      if (/liver|stomach|colon|intestine|kidney|pancreas|spleen|adrenal|bladder|ureter|appendix|gallbladder|abdomen|pelvic_floor|reproductive|ovary|uterus|prostate/.test(name)) return 4;
      if (/hand_|hand$|finger|wrist|palm/.test(name)) return 6;
      if (/foot_|foot$|ankle|toe/.test(name)) return 9;
      if (/shoulder|clavicle|scapula|humerus|elbow|forearm|upper_arm|deltoid|rotator_cuff|biceps|triceps|arm_|arteries_arm|veins_arm/.test(name)) return 5;
      if (/spine|spinal_cord|back_muscles|trapezius/.test(name)) return 7;
      if (/femur|quadriceps|hamstrings|gluteal|adductor|iliopsoas|knee|patella|calf|shin|lower_leg|leg_|arteries_leg|veins_leg|hip_/.test(name)) return 8;
      return -1;
    }

    function regionForPoint(worldPoint) {
      if (!modelRoot || !modelBounds) return 4;
      const p = modelRoot.worldToLocal(worldPoint.clone());
      const min = modelBounds.min;
      const max = modelBounds.max;
      const height = Math.max(0.1, max.y - min.y);
      const y = (p.y - min.y) / height;
      const width = Math.max(0.1, max.x - min.x);
      const lateral = Math.abs(p.x) / (width * 0.5);
      const depth = max.z - min.z;
      const front = depth > 0.001 ? (p.z - min.z) / depth : 0.5;
      if (y > 0.88) return front > 0.56 ? 1 : 0;
      if (y > 0.79) return 2;
      if (lateral > 0.43 && y > 0.43 && y < 0.86) return y < 0.61 ? 6 : 5;
      if (y > 0.57) return front < 0.42 ? 7 : 3;
      if (y > 0.39) return 4;
      if (y < 0.075) return 9;
      return 8;
    }

    function regionForMesh(mesh) {
      const byName = regionForName(mesh.name);
      if (byName >= 0) return byName;
      if (mesh.name === 'skin') return -1;
      const center = new THREE.Vector3();
      mesh.getWorldPosition(center);
      return regionForPoint(center);
    }

    function disposeModel() {
      if (!modelRoot) return;
      modelHolder.remove(modelRoot);
      modelRoot.traverse(object => {
        if (object.isMesh) {
          if (object.geometry) object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => material && material.dispose && material.dispose());
          const source = object.userData.naSourceMaterial;
          (Array.isArray(source) ? source : [source]).forEach(material => material && material.dispose && material.dispose());
          const highlight = object.userData.naHighlightMaterial;
          (Array.isArray(highlight) ? highlight : [highlight]).forEach(material => {
            if (material && material !== object.material && material.dispose) material.dispose();
          });
        }
      });
      modelRoot = null;
      modelMeshes = [];
    }

    function updateSelection() {
      if (!modelRoot) return;
      for (const mesh of modelMeshes) {
        if (!mesh.userData.naOriginalMaterial) continue;
        mesh.material = mesh.userData.naRegion === selectedRegion && mesh.name !== 'skin'
          ? mesh.userData.naHighlightMaterial
          : mesh.userData.naOriginalMaterial;
      }
      document.querySelectorAll('.na-regions [data-region]').forEach(button => {
        button.setAttribute('aria-pressed', String(Number(button.dataset.region) === selectedRegion));
      });
    }

    function selectRegion(index) {
      selectedRegion = Number(index);
      updateSelection();
      const caption = document.getElementById('naCaption');
      if (caption) caption.textContent = copy.selected;
    }

    document.querySelectorAll('.na-regions [data-region]').forEach(button => {
      button.addEventListener('click', () => selectRegion(button.dataset.region));
    });

    function frameModel(back = false) {
      if (!modelRoot || !modelBounds) return;
      const direction = back ? -1 : 1;
      camera.position.set(
        modelCenter.x,
        modelCenter.y + fitDistance * 0.045,
        modelCenter.z + direction * fitDistance
      );
      controls.target.copy(modelCenter);
      controls.minDistance = fitDistance * 0.34;
      controls.maxDistance = fitDistance * 3.2;
      controls.update();
    }

    function setLayer(layer, visible) {
      const group = modelRoot && modelRoot.getObjectByName(layer);
      if (group) group.visible = visible;
      const button = layerButtons.get(layer);
      if (button) {
        button.setAttribute('aria-pressed', String(visible));
        button.classList.toggle('is-active', visible);
      }
    }

    async function loadModel(sex) {
      currentSex = sex;
      const sexButtons = document.querySelectorAll('[data-sex]');
      sexButtons.forEach(button => {
        const active = button.dataset.sex === sex;
        button.setAttribute('aria-pressed', String(active));
        button.classList.toggle('is-active', active);
      });
      const loading = document.createElement('div');
      loading.className = 'na-3d-status';
      loading.textContent = copy.loading;
      host.appendChild(loading);
      try {
        const gltf = await loader.loadAsync(modelBase + 'anatomy-' + sex + '.glb');
        if (disposed) return;
        disposeModel();
        modelRoot = gltf.scene;
        modelHolder.add(modelRoot);
        modelRoot.updateMatrixWorld(true);
        const initialBounds = new THREE.Box3().setFromObject(modelRoot);
        const initialCenter = initialBounds.getCenter(new THREE.Vector3());
        modelRoot.position.x -= initialCenter.x;
        modelRoot.position.z -= initialCenter.z;
        modelRoot.position.y -= initialBounds.min.y;
        modelRoot.updateMatrixWorld(true);
        modelBounds = new THREE.Box3().setFromObject(modelRoot);
        modelCenter = modelBounds.getCenter(new THREE.Vector3());
        const size = modelBounds.getSize(new THREE.Vector3());
        fitDistance = Math.max(size.y / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5))), size.x, size.z) * 1.24;
        camera.near = Math.max(0.005, fitDistance / 500);
        camera.far = fitDistance * 12;
        camera.updateProjectionMatrix();

        modelMeshes = [];
        modelRoot.traverse(object => {
          if (!object.isMesh) return;
          object.frustumCulled = true;
          object.userData.naRegion = regionForMesh(object);
          const base = object.material;
          object.userData.naSourceMaterial = base;
          object.userData.naOriginalMaterial = base;
          const highlight = Array.isArray(base) ? base.map(material => {
            const clone = material.clone();
            clone.color && clone.color.set(0x42c5ff);
            if (clone.emissive) clone.emissive.set(0x087db5);
            clone.emissiveIntensity = 0.5;
            clone.transparent = true;
            clone.opacity = Math.min(clone.opacity === undefined ? 1 : clone.opacity, 0.9);
            return clone;
          }) : base.clone();
          if (!Array.isArray(highlight)) {
            if (highlight.color) highlight.color.set(0x42c5ff);
            if (highlight.emissive) highlight.emissive.set(0x087db5);
            highlight.emissiveIntensity = 0.5;
            highlight.transparent = true;
            highlight.opacity = Math.min(highlight.opacity === undefined ? 1 : highlight.opacity, 0.9);
          }
          object.userData.naHighlightMaterial = highlight;
          if (object.name === 'skin') {
            const skinMaterials = (Array.isArray(base) ? base : [base]).map(material => {
              const translucent = material.clone();
              translucent.transparent = true;
              translucent.opacity = 0.26;
              translucent.depthWrite = false;
              translucent.side = THREE.DoubleSide;
              return translucent;
            });
            object.material = Array.isArray(base) ? skinMaterials : skinMaterials[0];
            object.userData.naOriginalMaterial = object.material;
            object.userData.naHighlightMaterial = object.material;
          }
          modelMeshes.push(object);
        });

        for (const layer of layerNames) {
          const visible = layerDefaults[layer];
          setLayer(layer, visible);
        }
        frameModel(host.classList.contains('back'));
        updateSelection();
      } catch (error) {
        console.error('Open Anatomy 3D model:', error);
        const errorMessage = document.createElement('div');
        errorMessage.className = 'na-3d-status is-error';
        errorMessage.textContent = copy.failed;
        stage.appendChild(errorMessage);
        window.setTimeout(() => errorMessage.remove(), 9000);
      } finally {
        loading.remove();
      }
    }

    const controlsDock = document.createElement('div');
    controlsDock.className = 'na-3d-controls';
    stage.insertAdjacentElement('afterend', controlsDock);

    const toolbar = document.createElement('div');
    toolbar.className = 'na-3d-toolbar';
    toolbar.innerHTML =
      '<button type="button" data-zoom="in" aria-label="' + copy.zoomIn + '" title="' + copy.zoomIn + '">＋</button>' +
      '<button type="button" data-zoom="out" aria-label="' + copy.zoomOut + '" title="' + copy.zoomOut + '">−</button>' +
      '<button type="button" data-reset aria-label="' + copy.reset + '" title="' + copy.reset + '">↺</button>' +
      '<button type="button" data-spin aria-pressed="false">' + copy.spin + '</button>';
    controlsDock.appendChild(toolbar);

    const sexbar = document.createElement('div');
    sexbar.className = 'na-3d-sexbar';
    sexbar.innerHTML =
      '<span class="na-3d-control-label">' + (lang === 'uk' ? 'Модель' : lang === 'pl' ? 'Model' : 'Model') + '</span>' +
      '<button type="button" data-sex="male" aria-pressed="true">' + copy.male + '</button>' +
      '<button type="button" data-sex="female" aria-pressed="false">' + copy.female + '</button>';
    controlsDock.appendChild(sexbar);
    sexbar.querySelectorAll('[data-sex]').forEach(button => button.addEventListener('click', () => {
      if (button.dataset.sex !== currentSex) loadModel(button.dataset.sex);
    }));

    const layerbar = document.createElement('div');
    layerbar.className = 'na-3d-layerbar';
    layerbar.setAttribute('aria-label', lang === 'uk' ? 'Шари анатомічної моделі' : lang === 'pl' ? 'Warstwy modelu anatomicznego' : 'Anatomy model layers');
    layerbar.innerHTML = layerNames.map(layer =>
      '<button type="button" data-layer="' + layer + '" aria-pressed="' + String(layerDefaults[layer]) + '">' + copy[layer] + '</button>'
    ).join('');
    controlsDock.appendChild(layerbar);
    layerbar.querySelectorAll('[data-layer]').forEach(button => {
      const layer = button.dataset.layer;
      layerButtons.set(layer, button);
      button.addEventListener('click', () => {
        const group = modelRoot && modelRoot.getObjectByName(layer);
        if (group) setLayer(layer, !group.visible);
      });
    });

    const help = document.createElement('div');
    help.className = 'na-3d-help';
    help.textContent = copy.rotate;
    controlsDock.appendChild(help);

    const attribution = document.createElement('p');
    attribution.className = 'na-3d-attribution';
    attribution.textContent = copy.credit + ' ';
    const projectLink = document.createElement('a');
    projectLink.href = 'https://github.com/MervinR07/open-anatomy-3d';
    projectLink.target = '_blank';
    projectLink.rel = 'noopener noreferrer';
    projectLink.textContent = 'Open Anatomy 3D';
    const licenceLink = document.createElement('a');
    licenceLink.href = 'https://creativecommons.org/licenses/by/4.0/';
    licenceLink.target = '_blank';
    licenceLink.rel = 'noopener noreferrer';
    licenceLink.textContent = 'CC BY 4.0';
    attribution.append(projectLink, ' · ', licenceLink);
    const panel = stage.closest('.na-panel');
    if (panel) controlsDock.after(attribution);

    toolbar.querySelector('[data-zoom="in"]').addEventListener('click', () => {
      camera.position.sub(controls.target).multiplyScalar(0.86).add(controls.target);
      controls.update();
    });
    toolbar.querySelector('[data-zoom="out"]').addEventListener('click', () => {
      camera.position.sub(controls.target).multiplyScalar(1.14).add(controls.target);
      controls.update();
    });
    toolbar.querySelector('[data-reset]').addEventListener('click', () => {
      controls.autoRotate = false;
      spinButton.setAttribute('aria-pressed', 'false');
      spinButton.textContent = copy.spin;
      frameModel(host.classList.contains('back'));
    });
    const spinButton = toolbar.querySelector('[data-spin]');
    spinButton.addEventListener('click', () => {
      controls.autoRotate = !controls.autoRotate;
      spinButton.setAttribute('aria-pressed', String(controls.autoRotate));
      spinButton.textContent = controls.autoRotate ? copy.stop : copy.spin;
    });

    document.querySelectorAll('[data-view]').forEach(button => {
      button.addEventListener('click', () => frameModel(button.dataset.view === 'back'));
    });
    const classObserver = new MutationObserver(() => frameModel(host.classList.contains('back')));
    classObserver.observe(host, { attributes: true, attributeFilter: ['class'] });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const effectivelyVisible = object => {
      let current = object;
      while (current && current !== modelRoot) {
        if (!current.visible) return false;
        current = current.parent;
      }
      return Boolean(modelRoot && modelRoot.visible && object.visible);
    };
    let pointerDown = null;
    renderer.domElement.addEventListener('pointerdown', event => {
      pointerDown = { x: event.clientX, y: event.clientY };
    });
    renderer.domElement.addEventListener('pointerup', event => {
      if (!pointerDown || Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 7) {
        pointerDown = null;
        return;
      }
      pointerDown = null;
      if (!modelRoot) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const visibleMeshes = modelMeshes.filter(mesh => effectivelyVisible(mesh) && mesh.name !== 'skin');
      const skinMeshes = modelMeshes.filter(mesh => effectivelyVisible(mesh) && mesh.name === 'skin');
      const hit = raycaster.intersectObjects([...visibleMeshes, ...skinMeshes], false)[0];
      if (!hit) return;
      const region = hit.object.name === 'skin' ? regionForPoint(hit.point) : (hit.object.userData.naRegion >= 0 ? hit.object.userData.naRegion : regionForPoint(hit.point));
      const button = document.querySelector('.na-regions [data-region="' + region + '"]');
      if (button) button.click();
    });

    const resize = () => {
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    await loadModel('male');
    function animate() {
      if (disposed) return;
      animationFrame = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('pagehide', () => {
      disposed = true;
      cancelAnimationFrame(animationFrame);
      if (resizeObserver) resizeObserver.disconnect();
      classObserver.disconnect();
      controls.dispose();
      disposeModel();
      renderer.dispose();
      controlsDock.remove();
      toolbar.remove();
      sexbar.remove();
      layerbar.remove();
      help.remove();
      attribution.remove();
    }, { once: true });
  } catch (error) {
    console.error('Neurology assistant 3D viewer:', error);
    status.textContent = copy.failed;
    status.classList.add('is-error');
    host.classList.add('is-fallback');
  }
})();