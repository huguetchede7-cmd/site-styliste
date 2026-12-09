import Link from 'next/link';
import { brand } from '@/lib/content';

export default function Header() {
  return (
    <header className="hdr">
      <Link className="brand" href="/">{brand.name}</Link>
      <nav aria-label="Navigation principale">
        <Link className="hide" href="/collections">Collections</Link>
        <Link className="hide" href="/#createur">Le créateur</Link>
        <Link className="hide" href="/#services">Services</Link>
        <Link className="pill" href="/#contact">Contact</Link>
      </nav>
    </header>
  );
}