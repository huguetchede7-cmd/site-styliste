'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

type Ref = MutableRefObject<number>;

const N = 10;      // nombre de looks
const R = 4.2;     // rayon de l'anneau
const W = 1.7;     // largeur d'une carte
const H = 2.5;     // hauteur d'une carte
const sm = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

function Looks({ progress, smooth }: { progress: Ref; smooth: Ref }) {
  const invalidate = useThree((s) => s.invalidate);
  const group = useRef<THREE.Group>(null);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const mats = useMemo(
    () => Array.from({ length: N }, () =>
      new THREE.MeshBasicMaterial({ color: 0x1a2f2a, side: THREE.DoubleSide, toneMapped: false })),
    [],
  );

  // Charge les photos look-1 à look-10
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let dead = false;
    mats.forEach((m, i) => {
      loader.load(`/images/look-${i + 1}.jpg`, (t) => {
        if (dead) { t.dispose(); return; }
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        const ar = t.image.width / t.image.height;
        const pa = W / H;
        if (ar > pa) { t.repeat.x = pa / ar; t.offset.x = (1 - t.repeat.x) / 2; }
        else { t.repeat.y = ar / pa; t.offset.y = (1 - t.repeat.y) / 2; }
        m.map = t;
        m.color.set(0xffffff);
        m.needsUpdate = true;
        invalidate();
      });
    });
    return () => { dead = true; mats.forEach((m) => { m.map?.dispose(); m.dispose(); }); };
  }, [mats, invalidate]);

  // Redessine quand on défile ou qu'on change la taille de l'écran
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
    const p = smooth.current;
    const k = size.width < size.height ? 1.3 : 1; // caméra plus loin sur téléphone
    const rot = p * Math.PI * 2 * ((N - 1) / N);  // le dernier look finit face à l'écran

    if (group.current) group.current.rotation.y = -rot;
    meshes.current.forEach((m, i) => {
      if (!m) return;
      const f = Math.cos((i * Math.PI * 2) / N - rot); // 1 = face à la caméra
      const e = sm((f + 0.3) / 1.3);
      m.scale.setScalar(1 + 0.14 * e);                 // le look de face grossit un peu
      const mat = m.material as THREE.MeshBasicMaterial;
      if (mat.map) mat.color.setScalar(0.22 + 0.78 * e); // les autres s'assombrissent
    });
const intro = 1 - sm(p / 0.14); // 1 au début, 0 une fois l'intro passée
camera.position.set(0, 0.9 - 0.8 * sm(p * 1.4), (11.2 - 2.2 * Math.sin(Math.PI * p) + 2.2 * intro) * k);
camera.lookAt(0, -0.6 + 1.8 * intro, 0);
    if (Math.abs(progress.current - smooth.current) > 0.0005) invalidate();
  });

  return (
    <group ref={group}>
      {mats.map((m, i) => {
        const a = (i * Math.PI * 2) / N;
        return (
          <mesh
            key={i}
            ref={(el) => { meshes.current[i] = el; }}
            position={[R * Math.sin(a), 0, R * Math.cos(a)]}
            rotation={[0, a, 0]}
            material={m}
          >
            <planeGeometry args={[W, H]} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function Ring({ progress }: { progress: Ref }) {
  const smooth = useRef(0);
  return (
    <Canvas
      className="gl"
      aria-hidden="true"
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ fov: 36, near: 0.1, far: 60, position: [0, 0.9, 11.2] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
    >
      <Looks progress={progress} smooth={smooth} />
    </Canvas>
  );
}