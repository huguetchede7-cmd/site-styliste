'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireAdmin } from '@/lib/require-admin';

const slugify = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  meta: z.string().trim().max(160),
  intro: z.string().trim().max(2000),
  status: z.enum(['draft', 'published', 'archived']),
  position: z.coerce.number().int().min(0).max(999),
});

function refresh() {
  revalidatePath('/');
  revalidatePath('/collections', 'layout');
  revalidatePath('/admin/collections');
}

export async function saveCollection(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get('id') ?? '');
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`/admin/collections/${id || 'new'}?e=1`);
  const d = parsed.data;

  if (id) {
    const { error } = await supabase.from('collections').update(d).eq('id', id);
    if (error) redirect(`/admin/collections/${id}?e=2`);
  } else {
    const slug = slugify(d.name) || 'collection';
    const { error } = await supabase.from('collections').insert({ ...d, slug });
    if (error) redirect('/admin/collections/new?e=2');
  }
  refresh();
  redirect('/admin/collections');
}

export async function setStatus(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get('id'));
  const status = String(formData.get('status'));
  if (!['draft', 'published', 'archived'].includes(status)) return;
  await supabase.from('collections').update({ status }).eq('id', id);
  refresh();
}

export async function deleteCollection(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from('collections').delete().eq('id', String(formData.get('id')));
  refresh();
}