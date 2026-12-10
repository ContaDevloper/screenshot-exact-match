import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const sellerSalesQuery = queryOptions({
  queryKey: ["seller-sales"],
  queryFn: async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return [];
    const result = await supabase
      .from("robux_sales")
      .select(
        "id,product_id,price_robux,net_robux,settlement_status,settlement_reference,promoter_group_id,created_at,products(name)",
      )
      .eq("seller_id", auth.user.id)
      .eq("status", "paid")
      .order("created_at", { ascending: false });
    if (result.error) throw result.error;
    return result.data;
  },
});
