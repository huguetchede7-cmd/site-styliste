import Link from 'next/link';
import Visual from '@/components/Visual';
import { steps, services } from '@/lib/content';
import { getCollections } from '@/lib/data';

export const revalidate = 60;

export default async function Sections() {
  const collections = await getCollections();
  return (
    <>
      <section className="sec" id="createur"><div className="in two">
        <div className="portrait">Portrait du créateur (à fournir)</div>
        <div><h2>Le créateur</h2>
          <p>HBC Atelier est né d’une conviction : un vêtement doit raconter celui qui le porte. Entre les savoir-faire du Bénin et un regard contemporain, Hugues Best Carter compose des silhouettes élégantes, faites pour durer.</p></div>
      </div></section>

      <section className="sec" id="collections"><div className="in">
        <h2>Collections</h2>
        {collections.length === 0 ? <p>Les collections arrivent bientôt.</p> : (
          <div className="cols">
            {collections.map((c, i) => (
              <Link key={c.slug} className="col" href={`/collections/${c.slug}`}>
                <Visual src={c.pieces[0]?.images[0]} alt={c.nom} hue={i * 40} /><b>{c.nom}</b><span>{c.meta}</span>
              </Link>
            ))}
          </div>
        )}
      </div></section>

      <section className="sec" id="savoir-faire"><div className="in two">
        <div><h2>Savoir-faire</h2><p>De l’idée au vêtement fini, chaque étape se fait à l’atelier.</p></div>
        <ol className="steps">{steps.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ol>
      </div></section>

      <section className="sec" id="services"><div className="in">
        <h2>Services</h2>
        <ul className="svc">{services.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul>
      </div></section>
    </>
  );
}