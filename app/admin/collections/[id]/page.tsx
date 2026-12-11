import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/require-admin';
import CollectionForm from '@/components/admin/CollectionForm';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ e?: string }> };

export default async function EditCollection({ params, searchParams }: Props) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const { e } = await searchParams;
  const { data: c } = await supabase.from('collections').select('id,name,meta,intro,status,position').eq('id', id).maybeSingle();
  if (!c) notFound();
  return (
    <main className="page"><div className="in" style={{ maxWidth: 640 }}>
      <p className="crumb"><Link href="/admin/collections">Collections</Link> / {c.name}</p>
      <h1>Modifier la collection</h1>
      <CollectionForm c={c} error={e} />
    </div></main>
  );
}