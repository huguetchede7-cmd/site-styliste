import Link from 'next/link';
import { saveCollection } from '@/app/admin/actions';

type Props = {
  c?: { id: string; name: string; meta: string; intro: string; status: string; position: number };
  error?: string;
};

export default function CollectionForm({ c, error }: Props) {
  return (
    <form action={saveCollection}>
      {c && <input type="hidden" name="id" value={c.id} />}
      <label>Nom<input name="name" required minLength={2} defaultValue={c?.name} /></label>
      <label>Saison ou thème<input name="meta" defaultValue={c?.meta} /></label>
      <label>Présentation<textarea name="intro" defaultValue={c?.intro} /></label>
      <label>Statut
        <select name="status" defaultValue={c?.status ?? 'draft'}>
          <option value="draft">Brouillon (invisible sur le site)</option>
          <option value="published">Publié (visible sur le site)</option>
          <option value="archived">Archivé (invisible)</option>
        </select>
      </label>
      <label>Ordre d’affichage<input name="position" type="number" min={0} max={999} defaultValue={c?.position ?? 0} /></label>
      {error && <p role="alert" className="errmsg">{error === '2' ? 'Enregistrement impossible (ce nom existe peut-être déjà).' : 'Vérifiez les champs du formulaire.'}</p>}
      <div className="btns" style={{ justifyContent: 'flex-start' }}>
        <button className="btn main" type="submit">Enregistrer</button>
        <Link className="btn" href="/admin/collections">Annuler</Link>
      </div>
    </form>
  );
}