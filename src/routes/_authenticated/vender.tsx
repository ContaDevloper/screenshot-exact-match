import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { LayoutDashboard, Package, Plus, ReceiptText, Wallet } from "lucide-react";
import { toast } from "sonner";
import { SellerTutorial } from "@/components/SellerTutorial";
import { CommissionLedger } from "@/components/CommissionLedger";
import { SellerStats } from "@/components/SellerStats";
import {
  SellerProductForm,
  EMPTY_DRAFT,
  type SellerDraft,
} from "@/components/seller/SellerProductForm";
import { SellerProductList, type SellerListing } from "@/components/seller/SellerProductList";
import { SellerRecentSales } from "@/components/seller/SellerRecentSales";
import { SellerWithdrawals } from "@/components/seller/SellerWithdrawals";
import { SellerChristmasCoupon } from "@/components/seller/SellerChristmasCoupon";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES } from "@/lib/catalog";
import {
  prepareSellerUpload,
  saveSellerListing,
  submitSellerListing,
} from "@/lib/marketplace.functions";

export const Route = createFileRoute("/_authenticated/vender")({
  head: () => ({
    meta: [
      { title: "Painel do vendedor — NRG LOJA" },
      {
        name: "description",
        content:
          "Acompanhe vendas, histórico, ganhos, produtos e repasses no painel do vendedor da NRG LOJA.",
      },
      { property: "og:title", content: "Painel do vendedor — NRG LOJA" },
      { property: "og:description", content: "Área dos vendedores da NRG LOJA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Seller,
});

const tabs = [
  { id: "overview", label: "Visão geral", icon: LayoutDashboard },
  { id: "products", label: "Produtos", icon: Package },
  { id: "sales", label: "Vendas", icon: ReceiptText },
  { id: "withdrawals", label: "Saques", icon: Wallet },
] as const;

type TabId = (typeof tabs)[number]["id"];

function Seller() {
  const qc = useQueryClient();
  const save = useServerFn(saveSellerListing);
  const prepare = useServerFn(prepareSellerUpload);
  const submit = useServerFn(submitSellerListing);
  const [tab, setTab] = useState<TabId>("overview");
  const [form, setForm] = useState<SellerDraft>(EMPTY_DRAFT);
  const [busy, setBusy] = useState(false);
  const {
    data = [],
    error,
    isPending,
  } = useQuery({
    queryKey: ["my-listings"],
    queryFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Entre novamente.");
      const result = await supabase
        .from("seller_listings")
        .select("*")
        .eq("seller_id", auth.user.id)
        .order("created_at", { ascending: false });
      if (result.error) throw result.error;
      return result.data;
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["my-listings"] });

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await save({
        data: {
          name: form.name,
          category: form.category as (typeof CATEGORIES)[number],
          description: form.description,
          price_robux: Number(form.price),
          game_pass_id: form.game_pass_id,
          cover_url: form.cover_url,
        },
      });
      setForm(EMPTY_DRAFT);
      await refresh();
      toast.success("Rascunho salvo. Envie o arquivo para revisão.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const upload = async (id: string, file: File) => {
    if (file.size > 50 * 1024 * 1024) {
      toast.error("O arquivo deve ter até 50 MB.");
      return;
    }
    setBusy(true);
    try {
      const signed = await prepare({ data: { id, name: file.name, size: file.size } });
      const { error } = await supabase.storage
        .from("product-files")
        .uploadToSignedUrl(signed.path, signed.token, file);
      if (error) throw new Error("Falha no envio. Tente novamente.");
      await refresh();
      toast.success("Arquivo enviado com acesso privado.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const send = async (id: string) => {
    setBusy(true);
    try {
      await submit({ data: { id } });
      await refresh();
      toast.success("Produto enviado para revisão.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Painel do vendedor</p>
          <h1 className="mt-2 text-3xl font-extrabold">Vender na NRG</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Acompanhe vendas, histórico, ganhos, produtos e repasses. Você recebe pelo seu Game Pass
            e repassa 10% do valor após as taxas do Roblox.
          </p>
        </div>
        <button onClick={() => setTab("products")} className="btn-energy px-5 py-2.5 text-sm">
          <Plus className="h-4 w-4" /> Novo produto
        </button>
      </div>

      <p
        role="status"
        className="mt-4 flex items-start gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm text-muted-foreground"
      >
        <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        Vendas em Robux aguardam a conexão e validação com Roblox.
      </p>

      <div
        role="tablist"
        aria-label="Seções do painel"
        className="mt-6 flex gap-1 overflow-x-auto border-b border-border pb-px"
      >
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === id
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === "overview" && (
          <div className="space-y-6">
            <SellerStats listings={data} />
            <SellerChristmasCoupon />
            <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
              <SellerRecentSales />
              <SellerTutorial />
            </div>
          </div>
        )}

        {tab === "products" && (
          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
            <SellerProductForm form={form} setForm={setForm} busy={busy} onSubmit={create} />
            <section>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Seus produtos</h2>
                <span className="text-xs text-muted-foreground">{data.length} cadastrados</span>
              </div>
              {isPending && <p className="mt-5 text-muted-foreground">Carregando…</p>}
              {error && (
                <p role="alert" className="mt-5 text-destructive">
                  Não foi possível carregar seus produtos.
                </p>
              )}
              {!isPending && !error && (
                <div className="mt-4">
                  <SellerProductList
                    listings={data as SellerListing[]}
                    busy={busy}
                    onUpload={upload}
                    onSubmitReview={send}
                  />
                </div>
              )}
            </section>
          </div>
        )}

        {tab === "sales" && <CommissionLedger />}

        {tab === "withdrawals" && <SellerWithdrawals />}
      </div>
    </div>
  );
}
