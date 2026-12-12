import Link from 'next/link';
import { requireAdmin } from '@/lib/require-admin';
import { setStatus, deleteCollection } from '../actions';

const LABEL: Record<string, string> = { draft: 'Brouillon', published: 'Publié', archived: 'Archivé' };

export default async function AdminCollections() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('collections').select('id,name,meta,status,position').order('position');

  return (
    <main className="page"><div className="in">
      <p className="crumb"><Link href="/admin">Administration</Link> / Collections</p>
      <h1>Collections</h1>
      <p><Link className="btn main" href="/admin/collections/new">Nouvelle collection</Link></p>
      {!data?.length && <p>Aucune collection pour le moment.</p>}
      {data?.map((c) => (
        <div key={c.id} className="arow">
          <div>
            <Link href={`/admin/collections/${c.id}/pieces`}><b>{c.name}</b></Link> <span className="tag">{LABEL[c.status]}</span>
            <div className="mut">{c.meta}</div>
          </div>
          <div className="acts">
            <Link className="btn sm" href={`/admin/collections/${c.id}`}>Modifier</Link>
            <Link className="btn sm" href={`/admin/collections/${c.id}/pieces`}>Pièces</Link>
            <form action={setStatus}>
              <input type="hidden" name="id" value={c.id} />
              <input type="hidden" name="status" value={c.status === 'published' ? 'draft' : 'published'} />
              <button className="btn sm" type="submit">{c.status === 'published' ? 'Dépublier' : 'Publier'}</button>
            </form>
            {c.status !== 'archived' && (
              <form action={setStatus}>
                <input type="hidden" name="id" value={c.id} />
                <input type="hidden" name="status" value="archived" />
                <button className="btn sm" type="submit">Archiver</button>
              </form>
            )}
            <details>
              <summary className="btn sm">Supprimer</summary>
              <form action={deleteCollection}>
                <input type="hidden" name="id" value={c.id} />
                <button className="btn sm danger" type="submit">Confirmer la suppression</button>
              </form>
            </details>
          </div>
        </div>
      ))}
    </div></main>
  );
}