import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/require-admin';
import { setPieceStatus, deletePiece } from '@/app/admin/pieces-actions';

const LABEL: Record<string, string> = { draft: 'Brouillon', published: 'Publié', archived: 'Archivé' };

export default async function AdminPieces({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const { data: c } = await supabase.from('collections').select('id,name').eq('id', id).maybeSingle();
  if (!c) notFound();
  const { data: pieces } = await supabase.from('pieces').select('id,name,status,images').eq('collection_id', id).order('position');

  return (
    <main className="page"><div className="in">
      <p className="crumb"><Link href="/admin/collections">Collections</Link> / {c.name} / Pièces</p>
      <h1>Pièces : {c.name}</h1>
      <p><Link className="btn main" href={`/admin/collections/${id}/pieces/new`}>Nouvelle pièce</Link></p>
      {!pieces?.length && <p>Aucune pièce dans cette collection.</p>}
      {pieces?.map((p) => (
        <div key={p.id} className="arow">
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            {p.images[0] ? <img className="ath" src={p.images[0]} alt="" /> : <div className="ath" />}
            <div><b>{p.name}</b> <span className="tag">{LABEL[p.status]}</span>
              <div className="mut">{p.images.length} photo(s)</div></div>
          </div>
          <div className="acts">
            <Link className="btn sm" href={`/admin/collections/${id}/pieces/${p.id}`}>Modifier</Link>
            <form action={setPieceStatus}>
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="status" value={p.status === 'published' ? 'draft' : 'published'} />
              <button className="btn sm" type="submit">{p.status === 'published' ? 'Dépublier' : 'Publier'}</button>
            </form>
            <details>
              <summary className="btn sm">Supprimer</summary>
              <form action={deletePiece}>
                <input type="hidden" name="id" value={p.id} />
                <button className="btn sm danger" type="submit">Confirmer la suppression</button>
              </form>
            </details>
          </div>
        </div>
      ))}
    </div></main>
  );
}