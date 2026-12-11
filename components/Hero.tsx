'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { panels } from '@/lib/content';
import Seal from '@/components/Seal';

const Scene = dynamic(() => import('./Scene'), { ssr: false });

type Mode = 'pending' | '3d' | 'lite';

export default function Hero() {
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [mode, setMode] = useState<Mode>('pending');

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let gl = false;
    try { gl = !!document.createElement('canvas').getContext('webgl'); } catch { /* WebGL indisponible */ }
    setMode(!reduce && gl ? '3d' : 'lite');
  }, []);

  useEffect(() => {
    if (mode !== '3d' || !track.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const els = Array.from(track.current.querySelectorAll<HTMLElement>('[data-panel]'));
    const bar = track.current.querySelector<HTMLElement>('[data-bar]');
    const st = ScrollTrigger.create({
      trigger: track.current, start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        progress.current = p;
        if (bar) bar.style.width = `${p * 100}%`;
        els.forEach((el, i) => {
          const { a, b } = panels[i];
          const o = Math.max(0, Math.min(1, Math.min((p - a) / 0.03, (b - p) / 0.03)));
          el.style.opacity = String(o);
          el.style.transform = `translateY(${(1 - o) * 14}px)`;
          el.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
        });
      },
    });
    return () => st.kill();
  }, [mode]);

  const is3d = mode === '3d';
  return (
    <div ref={track} className={is3d ? 'track' : 'track lite'}>
      <div className="stage">
        {is3d && <Scene progress={progress} />}
        {panels.map((p) => (
          <div key={p.title} data-panel className={`panel${p.hero ? ' c top' : ''}${p.cta ? ' c' : ''}`}>
            {p.hero ? (<><Seal className="hero-seal" /><h1 className="sr">{p.title}</h1></>) : <h2>{p.title}</h2>}
            <p>{p.text}</p>
            {p.cta && (
              <div className="btns">
                <a className="btn main" href="#collections">Voir les collections</a>
                <a className="btn" href="#contact">Demander une création</a>
              </div>
            )}
          </div>
        ))}
        {is3d && <div className="bar" aria-hidden="true"><b data-bar /></div>}
      </div>
    </div>
  );
}