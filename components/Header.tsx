'use client';
import { useState } from 'react';
import Link from 'next/link';
import Seal from '@/components/Seal';

export default function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="hdr">
      <Link className="seal" href="/" onClick={close}>
        <Seal />
        <span className="sr">HBC Atelier, retour à l’accueil</span>
      </Link>
      <nav aria-label="Navigation principale">
        <Link className="hide" href="/collections">Collections</Link>
        <Link className="hide" href="/#createur">Le créateur</Link>
        <Link className="hide" href="/#services">Services</Link>
        <Link className="pill" href="/#contact" onClick={close}>Contact</Link>
        <button
          type="button"
          className="burger"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => setOpen(!open)}
        >
          <span /><span /><span />
        </button>
      </nav>
      {open && (
        <div id="menu-mobile" className="drawer">
          <Link href="/collections" onClick={close}>Collections</Link>
          <Link href="/#createur" onClick={close}>Le créateur</Link>
          <Link href="/#services" onClick={close}>Services</Link>
        </div>
      )}
    </header>
  );
}