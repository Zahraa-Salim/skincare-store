import * as THREE from 'three';

export function init(canvas: HTMLCanvasElement): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const isMobile = window.innerWidth <= 768;
  const BOKEH_COUNT = isMobile ? 60 : 200;
  const SPHERE_SEGMENTS = isMobile ? 32 : 64;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.z = 7;

  // Lighting setup
  const ambientLight = new THREE.AmbientLight(0xFFF5EE, 1.2);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xE8D5C4, 0.6);
  dirLight.position.set(5, 8, 5);
  scene.add(dirLight);

  const accentLight = new THREE.PointLight(0xF0C4A0, 0.8);
  accentLight.position.set(-3, 2, 3);
  scene.add(accentLight);

  const rimLight = new THREE.PointLight(0xD4EAD8, 0.5);
  rimLight.position.set(4, -2, 2);
  scene.add(rimLight);

  // Environment map for glass reflections
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTexture = pmremGenerator.fromScene(new THREE.Scene(), 0.04).texture;

  // Create glass spheres - lighter color
  const spheres: THREE.Mesh[] = [];
  const sphereSizes = [0.4, 0.7, 0.5, 1.0, 0.6, 0.8, 0.9];
  const basePositions = [
    { x: -3, y: 1, z: -2, freq: 0.0004, amp: 0.5 },
    { x: 2, y: -1.5, z: -3.5, freq: 0.0006, amp: 0.7 },
    { x: 0.5, y: 0.8, z: -1.2, freq: 0.0005, amp: 0.4 },
    { x: -1.5, y: -0.5, z: -2.8, freq: 0.0007, amp: 0.6 },
    { x: 3, y: 1.2, z: -1.5, freq: 0.0004, amp: 0.5 },
    { x: -2.5, y: 0, z: -4, freq: 0.0008, amp: 0.8 },
    { x: 1, y: 1.5, z: -0.5, freq: 0.0005, amp: 0.4 },
  ];

  for (let i = 0; i < sphereSizes.length; i++) {
    const sphereGeo = new THREE.SphereGeometry(sphereSizes[i], SPHERE_SEGMENTS, SPHERE_SEGMENTS);
    const sphereMat = new THREE.MeshPhysicalMaterial({
      color: 0xFFFDFC,
      transmission: 0.9,
      roughness: 0.05,
      metalness: 0.1,
      thickness: 1.5,
      envMap: envTexture,
      envMapIntensity: 1.2,
      transparent: true,
      opacity: 0.95,
    });

    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    sphere.position.set(basePositions[i].x, basePositions[i].y, basePositions[i].z);
    sphere.userData.basePos = { ...basePositions[i] };
    sphere.userData.parallaxFactor = 0.02 + (i * 0.015);

    scene.add(sphere);
    spheres.push(sphere);
  }

  // Golden bokeh particles
  const bokehPositions = new Float32Array(BOKEH_COUNT * 3);
  const rand = (min: number, max: number) => Math.random() * (max - min) + min;

  for (let i = 0; i < BOKEH_COUNT; i++) {
    bokehPositions[i * 3] = rand(-5, 5);
    bokehPositions[i * 3 + 1] = rand(-3, 3);
    bokehPositions[i * 3 + 2] = rand(-4, 0);
  }

  const bokehGeo = new THREE.BufferGeometry();
  bokehGeo.setAttribute('position', new THREE.BufferAttribute(bokehPositions, 3));

  const bokehMat = new THREE.PointsMaterial({
    size: 0.015,
    color: 0xE8C99A,
    transparent: true,
    opacity: 0.35,
    sizeAttenuation: true,
  });

  const bokeh = new THREE.Points(bokehGeo, bokehMat);
  scene.add(bokeh);

  // Mouse parallax
  let targetX = 0, targetY = 0;
  const onMouse = (e: MouseEvent) => {
    targetX = (e.clientX / innerWidth - 0.5) * 0.2;
    targetY = (e.clientY / innerHeight - 0.5) * -0.2;
  };
  window.addEventListener('mousemove', onMouse);

  const onResize = () => {
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  };
  window.addEventListener('resize', onResize);

  let rafId: number;
  let lastTime = 0;
  const FRAME_BUDGET = 1000 / 30;

  const onVisibilityChange = () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);
  const tick = (time: number) => {
    rafId = requestAnimationFrame(tick);

    const delta = time - lastTime;
    if (delta < FRAME_BUDGET) return;
    lastTime = time;
    const dr = delta / 16.667;

    const t = time * 0.001;

    // Animate spheres with orbital motion and parallax
    spheres.forEach((sphere, i) => {
      const basePos = sphere.userData.basePos;
      const freq = basePos.freq;
      const amp = basePos.amp;

      const orbitalX = Math.sin(t * freq) * amp;
      const orbitalY = Math.cos(t * freq * 0.7) * (amp * 0.6);

      sphere.position.x = basePos.x + orbitalX;
      sphere.position.y = basePos.y + orbitalY;

      // Gentle rotation
      sphere.rotation.x += 0.0003 * dr;
      sphere.rotation.y += 0.0002 * dr;

      // Slight scale breathing
      const breathe = 1 + Math.sin(t * 0.0005 + i) * 0.02;
      sphere.scale.setScalar(breathe);
    });

    // Animate bokeh particles
    const positions = bokehGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < BOKEH_COUNT; i++) {
      const y = positions.getY(i);
      positions.setY(i, y + 0.0003 * dr);
      if (y > 3) {
        positions.setY(i, -3);
      }

      // Horizontal oscillation
      const x = bokehPositions[i * 3];
      const baseX = x + Math.sin(t * 0.0003 + i) * 0.2;
      positions.setX(i, baseX);
    }
    positions.needsUpdate = true;

    // Camera parallax (subtle)
    camera.position.x += (targetX - camera.position.x) * 0.025;
    camera.position.y += (targetY - camera.position.y) * 0.025;

    renderer.render(scene, camera);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('mousemove', onMouse);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibilityChange);

    spheres.forEach((sphere) => {
      sphere.geometry.dispose();
      (sphere.material as THREE.Material).dispose();
    });

    bokehGeo.dispose();
    bokehMat.dispose();
    envTexture.dispose();
    pmremGenerator.dispose();
    renderer.dispose();
  };
}
