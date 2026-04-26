import * as THREE from 'three';
import { gsap } from 'gsap';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { disposeObject } from './utils';

export function init(
  container: HTMLElement,
  modelUrl: string,
  onFallback: () => void
): () => void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Canvas
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'width:100%;height:100%;opacity:0;display:block;';
  container.appendChild(canvas);

  // Loading ring
  const ring = document.createElement('div');
  ring.style.cssText = `
    position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
    pointer-events:none;z-index:1;
  `;
  ring.innerHTML = `<div style="
    width:40px;height:40px;border-radius:50%;
    border:3px solid #D8E3E5;border-top-color:#40A798;
    animation:spin 0.8s linear infinite;
  "></div>`;
  // inject keyframes once
  if (!document.getElementById('__viewer-spin')) {
    const style = document.createElement('style');
    style.id = '__viewer-spin';
    style.textContent = '@keyframes spin{to{transform:rotate(360deg)}}';
    document.head.appendChild(style);
  }
  container.style.position = 'relative';
  container.appendChild(ring);

  // Renderer
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight, false);

  // Scene + camera
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

  // 3-point lighting
  const key  = new THREE.PointLight(0xFFF5E6, 2.0);
  const fill = new THREE.PointLight(0xE8F0FF, 0.8);
  const rim  = new THREE.PointLight(0xFFE4F0, 1.8);
  key.position.set(5, 5, 5);
  fill.position.set(-5, 3, 3);
  rim.position.set(0, -3, -5);
  scene.add(key, fill, rim);

  // Controls
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.autoRotate = !reducedMotion;
  controls.autoRotateSpeed = 1.2;
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  // GLTF load
  const loader = new GLTFLoader();
  loader.load(
    modelUrl,
    (gltf) => {
      const box = new THREE.Box3().setFromObject(gltf.scene);
      const center = new THREE.Vector3();
      box.getCenter(center);
      const size = box.getSize(new THREE.Vector3()).length();
      gltf.scene.position.sub(center);
      camera.position.set(0, 0, size * 1.5);
      controls.update();
      scene.add(gltf.scene);
      ring.remove();
      gsap.to(canvas, { opacity: 1, duration: 0.9, ease: 'power2.out' });
    },
    undefined,
    () => {
      canvas.remove();
      ring.remove();
      onFallback();
    }
  );

  // Resize
  const onResize = () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight, false);
  };
  window.addEventListener('resize', onResize);

  // RAF
  let rafId: number;
  const tick = () => {
    rafId = requestAnimationFrame(tick);
    controls.update();
    renderer.render(scene, camera);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    controls.dispose();
    window.removeEventListener('resize', onResize);
    scene.traverse(disposeObject);
    renderer.dispose();
    canvas.remove();
  };
}
