ALTER TABLE public.products ADD COLUMN seller_id uuid, ADD COLUMN price_robux integer CHECK (price_robux > 0), ADD COLUMN game_pass_id text;
CREATE TABLE public.seller_listings (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), seller_id uuid NOT NULL DEFAULT auth.uid(), name text NOT NULL, category text NOT NULL DEFAULT 'Script', description text NOT NULL DEFAULT '', price_robux integer NOT NULL CHECK (price_robux > 0), game_pass_id text NOT NULL CHECK (game_pass_id ~ '^[1-9][0-9]*$'), cover_url text, file_path text, status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending','approved','rejected')), product_id uuid REFERENCES public.products(id), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.seller_listings TO authenticated;
GRANT ALL ON public.seller_listings TO service_role;
ALTER TABLE public.seller_listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY seller_listing_read ON public.seller_listings FOR SELECT TO authenticated USING (seller_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE TABLE public.robux_sales (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), buyer_id uuid NOT NULL, seller_id uuid NOT NULL, product_id uuid NOT NULL REFERENCES public.products(id), roblox_user_id text NOT NULL, game_pass_id text NOT NULL, status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','failed')), price_robux integer NOT NULL CHECK (price_robux > 0), net_robux integer CHECK (net_robux >= 0), commission_robux numeric GENERATED ALWAYS AS (net_robux::numeric / 10) STORED, settlement_status text NOT NULL DEFAULT 'pending' CHECK (settlement_status IN ('pending','submitted','confirmed')), settlement_reference text, created_at timestamptz NOT NULL DEFAULT now(), paid_at timestamptz, UNIQUE (roblox_user_id, game_pass_id), CHECK (status <> 'paid' OR paid_at IS NOT NULL)
);
GRANT SELECT ON public.robux_sales TO authenticated;
GRANT ALL ON public.robux_sales TO service_role;
ALTER TABLE public.robux_sales ENABLE ROW LEVEL SECURITY;
CREATE POLICY robux_sale_read ON public.robux_sales FOR SELECT TO authenticated USING (buyer_id = auth.uid() OR seller_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE TABLE public.roblox_identities (
 user_id uuid PRIMARY KEY, roblox_user_id text UNIQUE NOT NULL, verified_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.roblox_identities TO authenticated;
GRANT ALL ON public.roblox_identities TO service_role;
ALTER TABLE public.roblox_identities ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_roblox_identity ON public.roblox_identities FOR SELECT TO authenticated USING (user_id = auth.uid());