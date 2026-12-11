'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireAdmin } from '@/lib/require-admin';

const slugify = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const schema = z.object({
  collection_id: z.string().uuid(),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(3000),
  materials: z.string().trim().max(300),
  availability: z.string().trim().max(80),
  status: z.enum(['draft', 'published', 'archived']),
  position: z.coerce.number().int().min(0).max(999),
});

const refresh = () => revalidatePath('/', 'layout');
const PREFIX = () => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/images/`;

export async function savePiece(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get('id') ?? '');
  const cid = String(formData.get('collection_id') ?? '');
  const back = `/admin/collections/${cid}/pieces`;
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`${back}/${id || 'new'}?e=1`);

  const { materials, availability, ...rest } = parsed.data;
  const row = {
    ...rest,
    materials: materials.split(',').map((s) => s.trim()).filter(Boolean),
    availability: availability || null,
  };

  if (id) {
    const { error } = await supabase.from('pieces').update(row).eq('id', id);
    if (error) redirect(`${back}/${id}?e=2`);
    refresh();
    redirect(back);
  }

  const base = slugify(row.name) || 'piece';
  for (const slug of [base, `${base}-${Math.random().toString(36).slice(2, 6)}`]) {
    const { data, error } = await supabase.from('pieces').insert({ ...row, slug, images: [] }).select('id').single();
    if (!error && data) { refresh(); redirect(`${back}/${data.id}`); }
    if (error && error.code !== '23505') break;
  }
  redirect(`${back}/new?e=2`);
}

export async function setPieceStatus(formData: FormData) {
  const { supabase } = await requireAdmin();
  const status = String(formData.get('status'));
  if (!['draft', 'published', 'archived'].includes(status)) return;
  await supabase.from('pieces').update({ status }).eq('id', String(formData.get('id')));
  refresh();
}

export async function deletePiece(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from('pieces').delete().eq('id', String(formData.get('id')));
  refresh();
}

export async function addImages(pieceId: string, urls: string[]) {
  const { supabase } = await requireAdmin();
  const ok = urls.filter((u) => typeof u === 'string' && u.startsWith(PREFIX() + 'pieces/'));
  if (!ok.length) return { ok: false };
  const { data } = await supabase.from('pieces').select('images').eq('id', pieceId).single();
  if (!data) return { ok: false };
  const { error } = await supabase.from('pieces').update({ images: [...data.images, ...ok] }).eq('id', pieceId);
  refresh();
  return { ok: !error };
}

export async function removeImage(pieceId: string, url: string) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('pieces').select('images').eq('id', pieceId).single();
  if (!data) return;
  await supabase.from('pieces').update({ images: data.images.filter((u: string) => u !== url) }).eq('id', pieceId);
  if (url.startsWith(PREFIX())) await supabase.storage.from('images').remove([url.slice(PREFIX().length)]);
  refresh();
}