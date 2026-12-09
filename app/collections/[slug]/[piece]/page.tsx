import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Visual from '@/components/Visual';
import { getCollection } from '@/lib/data';

export const revalidate = 60;

type Props = { params: Promise<{ slug: string; piece: string }> };

async function find(slug: string, piece: string) {
  const c = await getCollection(slug);
  const p = c?.pieces.find((x) => x.slug === piece);
  return c && p ? { c, p } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, piece } = await params;
  const f = await find(slug, piece);
  return f ? { title: `${f.p.nom} – ${f.c.nom}`, description: f.p.description } : {};
}

export default async function PiecePage({ params }: Props) {
  const { slug, piece } = await params;
  const f = await find(slug, piece);
  if (!f) notFound();
  const { c, p } = f;
  const visuals = p.images.length ? p.images : [undefined, undefined, undefined];

  return (
    <>
      <Header />
      <main className="page"><div className="in">
        <p className="crumb">
          <Link href="/collections">Collections</Link> / <Link href={`/collections/${c.slug}`}>{c.nom}</Link> / {p.nom}
        </p>
        <div className="two">
          <div className="gal">
            {visuals.map((src, i) => <Visual key={i} src={src} alt={`${p.nom}, vue ${i + 1}`} hue={i * 25} />)}
          </div>
          <div>
            <h1>{p.nom}</h1>
            <p>{p.description}</p>
            <dl className="dl">
              <dt>Collection</dt><dd>{c.nom}</dd>
              {p.matieres.length > 0 && (<><dt>Matières</dt><dd>{p.matieres.join(', ')}</dd></>)}
              {p.disponibilite && (<><dt>Disponibilité</dt><dd>{p.disponibilite}</dd></>)}
            </dl>
            <Link className="btn main" href="/#contact">Demander des renseignements</Link>
          </div>
        </div>
      </div></main>
    </>
  );
}