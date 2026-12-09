import Link from 'next/link';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Visual from '@/components/Visual';
import { getCollections } from '@/lib/data';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Collections – Nom de la marque',
  description: 'Les collections et créations sur mesure. [À valider avec le styliste]',
};

export default async function CollectionsPage() {
  const collections = await getCollections();
  return (
    <>
      <Header />
      <main className="page"><div className="in">
        <h1>Collections</h1>
        {collections.length === 0 ? <p>Les collections arrivent bientôt.</p> : (
          <div className="cols">
            {collections.map((c, i) => (
              <Link key={c.slug} className="col" href={`/collections/${c.slug}`}>
                <Visual src={c.pieces[0]?.images[0]} alt={c.nom} hue={i * 40} />
                <b>{c.nom}</b><span>{c.meta}</span>
              </Link>
            ))}
          </div>
        )}
      </div></main>
    </>
  );
}