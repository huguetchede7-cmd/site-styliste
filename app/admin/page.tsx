import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/require-admin';
import { supabaseServer } from '@/lib/supabase-server';
import Link from 'next/link';

async function logout() {
  'use server';
  const supabase = await supabaseServer();
  await supabase.auth.signOut();
  redirect('/admin/login');
}

export default async function AdminHome() {
  const { supabase, user } = await requireAdmin();
  const col = await supabase.from('collections').select('*', { count: 'exact', head: true });
  const news = await supabase.from('requests').select('*', { count: 'exact', head: true }).eq('status', 'new');

  return (
    <main className="page"><div className="in">
      <h1>Administration</h1>
      <p>Connecté en tant que {user.email}.</p>
      <ul className="svc">
        <li><b>{col.count ?? 0} collection(s)</b><span><Link href="/admin/collections">Gérer les collections</Link></span></li>
        <li><b>{news.count ?? 0} nouvelle(s) demande(s)</b><span>Bientôt : lire et suivre</span></li>
      </ul>
      <form action={logout} style={{ marginTop: 24 }}>
        <button className="btn" type="submit">Se déconnecter</button>
      </form>
    </div></main>
  );
}