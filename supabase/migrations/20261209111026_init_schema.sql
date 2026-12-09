-- Types
create type public.publish_status as enum ('draft', 'published', 'archived');
create type public.request_status as enum ('new', 'in_progress', 'done');

-- Administrateurs (liste des comptes autorisés)
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- Collections
create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  meta text not null default '',
  intro text not null default '',
  cover_url text,
  status public.publish_status not null default 'draft',
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Pièces (fiches de création)
create table public.pieces (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.collections (id) on delete cascade,
  slug text not null,
  name text not null,
  description text not null default '',
  materials text[] not null default '{}',
  images text[] not null default '{}',
  availability text,
  status public.publish_status not null default 'draft',
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (collection_id, slug)
);

-- Demandes reçues par le formulaire
create table public.requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  type text not null,
  message text not null,
  consent boolean not null default false,
  status public.request_status not null default 'new',
  created_at timestamptz not null default now()
);

create trigger collections_updated before update on public.collections
  for each row execute function public.set_updated_at();
create trigger pieces_updated before update on public.pieces
  for each row execute function public.set_updated_at();

-- Sécurité (RLS) : tout est fermé par défaut, on ouvre ce qui est nécessaire
alter table public.admins enable row level security;
alter table public.collections enable row level security;
alter table public.pieces enable row level security;
alter table public.requests enable row level security;

create policy "collections: lecture publique des publiées" on public.collections
  for select using (status = 'published' or public.is_admin());
create policy "collections: gestion admin" on public.collections
  for all using (public.is_admin()) with check (public.is_admin());

create policy "pieces: lecture publique des publiées" on public.pieces
  for select using (
    public.is_admin() or (
      status = 'published' and exists (
        select 1 from public.collections c
        where c.id = collection_id and c.status = 'published')));
create policy "pieces: gestion admin" on public.pieces
  for all using (public.is_admin()) with check (public.is_admin());

-- Les demandes : lecture et suivi réservés aux admins.
-- L'ajout se fait uniquement côté serveur (clé service_role), jamais depuis le navigateur.
create policy "requests: lecture admin" on public.requests
  for select using (public.is_admin());
create policy "requests: suivi admin" on public.requests
  for update using (public.is_admin()) with check (public.is_admin());
create policy "requests: suppression admin" on public.requests
  for delete using (public.is_admin());

-- Stockage des photos (lecture publique, écriture admin)
insert into storage.buckets (id, name, public) values ('images', 'images', true)
  on conflict (id) do nothing;

create policy "images: ajout admin" on storage.objects
  for insert with check (bucket_id = 'images' and public.is_admin());
create policy "images: modification admin" on storage.objects
  for update using (bucket_id = 'images' and public.is_admin());
create policy "images: suppression admin" on storage.objects
  for delete using (bucket_id = 'images' and public.is_admin());