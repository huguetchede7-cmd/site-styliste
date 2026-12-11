import Link from 'next/link';
import { requireAdmin } from '@/lib/require-admin';
import CollectionForm from '@/components/admin/CollectionForm';

export default async function NewCollection({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  await requireAdmin();
  const { e } = await searchParams;
  return (
    <main className="page"><div className="in" style={{ maxWidth: 640 }}>
      <p className="crumb"><Link href="/admin/collections">Collections</Link> / Nouvelle</p>
      <h1>Nouvelle collection</h1>
      <CollectionForm error={e} />
    </div></main>
  );
}