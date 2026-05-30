
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.bump_conversation_ts() from public, anon, authenticated;
revoke execute on function public.is_conversation_member(uuid, uuid) from public, anon;
-- is_conversation_member must remain callable by RLS (security definer evaluates via the
-- function owner) but we keep authenticated EXECUTE so policy planner can resolve it.
