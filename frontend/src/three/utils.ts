import * as THREE from 'three';

export function disposeObject(obj: THREE.Object3D) {
  const mesh = obj as THREE.Mesh;
  mesh.geometry?.dispose();
  if (Array.isArray(mesh.material)) {
    (mesh.material as THREE.Material[]).forEach((m) => m.dispose());
  } else {
    (mesh.material as THREE.Material | undefined)?.dispose();
  }
}
