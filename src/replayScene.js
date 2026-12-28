import * as THREE from "three";

const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };

// Rendering is driven by the app's existing replay loop; this scene owns no timers.
export async function createReplayScene(container, { traffic = false, studio = false } = {}) {
  const vehicle = traffic || studio ? new THREE.Group() : await (await import("./launchVehicle.js")).loadLaunchVehicle();
  const canvas = document.createElement("canvas");
  canvas.className = studio ? "studio-webgl" : traffic ? "traffic-webgl" : "replay-webgl";
  canvas.setAttribute("aria-label", studio ? "3D illustrative mission architecture" : traffic ? "3D illustrative orbital traffic map" : "3D orbital mission replay");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030811);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.01, 100);
  scene.add(new THREE.HemisphereLight(0xb9d9ff, 0x172333, 1.6));
  const sun = new THREE.DirectionalLight(0xfff1de, 3);
  sun.position.set(5, 4, 6);
  scene.add(sun);
  let lastArgs = null, disposed = false;
  const texture = new THREE.TextureLoader().load(new URL("../public/globe.webp", import.meta.url).href, () => {
    if (lastArgs && !disposed) (studio ? renderStudio : traffic ? renderTraffic : render)(...lastArgs);
  });
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const earth = new THREE.Mesh(new THREE.SphereGeometry(2, 48, 32),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9 }));
  scene.add(earth);
  const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(2.035, 40, 24), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*vec4(position,1.0); n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p;}",
    fragmentShader: "varying vec3 n; varying vec3 v; void main(){float rim=pow(1.0-max(dot(normalize(n),normalize(v)),0.0),5.0); gl_FragColor=vec4(0.18,0.58,1.0,rim*0.38); }"
  }));
  scene.add(atmosphere);
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24),
    new THREE.MeshBasicMaterial({ color: 0x72c7ff, transparent: true, opacity: 0.055,
      depthWrite: false, side: THREE.BackSide }));
  scene.add(shell);
  const orbit = new THREE.Group();
  const ringPoints = Array.from({ length: 129 }, (_, i) => {
    const angle = i / 128 * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
  });
  const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(ringPoints),
    new THREE.LineBasicMaterial({ color: 0x78c9ff, transparent: true, opacity: 0.6 }));
  orbit.add(ring);
  scene.add(orbit, vehicle);
  const stars = new Float32Array(240 * 3);
  for (let i = 0; i < 240; i++) {
    const angle = i * 2.399963;
    const y = 1 - 2 * (i + 0.5) / 240;
    const r = Math.sqrt(1 - y * y);
    stars.set([Math.cos(angle) * r * 35, y * 35, Math.sin(angle) * r * 35], i * 3);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.BufferAttribute(stars, 3));
  scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xcee7ff, size: 0.035 })));

  const payloads = new THREE.InstancedMesh(new THREE.BoxGeometry(0.045, 0.06, 0.045),
    new THREE.MeshStandardMaterial({ color: 0xd9c9a1, metalness: 0.35, roughness: 0.5 }), 48);
  const panels = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.008, 0.065),
    new THREE.MeshStandardMaterial({ color: 0x226091, metalness: 0.3, roughness: 0.4 }), 48);
  payloads.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  panels.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  payloads.frustumCulled = panels.frustumCulled = false;
  scene.add(payloads, panels);
  const debrisPositions = new Float32Array(80 * 3);
  const debrisGeometry = new THREE.BufferGeometry();
  debrisGeometry.setAttribute("position", new THREE.BufferAttribute(debrisPositions, 3));
  const debris = new THREE.Points(debrisGeometry, new THREE.PointsMaterial({ color: 0xef8c80, size: 0.025 }));
  debris.frustumCulled = false;
  scene.add(debris);
  const exhaust = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.65, 12),
    new THREE.MeshBasicMaterial({ color: 0xffcf8c, transparent: true, opacity: 0.6,
      blending: THREE.AdditiveBlending, depthWrite: false }));
  exhaust.rotation.z = Math.PI;
  vehicle.add(exhaust);
  const marker = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const point = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const target = new THREE.Vector3();
  const desiredCamera = new THREE.Vector3();
  const overview = new THREE.Vector3();
  let width = 0, height = 0, lastTime = null;
  const orbitPoint = (angle, radius, out) => out.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius).applyQuaternion(orbit.quaternion);

  const trafficRings = [];
  let bodies, encounter, encounterPoints, encounterMarkers;
  let trafficClock = 0, trafficLastFrame = null;
  if (traffic) {
    vehicle.visible = shell.visible = ring.visible = false;
    for (let i = 0; i < 8; i++) {
      const line = new THREE.LineLoop(ring.geometry, ring.material.clone());
      line.rotation.set(0.4 + i * 0.045, 0, 0.12);
      scene.add(line);
      trafficRings.push(line);
    }
    bodies = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 10),
      new THREE.MeshStandardMaterial({ color: 0xe0b66e, metalness: 0.4, roughness: 0.5 }), 32);
    bodies.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    bodies.frustumCulled = false;
    encounterPoints = new Float32Array(6);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(encounterPoints, 3));
    encounter = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: 0xffb46c }));
    encounter.frustumCulled = false;
    encounterMarkers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.07, 0),
      new THREE.MeshBasicMaterial({ color: 0xffb46c }), 2);
    encounterMarkers.frustumCulled = false;
    scene.add(bodies, encounter, encounterMarkers);
  }

  function resize() {
    const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight);
    if (w === width && h === height) return;
    width = w; height = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function renderTraffic(objects, shells, alert, now, animate, emergency, color) {
    if (disposed) return;
    lastArgs = [objects, shells, alert, now, animate, emergency, color];
    resize();
    if (trafficLastFrame !== null && animate) trafficClock += Math.min(0.05, Math.max(0, (now - trafficLastFrame) / 1000));
    trafficLastFrame = now;
    earth.rotation.y = trafficClock * 0.015;
    trafficRings.forEach((line, i) => {
      line.visible = i < shells.length;
      if (!line.visible) return;
      line.scale.setScalar(2.3 + i * 0.14);
      line.material.color.set(shells[i].color);
      line.material.opacity = 0.18 + (100 - shells[i].health) / 300;
    });
    let payloadCount = 0, bodyCount = 0, debrisCount = 0;
    for (let i = 0; i < Math.min(objects.length, 120); i++) {
      const object = objects[i];
      const seed = Number(object.norad) || i + 1;
      const radius = 2.3 + Math.min(0.85, Math.log1p(Math.max(0, object.altitude) / 2000) * 0.35);
      const angle = seed * 2.399963 + trafficClock * (0.035 + (i % 7) * 0.004);
      const inclination = (Number(object.inclination) || 45) * Math.PI / 180;
      marker.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius * Math.sin(inclination), Math.sin(angle) * radius * Math.cos(inclination));
      marker.rotation.set(inclination, angle, seed % 3);
      marker.scale.setScalar(1.6);
      marker.updateMatrix();
      if (object.type === "PAY" && payloadCount < 48) {
        payloads.setMatrixAt(payloadCount, marker.matrix);
        panels.setMatrixAt(payloadCount++, marker.matrix);
      } else if (object.type === "R/B" && bodyCount < 32) {
        bodies.setMatrixAt(bodyCount++, marker.matrix);
      } else if (debrisCount < 64) {
        debrisPositions.set([marker.position.x, marker.position.y, marker.position.z], debrisCount++ * 3);
      }
    }
    if (emergency) {
      for (let i = 0; i < 16; i++) {
        const angle = trafficClock * 0.05 + i * 0.13;
        debrisPositions.set([Math.cos(angle) * 2.7, Math.sin(angle) * 1.8, Math.sin(angle) * 2], debrisCount++ * 3);
      }
    }
    payloads.count = panels.count = payloadCount;
    bodies.count = bodyCount;
    payloads.instanceMatrix.needsUpdate = panels.instanceMatrix.needsUpdate = bodies.instanceMatrix.needsUpdate = true;
    debrisGeometry.setDrawRange(0, debrisCount);
    debrisGeometry.attributes.position.needsUpdate = true;
    encounter.visible = encounterMarkers.visible = Boolean(alert);
    if (alert) {
      encounter.material.color.set(color);
      encounterMarkers.material.color.set(color);
      const offset = Number(alert.id.split("-").pop()) || 0;
      const angle = 0.65 + offset * 0.15 + Math.sin(trafficClock * 0.05) * 0.1;
      for (let i = 0; i < 2; i++) {
        const a = angle + i * (0.08 + Math.min(0.3, alert.missDistanceKm * 0.03));
        marker.position.set(Math.cos(a) * 2.7, Math.sin(a) * 1.3, Math.sin(a) * 2.4);
        marker.scale.setScalar(1);
        marker.updateMatrix();
        encounterMarkers.setMatrixAt(i, marker.matrix);
        encounterPoints.set([marker.position.x, marker.position.y, marker.position.z], i * 3);
      }
      encounterMarkers.instanceMatrix.needsUpdate = true;
      encounter.geometry.attributes.position.needsUpdate = true;
    }
    camera.position.set(0.6, 3, 8.8).multiplyScalar(Math.max(1, 1 / camera.aspect));
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  let studioClock = 0, studioLastFrame = null, studioRadius = null, studioInclination = null;
  function renderStudio(design, now, animate, color) {
    if (disposed) return;
    lastArgs = [design, now, animate, color];
    resize();
    const dt = studioLastFrame === null ? 0 : Math.min(0.05, Math.max(0, (now - studioLastFrame) / 1000));
    studioLastFrame = now;
    if (animate) studioClock += dt;
    const radius = 2.3 + Math.log1p(Math.max(0, design.altitude) / 1000) * 0.6;
    const inclination = design.inclination * Math.PI / 180;
    const blend = !animate || studioRadius === null ? 1 : 1 - Math.exp(-dt * 6);
    studioRadius = (studioRadius ?? radius) + (radius - (studioRadius ?? radius)) * blend;
    studioInclination = (studioInclination ?? inclination) + (inclination - (studioInclination ?? inclination)) * blend;
    vehicle.visible = false;
    earth.rotation.y = studioClock * 0.025;
    orbit.rotation.set(studioInclination, 0, 0);
    orbit.updateMatrixWorld();
    ring.scale.setScalar(studioRadius);
    ring.material.color.set(0x9dbaff);
    shell.scale.setScalar(studioRadius);
    shell.material.color.set(color);
    shell.material.opacity = 0.025;
    const count = Math.min(48, design.satellites);
    payloads.count = panels.count = count;
    for (let i = 0; i < count; i++) {
      orbitPoint(i / count * Math.PI * 2 + studioClock * 0.12, studioRadius, marker.position);
      marker.rotation.set(studioInclination, studioClock * 0.12 + i / count * Math.PI * 2, 0);
      marker.scale.setScalar(1.5);
      marker.updateMatrix();
      payloads.setMatrixAt(i, marker.matrix);
      panels.setMatrixAt(i, marker.matrix);
    }
    payloads.instanceMatrix.needsUpdate = panels.instanceMatrix.needsUpdate = true;
    debrisGeometry.setDrawRange(0, 0);
    camera.position.set(0.6, 3, 9.5).multiplyScalar(Math.max(1, 0.95 / camera.aspect));
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  function render(scenario, progress, mode, playing) {
    if (disposed) return;
    lastArgs = [scenario, progress, mode, playing];
    resize();
    const time = progress.time;
    const launch = scenario.phaseType === "launch";
    const ascent = smooth((time - 8) / 35);
    const separation = smooth((time - 23) / 8);
    const fairing = smooth((time - 31) / 8);
    const radius = 2.55 + Math.min(0.55, scenario.altitude / 5000);
    orbit.rotation.set(0.55, 0, Math.min(Math.PI * 0.48, scenario.inclination * Math.PI / 180 * 0.55));
    orbit.updateMatrixWorld();
    ring.scale.setScalar(radius);
    shell.scale.setScalar(radius);
    shell.visible = mode === "risk-heatmap";
    shell.material.color.setHex(scenario.riskIndex >= 58 ? 0xe99b58 : 0x72c7ff);
    earth.rotation.y = time * 0.008;
    const angle = 0.75 - ascent * 1.2 + Math.max(0, time - 43) * 0.025;
    orbitPoint(angle, launch ? 2.42 + ascent * (radius - 2.42) : radius, point);
    vehicle.position.copy(point);
    orbitPoint(angle - 0.01, radius, tangent).sub(point).normalize();
    if (ascent < 1) tangent.copy(point).normalize().lerp(orbitPoint(angle - 0.1, 1, target).sub(orbitPoint(angle, 1, desiredCamera)).normalize(), ascent).normalize();
    vehicle.quaternion.setFromUnitVectors(up, tangent);
    vehicle.scale.setScalar(0.18);
    vehicle.visible = launch;
    const { stageOne, fairingHalves, upperEngineY } = vehicle.userData;
    stageOne.position.set(-separation * 0.5, -separation * 2, 0);
    stageOne.rotation.z = separation * 0.16;
    stageOne.visible = time < 39;
    fairingHalves.forEach((half, index) => {
      half.position.set((index ? 1 : -1) * fairing * 0.8, fairing * 0.2, 0);
      half.rotation.z = (index ? -1 : 1) * fairing * 0.3;
      half.visible = time < 41;
    });
    exhaust.position.y = (time < 23 ? -2.02 : upperEngineY) - 0.32;
    exhaust.visible = time > 8 && time < 43 && !(time > 23 && time < 25);
    exhaust.scale.y = 1 + Math.sin(time * 20) * 0.035;

    const count = launch ? Math.min(48, progress.deployed) : 2;
    payloads.count = panels.count = count;
    for (let i = 0; i < count; i++) {
      const release = launch ? smooth((time - 43 - i / Math.max(1, Math.min(48, scenario.payloads)) * 15) / 5) : 1;
      const a = launch ? angle - i * 0.15 * release : 0.1 + (i ? -1 : 1) * Math.max(0, 24 - time) * 0.025;
      orbitPoint(a, radius + (launch ? 0 : i * 0.04), marker.position);
      marker.rotation.set(0.2, a, 0.4);
      marker.scale.setScalar(launch ? 0.4 + release * 1.2 : 1.6);
      marker.updateMatrix();
      payloads.setMatrixAt(i, marker.matrix);
      panels.setMatrixAt(i, marker.matrix);
    }
    payloads.instanceMatrix.needsUpdate = panels.instanceMatrix.needsUpdate = true;
    const fragments = Math.min(80, progress.debrisReleased);
    debrisGeometry.setDrawRange(0, fragments);
    for (let i = 0; i < fragments; i++) {
      orbitPoint(0.1 + (time - 24) * (0.02 + i * 0.0006) + i * 0.19 * progress.deployProgress,
        radius + Math.sin(i * 7) * 0.15 * progress.deployProgress, target);
      debrisPositions.set([target.x, target.y, target.z], i * 3);
    }
    debrisGeometry.attributes.position.needsUpdate = true;

    overview.set(0.6, 3.2, 7.5).multiplyScalar(Math.max(1, 0.95 / camera.aspect));
    target.set(0, 0, 0);
    desiredCamera.copy(overview);
    if (launch && (mode === "rocket-chase" || mode === "mission-control")) {
      const reveal = mode === "rocket-chase" ? 0 : smooth((time - 28) / 15);
      target.copy(point).multiplyScalar(1 - reveal);
      desiredCamera.copy(point).add(new THREE.Vector3(0.65, 0.35, 1.75).multiplyScalar(Math.max(1, 0.7 / camera.aspect)));
      desiredCamera.lerp(overview, reveal);
    }
    const dt = lastTime === null ? 0 : Math.abs(time - lastTime);
    const snap = !playing || lastTime === null || dt > 0.3;
    const blend = snap ? 1 : 1 - Math.exp(-Math.max(dt, 1 / 120) * 6);
    camera.position.lerp(desiredCamera, blend);
    if (!camera.userData.target) camera.userData.target = target.clone();
    camera.userData.target.lerp(target, blend);
    camera.lookAt(camera.userData.target);
    lastTime = time;
    renderer.render(scene, camera);
  }
  container.append(canvas);
  return { render, renderTraffic, renderStudio, dispose() {
    disposed = true;
    lastArgs = null;
    const geometries = new Set(), materials = new Set();
    scene.traverse(object => {
      if (object.geometry) geometries.add(object.geometry);
      if (object.material) (Array.isArray(object.material) ? object.material : [object.material]).forEach(m => materials.add(m));
      if (object.isInstancedMesh) object.dispose();
    });
    geometries.forEach(g => g.dispose());
    materials.forEach(m => m.dispose());
    texture.dispose(); renderer.dispose(); canvas.remove();
  } };
}
