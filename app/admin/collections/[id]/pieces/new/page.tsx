import Link from 'next/link';
import { requireAdmin } from '@/lib/require-admin';
import PieceForm from '@/components/admin/PieceForm';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ e?: string }> };

export default async function NewPiece({ params, searchParams }: Props) {
  await requireAdmin();
  const { id } = await params;
  const { e } = await searchParams;
  return (
    <main className="page"><div className="in" style={{ maxWidth: 640 }}>
      <p className="crumb"><Link href={`/admin/collections/${id}/pieces`}>Pièces</Link> / Nouvelle</p>
      <h1>Nouvelle pièce</h1>
      <p>Vous pourrez ajouter les photos juste après l’enregistrement.</p>
      <PieceForm collectionId={id} error={e} />
    </div></main>
  );
}