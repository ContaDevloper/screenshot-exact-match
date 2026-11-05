import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const productsQuery = (featuredOnly = false) =>
  queryOptions({
    queryKey: ["products", featuredOnly],
    queryFn: async () => {
      let q = supabase.from("products").select("*").eq("active", true).order("created_at");
      if (featuredOnly) q = q.eq("featured", true);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });

export const productQuery = (slug: string) =>
  queryOptions({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
