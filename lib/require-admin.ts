import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase-server';

export async function requireAdmin() {
  const supabase = await supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (!isAdmin) redirect('/admin/login?e=droits');
  return { supabase, user };
}