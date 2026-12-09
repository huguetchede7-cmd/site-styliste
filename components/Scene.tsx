'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

type Ref = MutableRefObject<number>;

const K = [
  { t: 0, p: [0, 1.7, 10], ly: 1.5, r: 0, mx: 0 },
  { t: 0.12, p: [0, 1.7, 9], ly: 1.5, r: 0, mx: 0 },
  { t: 0.3, p: [3.2, 1.9, 6.5], ly: 1.5, r: 1.2, mx: 0 },
  { t: 0.5, p: [0.9, 2.3, 2.4], ly: 2.15, r: 2.4, mx: 0 },
  { t: 0.7, p: [-3.6, 1.3, 5.5], ly: 1.4, r: 4.2, mx: 0 },
  { t: 0.88, p: [0, 2.2, 11], ly: 1.6, r: 5.6, mx: 2.4 },
  { t: 1, p: [0, 1.7, 7.5], ly: 1.5, r: 6.283, mx: 0 },
];
const sm = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function key(p: number) {
  let i = 0;
  while (i < K.length - 2 && p > K[i + 1].t) i++;
  const a = K[i], b = K[i + 1], k = sm((p - a.t) / (b.t - a.t));
  return { a, b, k };
}

function makeTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#2b2f8f'; g.fillRect(0, 0, 256, 256);
  const diamond = (cx: number, cy: number, r: number, col: string) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx + r, cy); g.lineTo(cx, cy + r); g.lineTo(cx - r, cy); g.fill();
  };
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    diamond(x * 64 + 32, y * 64 + 32, 24, '#e0a83c'); diamond(x * 64 + 32, y * 64 + 32, 12, '#11123a');
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3);
  return t;
}

function Rig({ progress, smooth }: { progress: Ref; smooth: Ref }) {
  useFrame(({ camera, size }) => {
    smooth.current += (progress.current - smooth.current) * 0.12;
    const { a, b, k } = key(smooth.current);
    const narrow = size.width < size.height;
    camera.position.set(lerp(a.p[0], b.p[0], k), lerp(a.p[1], b.p[1], k), lerp(a.p[2], b.p[2], k) * (narrow ? 1.25 : 1));
    camera.lookAt(0, lerp(a.ly, b.ly, k) - (narrow ? 0.35 : 0), 0);
  });
  return null;
}

function Dress({ smooth }: { smooth: Ref }) {
  const group = useRef<THREE.Group>(null);
  const mats = useRef<THREE.MeshStandardMaterial[]>([]);
  const tex = useMemo(makeTexture, []);
  const geo = useMemo(() => {
    const pts = [[0.001, 0], [0.95, 0], [0.9, 0.55], [0.64, 1.2], [0.32, 1.65], [0.27, 1.85], [0.38, 2.15], [0.34, 2.4], [0.14, 2.6], [0.1, 2.78]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(70), 64);
  }, []);
  const add = (m: THREE.MeshStandardMaterial | null) => { if (m && !mats.current.includes(m)) mats.current.push(m); };

  useFrame(({ size }) => {
    const p = smooth.current, { a, b, k } = key(p), g = group.current;
    if (!g) return;
    const o = sm((p - 0.02) / 0.24);
    mats.current.forEach((m) => { m.opacity = o; });
    g.rotation.y = lerp(a.r, b.r, k);
    g.position.x = lerp(a.mx, b.mx, k) * (size.width < size.height ? 0.4 : 1);
    g.position.y = (1 - o) * -0.6;
    g.scale.setScalar(0.85 + 0.15 * o);
  });

  return (
    <group ref={group}>
      <mesh geometry={geo}><meshStandardMaterial ref={add} map={tex} roughness={0.55} side={THREE.DoubleSide} transparent /></mesh>
      <mesh position={[0, 1.75, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.29, 0.035, 12, 48]} /><meshStandardMaterial ref={add} color="#e0a83c" metalness={0.7} roughness={0.3} transparent /></mesh>
      <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.95, 0.02, 8, 72]} /><meshStandardMaterial ref={add} color="#e0a83c" metalness={0.7} roughness={0.3} transparent /></mesh>
      <mesh position={[0, 3, 0]} scale={[1, 1.15, 1]}><sphereGeometry args={[0.2, 24, 24]} /><meshStandardMaterial ref={add} color="#6b3f2a" roughness={0.6} transparent /></mesh>
      <mesh position={[0, 2.78, 0]}><cylinderGeometry args={[0.07, 0.09, 0.3, 16]} /><meshStandardMaterial ref={add} color="#6b3f2a" roughness={0.6} transparent /></mesh>
    </group>
  );
}

export default function Scene({ progress }: { progress: Ref }) {
  const smooth = useRef(0);
  return (
    <Canvas className="gl" aria-hidden="true" dpr={[1, 1.75]} camera={{ fov: 36, near: 0.1, far: 60, position: [0, 1.7, 10] }} gl={{ antialias: true, alpha: true }}>
      <fog attach="fog" args={['#11123a', 9, 22]} />
      <ambientLight intensity={0.55} color="#8d8fd6" />
      <directionalLight position={[4, 6, 5]} intensity={1.5} color="#ffe2b0" />
      <directionalLight position={[-5, 3, -4]} intensity={1.1} color="#6f7cff" />
      <Rig progress={progress} smooth={smooth} />
      <Dress smooth={smooth} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><circleGeometry args={[4.5, 64]} /><meshBasicMaterial color="#e0a83c" transparent opacity={0.1} /></mesh>
    </Canvas>
  );
}