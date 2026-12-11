import Link from 'next/link';

function Seal() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="30" fill="none" stroke="#c9a24b" strokeWidth="1.2" />
      <circle cx="32" cy="32" r="26" fill="none" stroke="#c9a24b" strokeWidth="0.5" />
      <text x="32" y="35" textAnchor="middle" fontSize="17" fill="#f1e9d6" style={{ fontFamily: 'var(--serif), Georgia, serif', fontWeight: 500 }}>HBC</text>
      <text x="32" y="46" textAnchor="middle" fontSize="5.2" letterSpacing="1.6" fill="#c9a24b" style={{ fontFamily: 'var(--sans), system-ui, sans-serif' }}>ATELIER</text>
    </svg>
  );
}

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