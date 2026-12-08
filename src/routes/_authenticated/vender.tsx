import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Upload, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SellerTutorial } from "@/components/SellerTutorial";
import { CommissionLedger } from "@/components/CommissionLedger";
import { SellerStats } from "@/components/SellerStats";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES } from "@/lib/catalog";
import { formatRobux } from "@/lib/marketplace";
import { prepareSellerUpload, saveSellerListing, submitSellerListing } from "@/lib/marketplace.functions";

export const Route = createFileRoute("/_authenticated/vender")({
  head: () => ({ meta: [
    { title: "Meus produtos e vendas — NRG LOJA" },
    { name: "description", content: "Cadastre produtos Roblox e acompanhe suas vendas e repasses na NRG LOJA." },
    { property: "og:title", content: "Meus produtos e vendas — NRG LOJA" },
    { property: "og:description", content: "Área dos vendedores da NRG LOJA." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" },
  ] }), component: Seller,
});

const empty = { name: "", category: "Script", description: "", price: "", game_pass_id: "", cover_url: "" };
const status: Record<string, string> = { draft: "Rascunho", pending: "Em revisão", approved: "Publicado", rejected: "Recusado" };

function Seller() {
  const qc = useQueryClient();
  const save = useServerFn(saveSellerListing);
  const prepare = useServerFn(prepareSellerUpload);
  const submit = useServerFn(submitSellerListing);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const { data = [], error, isPending } = useQuery({ queryKey: ["my-listings"], queryFn: async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) throw new Error("Entre novamente.");
    const result = await supabase.from("seller_listings").select("*").eq("seller_id", auth.user.id).order("created_at", { ascending: false });
    if (result.error) throw result.error;
    return result.data;
  } });
  const refresh = () => qc.invalidateQueries({ queryKey: ["my-listings"] });
  const create = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      await save({ data: { name: form.name, category: form.category as typeof CATEGORIES[number], description: form.description, price_robux: Number(form.price), game_pass_id: form.game_pass_id, cover_url: form.cover_url } });
      setForm(empty); await refresh(); toast.success("Rascunho salvo. Envie o arquivo para revisão.");
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };
  const upload = async (id: string, file: File) => {
    if (file.size > 50 * 1024 * 1024) { toast.error("O arquivo deve ter até 50 MB."); return; }
    setBusy(true);
    try {
      const signed = await prepare({ data: { id, name: file.name, size: file.size } });
      const { error } = await supabase.storage.from("product-files").uploadToSignedUrl(signed.path, signed.token, file);
      if (error) throw new Error("Falha no envio. Tente novamente.");
      await refresh(); toast.success("Arquivo enviado com acesso privado.");
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };
  const send = async (id: string) => {
    setBusy(true);
    try { await submit({ data: { id } }); await refresh(); toast.success("Produto enviado para revisão."); }
    catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };
  return <div className="mx-auto max-w-6xl px-4 py-10">
    <h1 className="text-2xl font-black sm:text-3xl">Meus produtos e vendas</h1>
    <p className="mt-3 text-sm text-muted-foreground">Você recebe pelo seu Game Pass e repassa 10% do valor após as taxas do Roblox à loja.</p>
    <p role="status" className="mt-3 border-l-2 border-primary pl-3 text-sm text-primary">Vendas em Robux aguardam a conexão e validação com Roblox.</p>
    <SellerStats listings={data} />
    <SellerTutorial />
    <div className="mt-8 grid gap-10 lg:grid-cols-2">
      <form onSubmit={create} className="space-y-4">
        <h2 className="text-xl font-bold">Novo produto</h2>
        <label className="block text-sm">Nome<input className="field mt-1" required minLength={3} maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm">Categoria<select className="field mt-1" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="block text-sm">Preço em Robux<input className="field mt-1" type="number" min={1} max={100000000} step={1} required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
        </div>
        <label className="block text-sm">ID do seu Game Pass<input className="field mt-1" inputMode="numeric" pattern="[1-9][0-9]*" required value={form.game_pass_id} onChange={(e) => setForm({ ...form, game_pass_id: e.target.value })} /></label>
        <label className="block text-sm">Descrição<textarea className="field mt-1" rows={5} required minLength={10} maxLength={10000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <label className="block text-sm">Imagem de capa (opcional)<input className="field mt-1" type="url" pattern="https://.*" value={form.cover_url} onChange={(e) => setForm({ ...form, cover_url: e.target.value })} /></label>
        <Button className="btn-energy" type="submit" disabled={busy}>Salvar rascunho</Button>
      </form>
      <section>
        <h2 className="text-xl font-bold">Seus produtos</h2>
        {isPending && <p className="mt-5 text-muted-foreground">Carregando…</p>}
        {error && <p role="alert" className="mt-5 text-destructive">Não foi possível carregar seus produtos.</p>}
        {!isPending && !error && !data.length && <p className="mt-5 text-muted-foreground">Nenhum produto cadastrado.</p>}
        <div className="mt-5 space-y-4">{data.map((p) => <article key={p.id} className="rounded-lg border border-border p-4">
          <h3 className="break-words font-bold">{p.name}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{formatRobux(p.price_robux)} · {status[p.status]}</p>
          <p className="mt-2 text-xs text-muted-foreground">{p.file_path ? "Arquivo privado enviado" : "Sem arquivo para entrega"}</p>
          {p.status === "draft" && <div className="mt-4 space-y-3">
            <label className="block text-sm"><span className="inline-flex items-center gap-2"><Upload className="h-4 w-4" />Arquivo do produto</span><input type="file" aria-label={`Arquivo de ${p.name}`} className="mt-2 block w-full min-w-0 text-xs" disabled={busy} accept=".rbxl,.rbxm,.rbxmx,.zip" onChange={(e) => { const file = e.target.files?.[0]; if (file) upload(p.id, file); }} /></label>
            <Button variant="outline" disabled={busy || !p.file_path} onClick={() => send(p.id)}><Send />Enviar para revisão</Button>
          </div>}
        </article>)}</div>
      </section>
    </div>
    <CommissionLedger />
  </div>;
}