import Link from 'next/link';
import Seal from '@/components/Seal';

export default function Header() {
  return (
    <header className="hdr">
      <Link className="seal" href="/">
        <Seal />
        <span className="sr">HBC Atelier, retour à l’accueil</span>
      </Link>
      <nav aria-label="Navigation principale">
        <Link className="hide" href="/collections">Collections</Link>
        <Link className="hide" href="/#createur">Le créateur</Link>
        <Link className="hide" href="/#services">Services</Link>
        <Link className="pill" href="/#contact">Contact</Link>
      </nav>
    </header>
  );
}