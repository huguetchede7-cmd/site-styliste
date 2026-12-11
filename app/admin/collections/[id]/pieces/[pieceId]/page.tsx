import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/require-admin';
import PieceForm from '@/components/admin/PieceForm';
import PieceImages from '@/components/admin/PieceImages';

type Props = { params: Promise<{ id: string; pieceId: string }>; searchParams: Promise<{ e?: string }> };

export default async function EditPiece({ params, searchParams }: Props) {
  const { supabase } = await requireAdmin();
  const { id, pieceId } = await params;
  const { e } = await searchParams;
  const { data: p } = await supabase
    .from('pieces').select('id,name,description,materials,availability,status,position,images')
    .eq('id', pieceId).eq('collection_id', id).maybeSingle();
  if (!p) notFound();

  return (
    <main className="page"><div className="in" style={{ maxWidth: 640 }}>
      <p className="crumb"><Link href={`/admin/collections/${id}/pieces`}>Pièces</Link> / {p.name}</p>
      <h1>Modifier la pièce</h1>
      <PieceForm collectionId={id} p={p} error={e} />
      <div style={{ marginTop: 48 }}><PieceImages pieceId={p.id} images={p.images} /></div>
    </div></main>
  );
}