-- Accès au schéma
grant usage on schema public to anon, authenticated, service_role;

-- Visiteurs : lecture des collections et des pièces (la RLS ne montre que les publiées)
grant select on public.collections, public.pieces to anon, authenticated;

-- Administrateur connecté : gestion complète du contenu (la RLS vérifie is_admin)
grant insert, update, delete on public.collections, public.pieces to authenticated;
grant select, update, delete on public.requests to authenticated;

-- Le serveur du site (clé service_role) : tous les droits
grant all on all tables in schema public to service_role;

grant execute on function public.is_admin() to anon, authenticated, service_role;