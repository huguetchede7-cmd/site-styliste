import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Visual from '@/components/Visual';
import { getCollection } from '@/lib/data';

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCollection(slug);
  return c ? { title: `${c.nom} – Nom de la marque`, description: c.intro } : {};
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const c = await getCollection(slug);
  if (!c) notFound();

  return (
    <>
      <Header />
      <main className="page"><div className="in">
        <p className="crumb"><Link href="/collections">Collections</Link> / {c.nom}</p>
        <h1>{c.nom}</h1>
        <p>{c.intro}</p>
        {c.pieces.length === 0 ? (
          <p>Chaque pièce est unique. <Link href="/#contact">Décrivez-nous votre projet</Link>.</p>
        ) : (
          <div className="cols">
            {c.pieces.map((p, i) => (
              <Link key={p.slug} className="col" href={`/collections/${c.slug}/${p.slug}`}>
                <Visual src={p.images[0]} alt={p.nom} hue={i * 40} />
                <b>{p.nom}</b>{p.disponibilite && <span>{p.disponibilite}</span>}
              </Link>
            ))}
          </div>
        )}
      </div></main>
    </>
  );
}