import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshDistortMaterial, Float, Icosahedron, TorusKnot } from '@react-three/drei';
import * as THREE from 'three';

/**
 * The central morphing geometry: a distorted torus knot wrapped in a
 * holographic shell, plus an orbiting wireframe icosahedron. Reacts to
 * pointer position and scroll progress (0..1) passed via props.
 */
function MorphingKnot({ scrollProgress }: { scrollProgress: { current: number } }) {
  const knotRef = useRef<THREE.Mesh>(null);
  const shellRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const mx = state.pointer.x;
    const my = state.pointer.y;
    const scroll = scrollProgress.current;

    if (knotRef.current) {
      knotRef.current.rotation.x = t * 0.15 + my * 0.3;
      knotRef.current.rotation.y = t * 0.2 + mx * 0.4;
      // subtle scale pulse driven by scroll
      const s = 1 + Math.sin(t * 0.8) * 0.04 - scroll * 0.25;
      knotRef.current.scale.setScalar(s);
    }
    if (shellRef.current) {
      shellRef.current.rotation.x = -t * 0.1;
      shellRef.current.rotation.y = t * 0.15;
      shellRef.current.position.y = Math.sin(t * 0.5) * 0.15;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.6}>
        <TorusKnot ref={knotRef} args={[1.1, 0.32, 220, 32, 2, 3]}>
          <MeshDistortMaterial
            color="#8b5cf6"
            emissive="#5b21b6"
            emissiveIntensity={0.4}
            roughness={0.15}
            metalness={0.9}
            distort={0.35}
            speed={2}
            envMapIntensity={1.2}
          />
        </TorusKnot>

        {/* Holographic shell */}
        <Icosahedron ref={shellRef} args={[2.1, 1]}>
          <meshBasicMaterial
            color="#22d3ee"
            wireframe
            transparent
            opacity={0.12}
          />
        </Icosahedron>
      </Float>
    </group>
  );
}

/**
 * A reactive particle wave grid that ripples and tilts toward the pointer.
 */
function ParticleWave() {
  const pointsRef = useRef<THREE.Points>(null);
  const { viewport } = useThree();

  const positions = useMemo(() => {
    const count = 60;
    const arr = new Float32Array(count * count * 3);
    const spacing = 0.18;
    const offset = (count * spacing) / 2;
    let i = 0;
    for (let x = 0; x < count; x++) {
      for (let z = 0; z < count; z++) {
        arr[i++] = x * spacing - offset;
        arr[i++] = 0;
        arr[i++] = z * spacing - offset;
      }
    }
    return arr;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const mx = state.pointer.x;
    const my = state.pointer.y;
    if (!pointsRef.current) return;

    const geom = pointsRef.current.geometry;
    const pos = geom.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const count = 60;
    const spacing = 0.18;
    const offset = (count * spacing) / 2;

    let idx = 0;
    for (let x = 0; x < count; x++) {
      for (let z = 0; z < count; z++) {
        const px = x * spacing - offset;
        const pz = z * spacing - offset;
        const dist = Math.sqrt(px * px + pz * pz);
        arr[idx + 1] =
          Math.sin(dist * 1.5 - t * 1.8) * 0.35 +
          Math.sin(px * 0.5 + t) * 0.1;
        idx += 3;
      }
    }
    pos.needsUpdate = true;

    pointsRef.current.rotation.x = -0.2 + my * 0.15;
    pointsRef.current.rotation.z = mx * 0.1;
  });

  return (
    <points ref={pointsRef} position={[0, -2.2, 0]}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#60a5fa"
        size={0.05}
        transparent
        opacity={0.9}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/**
 * Mouse-follow spotlight that paints a moving highlight across the scene.
 */
function MouseLight() {
  const lightRef = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    if (!lightRef.current) return;
    const target = new THREE.Vector3(
      state.pointer.x * 4,
      state.pointer.y * 3,
      2,
    );
    lightRef.current.position.lerp(target, 0.08);
  });
  return <pointLight ref={lightRef} color="#22d3ee" intensity={20} distance={12} />;
}

export function HeroScene({ scrollProgress }: { scrollProgress: { current: number } }) {
  return (
    <>
      <ambientLight intensity={0.3} color="#6366f1" />
      <directionalLight position={[5, 5, 5]} intensity={0.8} color="#8b5cf6" />
      <directionalLight position={[-5, -3, 2]} intensity={0.4} color="#22d3ee" />
      <MouseLight />
      <MorphingKnot scrollProgress={scrollProgress} />
      <ParticleWave />
    </>
  );
}
