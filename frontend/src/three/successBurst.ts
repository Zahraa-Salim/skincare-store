import * as THREE from 'three';

export function init(): () => void {
  if (typeof window === 'undefined') return () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const canvas = renderer.domElement;
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;z-index:10;pointer-events:none;';
  document.body.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.z = 5;

  // 500 particles
  const COUNT = 500;
  const positions = new Float32Array(COUNT * 3);
  const velocities: THREE.Vector3[] = [];
  const colours = new Float32Array(COUNT * 3);

  const palette = [
    new THREE.Color('#d4af84'),
    new THREE.Color('#f2e0c8'),
    new THREE.Color('#c8a882'),
    new THREE.Color('#ffffff'),
    new THREE.Color('#e8c9a0'),
  ];

  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = 0;
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = 0;

    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 0.04 + Math.random() * 0.08;
    velocities.push(
      new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.sin(phi) * Math.sin(theta) * speed + 0.03,
        Math.cos(phi) * speed * 0.3
      )
    );

    const col = palette[Math.floor(Math.random() * palette.length)];
    colours[i * 3] = col.r;
    colours[i * 3 + 1] = col.g;
    colours[i * 3 + 2] = col.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colours, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.06,
    vertexColors: true,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  const DURATION = 2000; // ms
  const startTime = performance.now();
  let rafId = 0;
  let destroyed = false;

  function animate() {
    if (destroyed) return;
    rafId = requestAnimationFrame(animate);

    const elapsed = performance.now() - startTime;
    const t = Math.min(elapsed / DURATION, 1);

    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < COUNT; i++) {
      velocities[i].y -= 0.0018;
      pos.array[i * 3] += velocities[i].x;
      pos.array[i * 3 + 1] += velocities[i].y;
      pos.array[i * 3 + 2] += velocities[i].z;
    }
    pos.needsUpdate = true;

    mat.opacity = 1 - t;
    renderer.render(scene, camera);

    if (t >= 1) destroy();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(rafId);
    geo.dispose();
    mat.dispose();
    renderer.dispose();
    canvas.remove();
  }

  animate();
  return destroy;
}
