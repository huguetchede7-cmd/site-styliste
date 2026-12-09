import { createClient } from '@supabase/supabase-js';
import type { Collection } from '@/lib/content';

const db = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
  });

type Row = {
  slug: string; name: string; meta: string; intro: string;
  pieces: { slug: string; name: string; description: string; materials: string[]; images: string[]; availability: string | null; position: number }[];
};

const COLS = 'slug,name,meta,intro,pieces(slug,name,description,materials,images,availability,position)';

function map(r: Row): Collection {
  return {
    slug: r.slug, nom: r.name, meta: r.meta, intro: r.intro,
    pieces: [...r.pieces].sort((a, b) => a.position - b.position).map((p) => ({
      slug: p.slug, nom: p.name, description: p.description,
      matieres: p.materials, images: p.images, disponibilite: p.availability ?? undefined,
    })),
  };
}

export async function getCollections(): Promise<Collection[]> {
  const { data, error } = await db().from('collections').select(COLS).order('position');
  if (error) { console.error('Supabase :', error.message); return []; }
  return (data as unknown as Row[]).map(map);
}

export async function getCollection(slug: string): Promise<Collection | null> {
  const { data, error } = await db().from('collections').select(COLS).eq('slug', slug).maybeSingle();
  if (error) { console.error('Supabase :', error.message); return null; }
  return data ? map(data as unknown as Row) : null;
}