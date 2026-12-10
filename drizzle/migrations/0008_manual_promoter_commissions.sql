ALTER TABLE public.robux_sales
 ADD COLUMN promoter_group_id text CHECK (promoter_group_id IS NULL OR promoter_group_id = '32646818'),
 ADD COLUMN promoter_commission_robux numeric GENERATED ALWAYS AS (CASE WHEN promoter_group_id IS NOT NULL THEN net_robux::numeric / 10 ELSE NULL END) STORED,
 ADD COLUMN promoter_settlement_reference text,
 ADD COLUMN promoter_settled_at timestamptz,
 ADD CONSTRAINT promoter_settlement_pair CHECK ((promoter_settled_at IS NULL AND promoter_settlement_reference IS NULL) OR (promoter_settled_at IS NOT NULL AND promoter_settlement_reference IS NOT NULL AND promoter_group_id IS NOT NULL));
CREATE FUNCTION public.manage_promoter_sale(_sale_id uuid, _action text, _reference text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE sale public.robux_sales%ROWTYPE;
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Acesso negado'; END IF;
 SELECT * INTO sale FROM public.robux_sales WHERE id = _sale_id FOR UPDATE;
 IF NOT FOUND OR sale.status <> 'paid' OR sale.paid_at IS NULL OR sale.net_robux IS NULL OR sale.net_robux < 0 THEN RAISE EXCEPTION 'Venda confirmada indisponível'; END IF;
 IF sale.promoter_settled_at IS NOT NULL THEN RAISE EXCEPTION 'Repasse já registrado'; END IF;
 IF _action = 'assign' THEN
  UPDATE public.robux_sales SET promoter_group_id = '32646818' WHERE id = _sale_id;
 ELSIF _action = 'remove' THEN
  UPDATE public.robux_sales SET promoter_group_id = NULL WHERE id = _sale_id;
 ELSIF _action = 'settle' THEN
  IF sale.promoter_group_id IS NULL OR _reference IS NULL OR length(trim(_reference)) < 3 OR length(trim(_reference)) > 500 THEN RAISE EXCEPTION 'Informe a referência do repasse'; END IF;
  UPDATE public.robux_sales SET promoter_settlement_reference = trim(_reference), promoter_settled_at = now() WHERE id = _sale_id;
 ELSE RAISE EXCEPTION 'Ação inválida'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.manage_promoter_sale(uuid,text,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.manage_promoter_sale(uuid,text,text) TO authenticated;
COMMENT ON COLUMN public.robux_sales.promoter_commission_robux IS 'Manual promotion attribution: 10% of net Roblox proceeds, separate from NRG commission. No automatic Robux transfer.';