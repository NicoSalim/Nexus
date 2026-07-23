import { useEffect, useRef } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Float, Environment } from '@react-three/drei';
import * as THREE from 'three';

export type MaterialMode = 'wireframe' | 'holographic' | 'glass' | 'chrome';
export type LightMode = 'studio' | 'sunset' | 'night' | 'neon';

interface ConfiguratorSceneProps {
  material: MaterialMode;
  light: LightMode;
}

const LIGHT_PRESETS: Record<
  LightMode,
  { ambient: string; dir1: string; dir2: string; ambIntensity: number }
> = {
  studio: { ambient: '#ffffff', dir1: '#ffffff', dir2: '#cccccc', ambIntensity: 0.5 },
  sunset: { ambient: '#ff7e5f', dir1: '#ff6b35', dir2: '#f7931e', ambIntensity: 0.4 },
  night: { ambient: '#1e3a5f', dir1: '#3b82f6', dir2: '#1e40af', ambIntensity: 0.35 },
  neon: { ambient: '#8b5cf6', dir1: '#22d3ee', dir2: '#ec4899', ambIntensity: 0.5 },
};

// Shared geometry args (moderate tessellation for vertex manipulation)
const TKNOT_ARGS: [number, number, number, number, number, number] = [1, 0.35, 120, 20, 2, 3];

// ─────────────────────────────────────────────────────────────────────────────
// HOLOGRAPHIC SLIME — global scale + offset stretch on canvas drag
// ─────────────────────────────────────────────────────────────────────────────

function HolographicSlime() {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const { gl } = useThree();

  const drag = useRef({
    isDown: false,
    downNDC: new THREE.Vector2(),
    currNDC: new THREE.Vector2(),
  });
  const anim = useRef({
    scale: new THREE.Vector3(1, 1, 1),
    offset: new THREE.Vector3(0, 0, 0),
    rotY: 0,
  });

  useEffect(() => {
    const canvas = gl.domElement;
    const toNDC = (cx: number, cy: number) => {
      const r = canvas.getBoundingClientRect();
      return new THREE.Vector2(
        ((cx - r.left) / r.width) * 2 - 1,
        ((cy - r.top) / r.height) * 2 - 1,
      );
    };
    const onDown = (e: PointerEvent) => {
      drag.current.isDown = true;
      drag.current.downNDC.copy(toNDC(e.clientX, e.clientY));
      drag.current.currNDC.copy(drag.current.downNDC);
    };
    const onMove = (e: PointerEvent) => {
      if (drag.current.isDown) drag.current.currNDC.copy(toNDC(e.clientX, e.clientY));
    };
    const onUp = () => { drag.current.isDown = false; };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointerleave', onUp);
    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointerleave', onUp);
    };
  }, [gl]);

  useFrame((state) => {
    if (!meshRef.current || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    const d = drag.current;
    const a = anim.current;
    const stretchMag = a.scale.x - 1;
    const rotSpeed = 1 - Math.min(stretchMag * 0.8, 0.85);
    a.rotY += 0.004 * rotSpeed;
    meshRef.current.rotation.y = a.rotY;
    meshRef.current.rotation.x = Math.sin(t * 0.4) * 0.18 * rotSpeed;

    const scaleTarget = new THREE.Vector3(1, 1, 1);
    const offsetTarget = new THREE.Vector3(0, 0, 0);
    if (d.isDown) {
      const dx = d.currNDC.x - d.downNDC.x;
      const dy = -(d.currNDC.y - d.downNDC.y);
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0.005) {
        const stretch = 1 + Math.min(dist * 4.5, 1.7);
        const squish = 1 / Math.sqrt(stretch);
        const nx = dx / dist, ny = dy / dist;
        scaleTarget.set(
          1 + (stretch - 1) * Math.abs(nx) + (squish - 1) * Math.abs(ny),
          1 + (stretch - 1) * Math.abs(ny) + (squish - 1) * Math.abs(nx),
          squish,
        );
        const pull = Math.min(dist * 1.8, 0.95);
        offsetTarget.set(nx * pull, ny * pull, 0);
      }
    }
    const speed = d.isDown ? 0.13 : 0.07;
    a.scale.lerp(scaleTarget, speed);
    a.offset.lerp(offsetTarget, speed * 0.6);
    meshRef.current.scale.copy(a.scale);
    groupRef.current.position.copy(a.offset);
  });

  return (
    <group ref={groupRef}>
      <mesh ref={meshRef} castShadow>
        <torusKnotGeometry args={TKNOT_ARGS} />
        <meshStandardMaterial
          color="#8b5cf6"
          emissive="#5b21b6"
          emissiveIntensity={0.6}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// WIREFRAME ELASTIC PINCH — per-vertex radial deformation + spring-back
// ─────────────────────────────────────────────────────────────────────────────

const PINCH_RADIUS = 0.85;
const PINCH_SIGMA2 = 2 * (PINCH_RADIUS * 0.38) ** 2;
const SPRING_K = 0.13;
const SPRING_DAMPING = 0.70;

function WireframeElastic() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { gl } = useThree();
  const origPos = useRef<Float32Array | null>(null);
  const currPos = useRef<Float32Array | null>(null);
  const vel = useRef<Float32Array | null>(null);
  const geoReady = useRef(false);
  const hasDisp = useRef(false);
  const isDown = useRef(false);
  const hitLocal = useRef(new THREE.Vector3());
  const prevClient = useRef({ x: 0, y: 0 });

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (!geoReady.current) {
      const arr = mesh.geometry.attributes.position.array as Float32Array;
      origPos.current = new Float32Array(arr);
      currPos.current = new Float32Array(arr);
      vel.current = new Float32Array(arr.length);
      geoReady.current = true;
    }
    mesh.rotation.y += 0.003;
    if (!isDown.current && hasDisp.current) {
      const posAttr = mesh.geometry.attributes.position;
      const arr = posAttr.array as Float32Array;
      const orig = origPos.current!, curr = currPos.current!, v = vel.current!;
      let totalDisp = 0;
      for (let i = 0; i < arr.length; i++) {
        const disp = orig[i] - curr[i];
        v[i] = v[i] * SPRING_DAMPING + disp * SPRING_K;
        curr[i] += v[i];
        arr[i] = curr[i];
        totalDisp += Math.abs(disp);
      }
      posAttr.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
      if (totalDisp < 0.0008) {
        for (let i = 0; i < arr.length; i++) { curr[i] = orig[i]; arr[i] = orig[i]; v[i] = 0; }
        posAttr.needsUpdate = true;
        hasDisp.current = false;
      }
    }
  });

  function onPointerDown(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation();
    if (!meshRef.current || !geoReady.current) return;
    isDown.current = true;
    prevClient.current = { x: e.clientX, y: e.clientY };
    const invMat = meshRef.current.matrixWorld.clone().invert();
    hitLocal.current.copy(e.point).applyMatrix4(invMat);
    (e.nativeEvent.target as Element).setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e: ThreeEvent<PointerEvent>) {
    if (!isDown.current || !meshRef.current || !geoReady.current) return;
    e.stopPropagation();
    // Normalize by canvas size so drag sensitivity is consistent across
    // desktop and mobile (finger drag spans fewer pixels on small screens)
    const canvas = gl.domElement.getBoundingClientRect();
    const dx = ((e.clientX - prevClient.current.x) / canvas.width) * 2.4;
    const dy = -((e.clientY - prevClient.current.y) / canvas.height) * 2.4;
    prevClient.current = { x: e.clientX, y: e.clientY };
    if (Math.abs(dx) < 1e-5 && Math.abs(dy) < 1e-5) return;
    const posAttr = meshRef.current.geometry.attributes.position;
    const arr = posAttr.array as Float32Array;
    const curr = currPos.current!, h = hitLocal.current;
    for (let i = 0; i < arr.length; i += 3) {
      const vx = curr[i] - h.x, vy = curr[i + 1] - h.y, vz = curr[i + 2] - h.z;
      const dist2 = vx * vx + vy * vy + vz * vz;
      if (dist2 < PINCH_RADIUS * PINCH_RADIUS) {
        const w = Math.exp(-dist2 / PINCH_SIGMA2);
        curr[i] += dx * w; curr[i + 1] += dy * w;
        arr[i] = curr[i]; arr[i + 1] = curr[i + 1];
      }
    }
    posAttr.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();
    hasDisp.current = true;
  }
  function onPointerUp(e: ThreeEvent<PointerEvent>) { e.stopPropagation(); isDown.current = false; }

  return (
    <mesh ref={meshRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerLeave={onPointerUp}>
      <torusKnotGeometry args={TKNOT_ARGS} />
      <meshBasicMaterial color="#22d3ee" wireframe />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GLASS — RIPPLE SHOCKWAVE
// Click anywhere on the mesh to emit an expanding ripple ring across the
// surface. Multiple clicks stack multiple ripples. Each ripple expands
// outward and fades, displacing vertices in a sine-wave ring pattern.
// ─────────────────────────────────────────────────────────────────────────────

interface Ripple {
  origin: THREE.Vector3;  // mesh-local space
  age: number;            // seconds since emission
  strength: number;       // initial displacement amplitude
}

const GLASS_RIPPLE_SPEED = 2.5;     // world units / second
const GLASS_RIPPLE_WIDTH = 0.35;    // ring thickness
const GLASS_RIPPLE_LIFE = 1.8;      // seconds before despawn
const GLASS_RIPPLE_AMP = 0.18;      // max displacement
const GLASS_RIPPLE_MAX = 6;         // max simultaneous ripples

function GlassRipple() {
  const meshRef = useRef<THREE.Mesh>(null);
  const origPos = useRef<Float32Array | null>(null);
  const currPos = useRef<Float32Array | null>(null);
  const geoReady = useRef(false);
  const ripples = useRef<Ripple[]>([]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (!geoReady.current) {
      const arr = mesh.geometry.attributes.position.array as Float32Array;
      origPos.current = new Float32Array(arr);
      currPos.current = new Float32Array(arr);
      geoReady.current = true;
    }
    mesh.rotation.y += 0.003;

    // Age ripples, remove expired
    const dt = Math.min(delta, 0.05);
    for (const r of ripples.current) r.age += dt;
    ripples.current = ripples.current.filter((r) => r.age < GLASS_RIPPLE_LIFE);

    if (ripples.current.length === 0) return;

    const posAttr = mesh.geometry.attributes.position;
    const arr = posAttr.array as Float32Array;
    const orig = origPos.current!;
    const active = ripples.current;

    for (let i = 0; i < arr.length; i += 3) {
      let dx = 0, dy = 0, dz = 0;
      for (let r = 0; r < active.length; r++) {
        const rip = active[r];
        const vx = orig[i] - rip.origin.x;
        const vy = orig[i + 1] - rip.origin.y;
        const vz = orig[i + 2] - rip.origin.z;
        const dist = Math.sqrt(vx * vx + vy * vy + vz * vz);
        const waveRadius = rip.age * GLASS_RIPPLE_SPEED;
        const diff = dist - waveRadius;
        if (Math.abs(diff) < GLASS_RIPPLE_WIDTH) {
          const envelope = 1 - Math.abs(diff) / GLASS_RIPPLE_WIDTH;
          const decay = 1 - rip.age / GLASS_RIPPLE_LIFE;
          const amp = GLASS_RIPPLE_AMP * envelope * decay * rip.strength;
          const len = Math.max(dist, 1e-5);
          const nx = vx / len, ny = vy / len, nz = vz / len;
          const wave = Math.sin(diff * 18) * amp;
          dx += nx * wave; dy += ny * wave; dz += nz * wave;
        }
      }
      arr[i] = orig[i] + dx;
      arr[i + 1] = orig[i + 1] + dy;
      arr[i + 2] = orig[i + 2] + dz;
    }
    posAttr.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  });

  function onPointerDown(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation();
    if (!meshRef.current || !geoReady.current) return;
    const invMat = meshRef.current.matrixWorld.clone().invert();
    const origin = e.point.clone().applyMatrix4(invMat);
    if (ripples.current.length >= GLASS_RIPPLE_MAX) ripples.current.shift();
    ripples.current.push({ origin, age: 0, strength: 1 });
  }

  return (
    <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.4}>
      <mesh ref={meshRef} onPointerDown={onPointerDown} castShadow>
        <torusKnotGeometry args={TKNOT_ARGS} />
        <meshPhysicalMaterial
          color="#ffffff"
          transmission={0.95}
          thickness={1.5}
          roughness={0.05}
          metalness={0}
          ior={1.5}
          transparent
          opacity={0.8}
        />
      </mesh>
    </Float>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CHROME — MAGNETIC LIQUID BULGE
// Hold and drag over the mesh to push a liquid-mercury bulge that follows
// the cursor in 3D. Vertices near the hit point bulge outward along their
// normal. On release, the bulge recedes with damped spring physics.
// ─────────────────────────────────────────────────────────────────────────────

const BULGE_RADIUS = 0.7;
const BULGE_SIGMA2 = 2 * (BULGE_RADIUS * 0.4) ** 2;
const BULGE_MAX_AMP = 0.35;
const BULGE_SPRING_K = 0.10;
const BULGE_DAMPING = 0.78;

function ChromeBulge() {
  const meshRef = useRef<THREE.Mesh>(null);
  const origPos = useRef<Float32Array | null>(null);
  const currPos = useRef<Float32Array | null>(null);
  const vel = useRef<Float32Array | null>(null);
  const geoReady = useRef(false);
  const isDown = useRef(false);
  const targetLocal = useRef(new THREE.Vector3());

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (!geoReady.current) {
      const arr = mesh.geometry.attributes.position.array as Float32Array;
      origPos.current = new Float32Array(arr);
      currPos.current = new Float32Array(arr);
      vel.current = new Float32Array(arr.length);
      geoReady.current = true;
    }
    mesh.rotation.y += 0.003;

    const posAttr = mesh.geometry.attributes.position;
    const arr = posAttr.array as Float32Array;
    const orig = origPos.current!, curr = currPos.current!, v = vel.current!;
    const tgt = targetLocal.current;
    let totalDisp = 0;

    for (let i = 0; i < arr.length; i += 3) {
      const vx = orig[i] - tgt.x;
      const vy = orig[i + 1] - tgt.y;
      const vz = orig[i + 2] - tgt.z;
      const dist2 = vx * vx + vy * vy + vz * vz;

      let targetDisp = 0;
      if (isDown.current && dist2 < BULGE_RADIUS * BULGE_RADIUS) {
        const w = Math.exp(-dist2 / BULGE_SIGMA2);
        targetDisp = BULGE_MAX_AMP * w;
      }

      // Spring toward target displacement (along vertex normal ≈ position direction)
      const diff = targetDisp - (curr[i] - orig[i]);
      // Only apply bulge along the radial direction from center
      const len = Math.sqrt(orig[i] ** 2 + orig[i + 1] ** 2 + orig[i + 2] ** 2);
      const nx = len > 1e-5 ? orig[i] / len : 0;
      const ny = len > 1e-5 ? orig[i + 1] / len : 0;
      const nz = len > 1e-5 ? orig[i + 2] / len : 0;

      // Current bulge amount along normal
      const currBulge = (curr[i] - orig[i]) * nx + (curr[i + 1] - orig[i + 1]) * ny + (curr[i + 2] - orig[i + 2]) * nz;
      const bulgeDiff = targetDisp - currBulge;
      v[i]     = v[i]     * BULGE_DAMPING + bulgeDiff * nx * BULGE_SPRING_K;
      v[i + 1] = v[i + 1] * BULGE_DAMPING + bulgeDiff * ny * BULGE_SPRING_K;
      v[i + 2] = v[i + 2] * BULGE_DAMPING + bulgeDiff * nz * BULGE_SPRING_K;
      curr[i]     += v[i];
      curr[i + 1] += v[i + 1];
      curr[i + 2] += v[i + 2];
      arr[i]     = curr[i];
      arr[i + 1] = curr[i + 1];
      arr[i + 2] = curr[i + 2];
      totalDisp += Math.abs(bulgeDiff);
    }

    posAttr.needsUpdate = true;
    mesh.geometry.computeVertexNormals();

    // Snap to rest when settled
    if (!isDown.current && totalDisp < 0.001) {
      for (let i = 0; i < arr.length; i++) { curr[i] = orig[i]; arr[i] = orig[i]; v[i] = 0; }
      posAttr.needsUpdate = true;
    }
  });

  function onPointerDown(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation();
    if (!meshRef.current || !geoReady.current) return;
    isDown.current = true;
    const invMat = meshRef.current.matrixWorld.clone().invert();
    targetLocal.current.copy(e.point).applyMatrix4(invMat);
    (e.nativeEvent.target as Element).setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e: ThreeEvent<PointerEvent>) {
    if (!isDown.current || !meshRef.current || !geoReady.current) return;
    e.stopPropagation();
    const invMat = meshRef.current.matrixWorld.clone().invert();
    targetLocal.current.copy(e.point).applyMatrix4(invMat);
  }
  function onPointerUp(e: ThreeEvent<PointerEvent>) { e.stopPropagation(); isDown.current = false; }

  return (
    <mesh ref={meshRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerLeave={onPointerUp} castShadow>
      <torusKnotGeometry args={TKNOT_ARGS} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.02} metalness={1} envMapIntensity={1.5} />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SCENE ROOT
// ─────────────────────────────────────────────────────────────────────────────

export function ConfiguratorScene({ material, light }: ConfiguratorSceneProps) {
  const preset = LIGHT_PRESETS[light];
  return (
    <>
      <ambientLight intensity={preset.ambIntensity} color={preset.ambient} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} color={preset.dir1} />
      <directionalLight position={[-5, -3, 2]} intensity={0.6} color={preset.dir2} />
      <pointLight position={[0, 0, 3]} intensity={5} color={preset.dir1} distance={10} />

      {material === 'holographic' && <HolographicSlime />}
      {material === 'wireframe'   && <WireframeElastic />}
      {material === 'glass'       && <GlassRipple />}
      {material === 'chrome'      && <ChromeBulge />}

      <Environment preset="city" />
    </>
  );
}
