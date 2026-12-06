INSERT INTO public.products (id, slug, name, category, description, short_description, features, seller_id, price_robux, game_pass_id, file_path, active, featured)
SELECT 'f1793239-396e-4b7c-9c65-3a01e3d137d0', 'teste-flying-wood', 'Teste Flying Wood', 'Jogo',
  'Produto administrativo para validar a compra do Game Pass Flying Wood e a entrega protegida de um arquivo Roblox de teste.',
  'Teste administrativo de compra e entrega por Game Pass.',
  ARRAY['Exclusivo para o administrador', 'Confirmação dentro do Tree Incremental', 'Arquivo de teste protegido'],
  '19ee1d39-2a40-40c4-9e9f-042130eae2ff', 15, '1793239396',
  'admin/19ee1d39-2a40-40c4-9e9f-042130eae2ff/teste-flying-wood/flying-wood-test.rbxmx', false, false
ON CONFLICT (slug) DO NOTHING;

CREATE OR REPLACE FUNCTION public.create_robux_test_order()
RETURNS SETOF public.robux_sales
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  uid uuid := auth.uid();
  v_product public.products;
  v_profile public.profiles;
  v_existing public.robux_sales;
BEGIN
  IF uid IS NULL OR NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = uid AND role = 'admin') THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  SELECT * INTO v_product FROM public.products
    WHERE slug = 'teste-flying-wood' AND active = false AND seller_id = uid
      AND game_pass_id = '1793239396' AND price_robux = 15 AND file_path IS NOT NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Produto de teste indisponível.'; END IF;
  SELECT * INTO v_profile FROM public.profiles
    WHERE id = uid AND roblox_verified = true AND roblox_user_id IS NOT NULL;
  IF NOT FOUND OR NOT EXISTS (
    SELECT 1 FROM public.roblox_identities WHERE user_id = uid AND roblox_user_id = v_profile.roblox_user_id
  ) THEN
    RAISE EXCEPTION 'Vincule e verifique sua conta Roblox antes do teste.';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(uid::text || ':' || v_product.id::text, 1793239396));
  SELECT * INTO v_existing FROM public.robux_sales
    WHERE roblox_user_id = v_profile.roblox_user_id AND game_pass_id = v_product.game_pass_id;
  IF FOUND THEN
    IF v_existing.status = 'pending' AND v_existing.buyer_id = uid AND v_existing.product_id = v_product.id THEN
      RETURN QUERY SELECT * FROM public.robux_sales WHERE id = v_existing.id;
      RETURN;
    END IF;
    RAISE EXCEPTION 'Este Game Pass já foi usado em um pedido e não pode confirmar outra compra.';
  END IF;
  RETURN QUERY INSERT INTO public.robux_sales
    (buyer_id, seller_id, product_id, roblox_user_id, game_pass_id, price_robux)
    VALUES (uid, uid, v_product.id, v_profile.roblox_user_id, v_product.game_pass_id, v_product.price_robux)
    RETURNING *;
END;
$$;
REVOKE ALL ON FUNCTION public.create_robux_test_order() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_robux_test_order() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.check_robux_test_order(p_roblox_id text, p_game_pass_id text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.robux_sales s
    JOIN public.products p ON p.id = s.product_id
    JOIN public.profiles pr ON pr.id = s.buyer_id
    JOIN public.roblox_identities i ON i.user_id = s.buyer_id AND i.roblox_user_id = s.roblox_user_id
    WHERE s.roblox_user_id = p_roblox_id AND s.game_pass_id = p_game_pass_id AND s.status = 'pending'
      AND p.slug = 'teste-flying-wood' AND p.active = false AND p.game_pass_id = '1793239396'
      AND p.price_robux = 15 AND p.file_path IS NOT NULL AND s.price_robux = 15
      AND s.buyer_id = s.seller_id AND pr.roblox_verified = true AND pr.roblox_user_id = s.roblox_user_id
      AND EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = s.buyer_id AND ur.role = 'admin')
  );
$$;
REVOKE ALL ON FUNCTION public.check_robux_test_order(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_robux_test_order(text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.confirm_robux_test_purchase(p_roblox_id text, p_game_pass_id text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE v_sale public.robux_sales;
BEGIN
  SELECT s.* INTO v_sale FROM public.robux_sales s
    JOIN public.products p ON p.id = s.product_id
    JOIN public.profiles pr ON pr.id = s.buyer_id
    JOIN public.roblox_identities i ON i.user_id = s.buyer_id AND i.roblox_user_id = s.roblox_user_id
    WHERE s.roblox_user_id = p_roblox_id AND s.game_pass_id = p_game_pass_id
      AND p.slug = 'teste-flying-wood' AND p.active = false AND p.game_pass_id = '1793239396'
      AND p.price_robux = 15 AND p.file_path IS NOT NULL AND s.price_robux = 15
      AND s.buyer_id = s.seller_id AND pr.roblox_verified = true AND pr.roblox_user_id = s.roblox_user_id
      AND EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = s.buyer_id AND ur.role = 'admin')
    FOR UPDATE OF s;
  IF NOT FOUND THEN RETURN false; END IF;
  IF v_sale.status = 'paid' THEN RETURN true; END IF;
  IF v_sale.status <> 'pending' THEN RETURN false; END IF;
  UPDATE public.robux_sales SET status = 'paid', paid_at = now(), net_robux = NULL WHERE id = v_sale.id AND status = 'pending';
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.confirm_robux_test_purchase(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_robux_test_purchase(text, text) TO service_role;