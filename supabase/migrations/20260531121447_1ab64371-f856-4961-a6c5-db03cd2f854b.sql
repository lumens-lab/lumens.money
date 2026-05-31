
-- Recreate wallet_balances without SECURITY DEFINER (Postgres 15+ supports security_invoker)
DROP VIEW IF EXISTS public.wallet_balances;
CREATE VIEW public.wallet_balances WITH (security_invoker = true) AS
SELECT wallet_id,
  COALESCE(SUM(CASE direction WHEN 'credit' THEN amount_cents ELSE -amount_cents END), 0) AS balance_cents
FROM public.ledger_entries GROUP BY wallet_id;
GRANT SELECT ON public.wallet_balances TO authenticated, service_role;

-- Lock down SECURITY DEFINER functions: revoke public/anon/auth EXECUTE
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.bump_conversation_ts() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.prevent_ledger_mutation() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_profile_timestamp() FROM PUBLIC, anon, authenticated;
