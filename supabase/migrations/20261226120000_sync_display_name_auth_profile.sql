begin;

create or replace function public.update_my_display_name(
    p_display_name text
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
    v_user_id uuid;
    v_display_name text;
begin
    v_user_id := auth.uid();

    if v_user_id is null then
        raise exception 'Utente non autenticato.';
    end if;

    v_display_name := nullif(btrim(p_display_name), '');

    if v_display_name is null then
        raise exception 'Il nome visualizzato non può essere vuoto.';
    end if;

    update public.profiles
    set display_name = v_display_name
    where user_id = v_user_id;

    if not found then
        raise exception 'Profilo utente non trovato.';
    end if;

    update auth.users
    set raw_user_meta_data =
        coalesce(raw_user_meta_data, '{}'::jsonb)
        || jsonb_build_object('display_name', v_display_name)
    where id = v_user_id;

    if not found then
        raise exception 'Utente Auth non trovato.';
    end if;
end;
$function$;

revoke all on function public.update_my_display_name(text)
    from public;

revoke all on function public.update_my_display_name(text)
    from anon;

revoke all on function public.update_my_display_name(text)
    from authenticated;

grant execute on function public.update_my_display_name(text)
    to authenticated;

commit;