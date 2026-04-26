import * as THREE from 'three';

export function init(): () => void {
  if (typeof window === 'undefined') return () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
  renderer.setPixelRatio(1);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const canvas = renderer.domElement;
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0.12;';
  document.body.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    200
  );
  camera.position.z = 20;

  const orbData = [
    { radius: 4.5, x: -8, y: 4, z: -5, speed: 0.0003 },
    { radius: 3.0, x: 7, y: -3, z: -8, speed: 0.0002 },
    { radius: 5.5, x: 2, y: 6, z: -12, speed: 0.00015 },
    { radius: 2.5, x: -5, y: -6, z: -3, speed: 0.00025 },
    { radius: 3.8, x: 10, y: 2, z: -6, speed: 0.00018 },
  ];

  const ORB_COLORS = ['#5C8A5A', '#A8C5A0', '#3D5E3B', '#7DAB7A', '#2A4A2A'];
  const orbs: THREE.Mesh[] = [];

  orbData.forEach(({ radius, x, y, z, speed }, idx) => {
    const geo = new THREE.SphereGeometry(radius, 16, 16);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(ORB_COLORS[idx % ORB_COLORS.length]),
      transparent: true,
      opacity: 0.06,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.userData.speed = speed;
    scene.add(mesh);
    orbs.push(mesh);
  });

  let rafId = 0;
  let destroyed = false;
  let lastTime = performance.now();

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', onResize);

  function animate() {
    if (destroyed) return;
    rafId = requestAnimationFrame(animate);

    const now = performance.now();
    const delta = now - lastTime;
    lastTime = now;

    orbs.forEach((orb) => {
      orb.rotation.x += orb.userData.speed * delta;
      orb.rotation.y += orb.userData.speed * delta * 0.7;
    });

    renderer.render(scene, camera);
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', onResize);
    orbs.forEach((orb) => {
      (orb.geometry as THREE.BufferGeometry).dispose();
      (orb.material as THREE.Material).dispose();
    });
    renderer.dispose();
    canvas.remove();
  }

  animate();
  return destroy;
}
