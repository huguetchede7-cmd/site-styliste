'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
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

// Motif géométrique du tissu
function makeTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#1f5a4c'; g.fillRect(0, 0, 256, 256);
  const diamond = (cx: number, cy: number, r: number, col: string) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx + r, cy); g.lineTo(cx, cy + r); g.lineTo(cx - r, cy); g.fill();
  };
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    diamond(x * 64 + 32, y * 64 + 32, 24, '#c9a24b'); diamond(x * 64 + 32, y * 64 + 32, 12, '#0d2420');
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Fin tissage : donne du relief au tissu
function makeBump() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d')!;
  g.fillStyle = '#808080'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#b0b0b0';
  for (let i = 0; i < 64; i += 4) { g.fillRect(i, 0, 1, 64); g.fillRect(0, i + 2, 64, 1); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30);
  return t;
}

// Ombre douce sous la robe
function makeShadow() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 8, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,0.9)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Silhouette de la robe, avec plis qui s'élargissent vers le bas
function makeDressGeometry() {
  const pts = [[0.001, 0], [1.05, 0], [0.98, 0.4], [0.78, 0.95], [0.5, 1.4], [0.3, 1.7], [0.26, 1.85],
    [0.3, 2.0], [0.36, 2.2], [0.33, 2.42], [0.2, 2.58], [0.1, 2.7], [0.09, 2.78]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(90), 96);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const r = Math.hypot(x, z), th = Math.atan2(z, x);
    const t = Math.min(1, Math.max(0, (1.7 - y) / 1.7));
    const f = 1 + 0.07 * t * t * Math.sin(th * 14) + 0.03 * t * Math.sin(th * 7 + 1);
    pos.setXYZ(i, Math.cos(th) * r * f, y + 0.025 * t * Math.sin(th * 14 + 1), Math.sin(th) * r * f);
  }
  g.computeVertexNormals();
  return g;
}

function Rig({ progress, smooth }: { progress: Ref; smooth: Ref }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const redraw = () => invalidate();
    window.addEventListener('scroll', redraw, { passive: true });
    window.addEventListener('resize', redraw);
    return () => {
      window.removeEventListener('scroll', redraw);
      window.removeEventListener('resize', redraw);
    };
  }, [invalidate]);

  useFrame(({ camera, size }) => {
    smooth.current += (progress.current - smooth.current) * 0.12;
    const { a, b, k } = key(smooth.current);
    const narrow = size.width < size.height;
    camera.position.set(lerp(a.p[0], b.p[0], k), lerp(a.p[1], b.p[1], k), lerp(a.p[2], b.p[2], k) * (narrow ? 1.25 : 1));
    camera.lookAt(0, lerp(a.ly, b.ly, k) - (narrow ? 0.35 : 0), 0);
    if (Math.abs(progress.current - smooth.current) > 0.0005) invalidate();
  });
  return null;
}

function Dress({ smooth }: { smooth: Ref }) {
  const group = useRef<THREE.Group>(null);
  const mats = useRef<THREE.Material[]>([]);
  const shadowMat = useRef<THREE.MeshBasicMaterial>(null);
  const tex = useMemo(makeTexture, []);
  const bump = useMemo(makeBump, []);
  const shadow = useMemo(makeShadow, []);
  const geo = useMemo(makeDressGeometry, []);
  const add = (m: THREE.Material | null) => { if (m && !mats.current.includes(m)) mats.current.push(m); };

  const fabric = {
    map: tex, bumpMap: bump, bumpScale: 0.03, roughness: 0.65,
    sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color('#c9a24b'),
    side: THREE.DoubleSide, transparent: true,
  };

  useFrame(({ size }) => {
    const p = smooth.current, { a, b, k } = key(p), g = group.current;
    if (!g) return;
    const o = sm((p - 0.02) / 0.24);
    mats.current.forEach((m) => { m.opacity = o; });
    if (shadowMat.current) shadowMat.current.opacity = 0.6 * o;
    g.rotation.y = lerp(a.r, b.r, k);
    g.position.x = lerp(a.mx, b.mx, k) * (size.width < size.height ? 0.4 : 1);
    g.position.y = (1 - o) * -0.6;
    g.scale.setScalar(0.85 + 0.15 * o);
  });

  return (
    <group ref={group}>
      {/* Ombre au sol */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <planeGeometry args={[3.2, 3.2]} />
        <meshBasicMaterial ref={shadowMat} map={shadow} transparent depthWrite={false} />
      </mesh>

      {/* Robe */}
      <mesh geometry={geo}><meshPhysicalMaterial ref={add} {...fabric} /></mesh>
      <mesh position={[0, 1.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.27, 0.03, 12, 48]} />
        <meshStandardMaterial ref={add} color="#c9a24b" metalness={0.8} roughness={0.25} transparent />
      </mesh>
      <mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.04, 0.015, 8, 96]} />
        <meshStandardMaterial ref={add} color="#c9a24b" metalness={0.8} roughness={0.25} transparent />
      </mesh>

      {/* Bras : manche en tissu, avant-bras et main */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.36, 2.45, 0]} rotation={[0, 0, s * 0.2]}>
          <mesh position={[0, -0.25, 0]}>
            <cylinderGeometry args={[0.075, 0.065, 0.55, 20]} />
            <meshPhysicalMaterial ref={add} {...fabric} />
          </mesh>
          <mesh position={[0, -0.78, 0]}>
            <cylinderGeometry args={[0.055, 0.045, 0.5, 16]} />
            <meshStandardMaterial ref={add} color="#6b3f2a" roughness={0.55} transparent />
          </mesh>
          <mesh position={[0, -1.05, 0]}>
            <sphereGeometry args={[0.05, 12, 12]} />
            <meshStandardMaterial ref={add} color="#6b3f2a" roughness={0.55} transparent />
          </mesh>
        </group>
      ))}

      {/* Cou, tête et cheveux */}
      <mesh position={[0, 2.82, 0]}>
        <cylinderGeometry args={[0.065, 0.085, 0.3, 16]} />
        <meshStandardMaterial ref={add} color="#6b3f2a" roughness={0.55} transparent />
      </mesh>
      <mesh position={[0, 3.0, 0]} scale={[0.92, 1.15, 0.95]}>
        <sphereGeometry args={[0.2, 32, 32]} />
        <meshStandardMaterial ref={add} color="#6b3f2a" roughness={0.55} transparent />
      </mesh>
      <mesh position={[0, 3.03, -0.01]}>
        <sphereGeometry args={[0.215, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        <meshStandardMaterial ref={add} color="#16110e" roughness={0.8} transparent side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export default function Scene({ progress }: { progress: Ref }) {
  const smooth = useRef(0);
  return (
<Canvas className="gl" aria-hidden="true" frameloop="demand" dpr={[1, 1.25]} camera={{ fov: 36, near: 0.1, far: 60, position: [0, 1.7, 10] }} gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}>      <fog attach="fog" args={['#0d2420', 9, 22]} />
      <hemisphereLight args={['#a8d4c4', '#2a1a10', 0.6]} />
      <directionalLight position={[4, 6, 5]} intensity={2} color="#ffe2b0" />
      <directionalLight position={[-5, 3, -4]} intensity={1.4} color="#5fbfa0" />
      <pointLight position={[0, 2.4, 2.5]} intensity={8} distance={7} color="#ffd9a0" />
      <Rig progress={progress} smooth={smooth} />
      <Dress smooth={smooth} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[4.5, 64]} />
        <meshBasicMaterial color="#c9a24b" transparent opacity={0.1} />
      </mesh>
    </Canvas>
  );
}