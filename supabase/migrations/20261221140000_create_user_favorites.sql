-- ==================================================================
--   1. TABLLA user_favorites
-- ==================================================================

create table public.user_favorites (
    user_id uuid not null references auth.users(id) on delete cascade,
    content_id text not null,
    created_at timestamptz not null default now(),
    primary key (user_id, content_id)
);

-- ==================================================================
--   2. GRANT PRIVILEGI ROLLO (convenzione progetto)
-- ==================================================================

grant select, insert, delete on public.user_favorites to authenticated;

-- ==================================================================
--   3. ROW LEVEL SECURITY
-- ==================================================================

alter table public.user_favorites enable row level security;

-- ==================================================================
--   4. POLICY DI ACCESSO (filtro row-level)
-- ==================================================================

-- Policy SELECT: lettura soli propri preferiti
create policy "Users can view their own favorites"
    on public.user_favorites
    for select
    to authenticated
    using ((select auth.uid()) = user_id);

-- Policy INSERT: inserimento soli propri preferiti
create policy "Users can add their own favorites"
    on public.user_favorites
    for insert
    to authenticated
    with check ((select auth.uid()) = user_id);

-- Policy DELETE: eliminazione soli propri preferiti
create policy "Users can delete their own favorites"
    on public.user_favorites
    for delete
    to authenticated
    using ((select auth.uid()) = user_id);