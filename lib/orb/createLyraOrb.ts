import * as THREE from "three";
import { PALETTE, orbColorForState, type OrbState } from "@/lib/lyra/state";

export interface LyraOrbApi {
  setState(state: OrbState): void;
  rotateBy(deltaTheta: number, deltaPhi: number): void;
  zoomBy(factor: number): void;
  zoomIn(): void;
  zoomOut(): void;
  resetView(): void;
  dispose(): void;
}

const BASE_DISTANCE = 6.4;
const MIN_DISTANCE = 3.4;
const MAX_DISTANCE = 11;

export function createLyraOrb(container: HTMLElement): LyraOrbApi {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.void);
  scene.fog = new THREE.FogExp2(PALETTE.void, 0.045);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
  camera.position.set(0, 0.35, BASE_DISTANCE);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  const root = new THREE.Group();
  scene.add(root);

  const nucleusGeo = new THREE.IcosahedronGeometry(0.72, 1);
  const nucleus = new THREE.Mesh(
    nucleusGeo,
    new THREE.MeshStandardMaterial({
      color: PALETTE.ice,
      emissive: PALETTE.ice,
      emissiveIntensity: 0.55,
      roughness: 0.28,
      metalness: 0.35,
    }),
  );
  root.add(nucleus);

  const innerShell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.18, 2),
    new THREE.MeshPhysicalMaterial({
      color: PALETTE.intelligence,
      transparent: true,
      opacity: 0.12,
      roughness: 0.12,
      metalness: 0.05,
      transmission: 0.72,
      thickness: 0.4,
      side: THREE.DoubleSide,
    }),
  );
  root.add(innerShell);

  const outerWire = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.72, 1)),
    new THREE.LineBasicMaterial({ color: PALETTE.violet, transparent: true, opacity: 0.38 }),
  );
  root.add(outerWire);

  const bandA = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.018, 12, 160),
    new THREE.MeshBasicMaterial({ color: PALETTE.ice, transparent: true, opacity: 0.55 }),
  );
  bandA.rotation.set(0.42, 0.18, 0.91);
  root.add(bandA);

  const bandB = new THREE.Mesh(
    new THREE.TorusGeometry(2.38, 0.012, 12, 180),
    new THREE.MeshBasicMaterial({ color: PALETTE.violet, transparent: true, opacity: 0.42 }),
  );
  bandB.rotation.set(-0.71, 0.55, -0.33);
  root.add(bandB);

  const bandC = new THREE.Mesh(
    new THREE.TorusGeometry(2.72, 0.008, 8, 200),
    new THREE.MeshBasicMaterial({ color: PALETTE.intelligence, transparent: true, opacity: 0.28 }),
  );
  bandC.rotation.set(1.12, -0.4, 0.22);
  root.add(bandC);

  const filamentCount = 5;
  const filaments: THREE.Line[] = [];
  for (let i = 0; i < filamentCount; i += 1) {
    const pts: THREE.Vector3[] = [];
    const seed = (i + 1) * 1.37;
    for (let t = 0; t <= 48; t += 1) {
      const u = t / 48;
      const a = u * Math.PI * 2 + seed;
      const r = 0.9 + u * 1.55;
      pts.push(
        new THREE.Vector3(
          Math.cos(a) * r * (0.7 + 0.3 * Math.sin(seed)),
          Math.sin(u * Math.PI * 3 + seed) * 0.55,
          Math.sin(a) * r * (0.85 - 0.2 * Math.cos(seed)),
        ),
      );
    }
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: PALETTE.ice, transparent: true, opacity: 0.22 }),
    );
    filaments.push(line);
    root.add(line);
  }

  const cloudGeo = new THREE.BufferGeometry();
  const cloudCount = 420;
  const cloudPos = new Float32Array(cloudCount * 3);
  for (let i = 0; i < cloudCount; i += 1) {
    const r = 2.1 + Math.random() * 2.4;
    const theta = Math.acos(2 * Math.random() - 1);
    const phi = Math.random() * Math.PI * 2;
    cloudPos[i * 3] = r * Math.sin(theta) * Math.cos(phi);
    cloudPos[i * 3 + 1] = r * Math.cos(theta) * 0.72;
    cloudPos[i * 3 + 2] = r * Math.sin(theta) * Math.sin(phi);
  }
  cloudGeo.setAttribute("position", new THREE.BufferAttribute(cloudPos, 3));
  const cloud = new THREE.Points(
    cloudGeo,
    new THREE.PointsMaterial({
      color: PALETTE.intelligence,
      size: 0.028,
      transparent: true,
      opacity: 0.7,
      sizeAttenuation: true,
    }),
  );
  root.add(cloud);

  const ringGeo = new THREE.RingGeometry(3.05, 3.12, 96);
  const signalRing = new THREE.Mesh(
    ringGeo,
    new THREE.MeshBasicMaterial({
      color: PALETTE.ice,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
    }),
  );
  signalRing.rotation.x = Math.PI / 2;
  root.add(signalRing);

  scene.add(new THREE.AmbientLight(PALETTE.intelligence, 0.35));
  const key = new THREE.PointLight(PALETTE.ice, 18, 18, 2);
  key.position.set(2.4, 2.1, 3.2);
  scene.add(key);
  const fill = new THREE.PointLight(PALETTE.violet, 10, 16, 2);
  fill.position.set(-3.2, -1.4, -1.8);
  scene.add(fill);

  let orbState: OrbState = "STANDBY";
  let theta = 0.18;
  let phi = 0.12;
  let distance = BASE_DISTANCE;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let raf = 0;

  const applyCamera = () => {
    const x = distance * Math.sin(theta) * Math.cos(phi);
    const y = distance * Math.sin(phi);
    const z = distance * Math.cos(theta) * Math.cos(phi);
    camera.position.set(x, y, z);
    camera.lookAt(0, 0, 0);
  };

  const onPointerDown = (event: PointerEvent) => {
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    container.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!dragging) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    theta -= dx * 0.005;
    phi = THREE.MathUtils.clamp(phi + dy * 0.005, -1.15, 1.15);
  };
  const onPointerUp = (event: PointerEvent) => {
    dragging = false;
    if (container.hasPointerCapture(event.pointerId)) {
      container.releasePointerCapture(event.pointerId);
    }
  };
  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    const next = distance + event.deltaY * 0.008;
    distance = THREE.MathUtils.clamp(next, MIN_DISTANCE, MAX_DISTANCE);
  };

  container.addEventListener("pointerdown", onPointerDown);
  container.addEventListener("pointermove", onPointerMove);
  container.addEventListener("pointerup", onPointerUp);
  container.addEventListener("pointerleave", onPointerUp);
  container.addEventListener("wheel", onWheel, { passive: false });

  const resize = () => {
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  const clock = new THREE.Clock();
  const tick = () => {
    const t = clock.getElapsedTime();
    const accent = orbColorForState(orbState);
    (nucleus.material as THREE.MeshStandardMaterial).emissive.setHex(accent);
    (signalRing.material as THREE.MeshBasicMaterial).color.setHex(accent);

    if (!reducedMotion) {
      const energy = orbState === "STANDBY" ? 0.08 : orbState === "THINKING" ? 0.45 : 0.22;
      nucleus.rotation.y += 0.004 + energy * 0.01;
      innerShell.rotation.y -= 0.0025;
      innerShell.rotation.x += 0.0012;
      outerWire.rotation.y += 0.0018;
      bandA.rotation.z += 0.0035;
      bandB.rotation.z -= 0.0024;
      bandC.rotation.y += 0.0016;
      cloud.rotation.y += 0.0007;
      const pulse = 0.12 + 0.08 * (0.5 + 0.5 * Math.sin(t * (1.4 + energy * 3)));
      (signalRing.material as THREE.MeshBasicMaterial).opacity = pulse;
      signalRing.scale.setScalar(1 + 0.04 * Math.sin(t * 1.1));
      filaments.forEach((line, i) => {
        line.rotation.y = t * 0.08 + i * 0.4;
      });
    }

    applyCamera();
    renderer.render(scene, camera);
    raf = window.requestAnimationFrame(tick);
  };
  tick();

  return {
    setState(state) {
      orbState = state;
    },
    rotateBy(deltaTheta, deltaPhi) {
      theta += deltaTheta;
      phi = THREE.MathUtils.clamp(phi + deltaPhi, -1.15, 1.15);
    },
    zoomBy(factor) {
      distance = THREE.MathUtils.clamp(distance * factor, MIN_DISTANCE, MAX_DISTANCE);
    },
    zoomIn() {
      distance = THREE.MathUtils.clamp(distance * 0.88, MIN_DISTANCE, MAX_DISTANCE);
    },
    zoomOut() {
      distance = THREE.MathUtils.clamp(distance * 1.12, MIN_DISTANCE, MAX_DISTANCE);
    },
    resetView() {
      theta = 0.18;
      phi = 0.12;
      distance = BASE_DISTANCE;
    },
    dispose() {
      window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointerleave", onPointerUp);
      container.removeEventListener("wheel", onWheel);
      renderer.dispose();
      nucleusGeo.dispose();
      innerShell.geometry.dispose();
      outerWire.geometry.dispose();
      bandA.geometry.dispose();
      bandB.geometry.dispose();
      bandC.geometry.dispose();
      cloudGeo.dispose();
      ringGeo.dispose();
      filaments.forEach((line) => line.geometry.dispose());
      renderer.domElement.remove();
    },
  };
}
