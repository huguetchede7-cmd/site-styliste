import Link from 'next/link';
import { savePiece } from '@/app/admin/pieces-actions';

type Props = {
  collectionId: string;
  p?: { id: string; name: string; description: string; materials: string[]; availability: string | null; status: string; position: number };
  error?: string;
};

export default function PieceForm({ collectionId, p, error }: Props) {
  return (
    <form action={savePiece}>
      <input type="hidden" name="collection_id" value={collectionId} />
      {p && <input type="hidden" name="id" value={p.id} />}
      <label>Nom de la pièce<input name="name" required minLength={2} defaultValue={p?.name} /></label>
      <label>Description<textarea name="description" defaultValue={p?.description} /></label>
      <label>Matières (séparées par des virgules)<input name="materials" defaultValue={p?.materials.join(', ')} /></label>
      <label>Disponibilité (ex. Sur commande)<input name="availability" defaultValue={p?.availability ?? ''} /></label>
      <label>Statut
        <select name="status" defaultValue={p?.status ?? 'draft'}>
          <option value="draft">Brouillon (invisible sur le site)</option>
          <option value="published">Publié (visible sur le site)</option>
          <option value="archived">Archivé (invisible)</option>
        </select>
      </label>
      <label>Ordre d’affichage<input name="position" type="number" min={0} max={999} defaultValue={p?.position ?? 0} /></label>
      {error && <p role="alert" className="errmsg">{error === '2' ? 'Enregistrement impossible.' : 'Vérifiez les champs du formulaire.'}</p>}
      <div className="btns" style={{ justifyContent: 'flex-start' }}>
        <button className="btn main" type="submit">Enregistrer</button>
        <Link className="btn" href={`/admin/collections/${collectionId}/pieces`}>Retour</Link>
      </div>
    </form>
  );
}