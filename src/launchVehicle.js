import * as THREE from "three";
import { GLTFLoader } from "https://unpkg.com/three@0.165.0/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "https://unpkg.com/three@0.165.0/examples/jsm/libs/meshopt_decoder.module.js";

// Falcon9 Launch by Space Radar, CC BY 4.0. See public/models/CREDITS.md.
export async function loadLaunchVehicle() {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const response = await fetch(new URL("../public/models/falcon9-launch.glb", import.meta.url), {
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error("Launch model unavailable");
  const { scene } = await loader.parseAsync(await response.arrayBuffer(), "");
  scene.updateMatrixWorld(true);
  const rocket = new THREE.Group();
  const stageOne = new THREE.Group();
  const stageTwo = new THREE.Group();
  const fairingGroup = new THREE.Group();
  const halves = [new THREE.Group(), new THREE.Group()];
  const bounds = new THREE.Box3().setFromObject(scene);
  const scale = 4.2 / (bounds.max.y - bounds.min.y);
  const transform = new THREE.Matrix4().makeTranslation(0, -2.02 - bounds.min.y * scale, 0)
    .multiply(new THREE.Matrix4().makeScale(scale, scale, scale));

  for (const part of scene.children) {
    part.traverse(mesh => {
      if (!mesh.isMesh) return;
      const geometry = mesh.geometry.clone();
      // Decode normalized integer attributes before baking transforms into vertices.
      for (const name of ["position", "normal"]) {
        const attribute = geometry.getAttribute(name);
        if (!attribute) continue;
        const values = new Float32Array(attribute.count * 3);
        for (let i = 0; i < attribute.count; i++) {
          values.set([attribute.getX(i), attribute.getY(i), attribute.getZ(i)], i * 3);
        }
        geometry.setAttribute(name, new THREE.BufferAttribute(values, 3));
      }
      geometry.applyMatrix4(new THREE.Matrix4().multiplyMatrices(transform, mesh.matrixWorld));
      const materials = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map(material => {
        const copy = material.clone();
        copy.roughness = 0.55;
        copy.metalness = 0.16;
        copy.side = THREE.DoubleSide;
        return copy;
      });
      if (part.name === "fairing") {
        // Partition triangles while preserving material groups, so each half can separate.
        for (let side = 0; side < 2; side++) {
          const half = geometry.clone();
          const indices = [];
          half.clearGroups();
          const positions = geometry.attributes.position;
          const index = geometry.index;
          const groups = geometry.groups.length ? geometry.groups : [{ start: 0, count: index?.count || positions.count, materialIndex: 0 }];
          for (const group of groups) {
            const start = indices.length;
            for (let i = group.start; i < group.start + group.count; i += 3) {
              const triangle = [0, 1, 2].map(offset => index ? index.getX(i + offset) : i + offset);
              const right = triangle.reduce((sum, vertex) => sum + positions.getX(vertex), 0) >= 0;
              if (Number(right) === side) indices.push(...triangle);
            }
            half.addGroup(start, indices.length - start, group.materialIndex);
          }
          half.setIndex(indices);
          halves[side].add(new THREE.Mesh(half, materials.map(material => material.clone())));
        }
        geometry.dispose();
        materials.forEach(material => material.dispose());
      } else {
        (part.name === "stage2" ? stageTwo : stageOne).add(new THREE.Mesh(geometry, materials.length === 1 ? materials[0] : materials));
      }
    });
  }
  const geometries = new Set();
  const materials = new Set();
  scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    geometries.add(mesh.geometry);
    (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach(material => materials.add(material));
  });
  geometries.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
  fairingGroup.add(...halves);
  rocket.add(stageOne, stageTwo, fairingGroup);
  rocket.userData = { stageOne, stageTwo, fairingGroup, fairingHalves: halves,
    fairingBaseY: 0, upperEngineY: 47.7 * scale - 2.02, imported: true };
  return rocket;
}
