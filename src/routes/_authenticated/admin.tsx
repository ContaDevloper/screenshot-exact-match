import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { CATEGORIES, productPrice, type Product } from "@/lib/catalog";
import { SellerReview } from "@/components/SellerReview";
import { PromoterLedger } from "@/components/PromoterLedger";
import { privatePageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => privatePageHead("Admin — NRG LOJA", "Revise produtos e acompanhe comissões de vendedores e repasses de divulgação na NRG LOJA."),
  component: Admin,
});

const empty = { name: "", slug: "", category: "Script", short_description: "", description: "", features: "", price: "", game_pass_id: "", youtube_id: "", cover_url: "", gallery: "", featured: false };

function Admin() {
  const { isAdmin, loading } = useAuth();
  const qc = useQueryClient();
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const { data = [] } = useQuery({
    queryKey: ["admin-products"], enabled: isAdmin,
    queryFn: async () => (await supabase.from("products").select("*").order("created_at")).data ?? [],
  });

  if (loading) return null;
  if (!isAdmin) return <p className="p-12 text-center text-muted-foreground">Acesso restrito ao administrador.</p>;

  const set = (k: keyof typeof empty, v: string | boolean) => setForm({ ...form, [k]: v });
  const refresh = () => { qc.invalidateQueries(); };

  const edit = (p: Product) => {
    setEditId(p.id);
    setForm({ name: p.name, slug: p.slug, category: p.category, short_description: p.short_description, description: p.description,
      features: p.features.join("\n"), price: p.price_robux === null ? "" : String(p.price_robux), game_pass_id: p.game_pass_id ?? "", youtube_id: p.youtube_id ?? "", cover_url: p.cover_url ?? "",
      gallery: p.gallery.join("\n"), featured: p.featured });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const row = {
      name: form.name, slug: form.slug || form.name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      category: form.category, short_description: form.short_description, description: form.description,
      features: form.features.split("\n").map((s) => s.trim()).filter(Boolean),
      gallery: form.gallery.split("\n").map((s) => s.trim()).filter(Boolean),
      price_robux: Number(form.price), game_pass_id: form.game_pass_id || null,
      youtube_id: form.youtube_id || null, cover_url: form.cover_url || null, featured: form.featured,
    };
    const { error } = editId ? await supabase.from("products").update(row).eq("id", editId) : await supabase.from("products").insert(row);
    if (error) { toast.error(error.message); return; }
    toast.success("Produto salvo"); setForm(empty); setEditId(null); refresh();
  };

  const upload = async (p: Product, file: File) => {
    const path = `${p.id}/${file.name}`;
    const { error } = await supabase.storage.from("product-files").upload(path, file, { upsert: true });
    if (error) { toast.error(error.message); return; }
    await supabase.from("products").update({ file_path: path }).eq("id", p.id);
    toast.success("Arquivo enviado"); refresh();
  };

  return (
    <>
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <Link to="/produto/$slug" params={{ slug: "teste-flying-wood" }} className="card-neon flex flex-wrap items-center justify-between gap-3 p-5">
        <div><h2 className="font-black">Teste Flying Wood</h2><p className="mt-1 text-sm text-muted-foreground">Pedido privado de 15 Robux no Tree Incremental. Pode gastar Robux de verdade.</p></div>
        <span className="text-sm font-semibold text-primary">Abrir teste →</span>
      </Link>
    </div>
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-2">
      <form onSubmit={save} className="card-neon space-y-3 p-6">
        <h1 className="text-xl font-black">{editId ? "Editar produto" : "Novo produto"}</h1>
        <input className="field" required placeholder="Nome" value={form.name} onChange={(e) => set("name", e.target.value)} />
        <input className="field" placeholder="Endereço (ex: meu-script) — opcional" value={form.slug} onChange={(e) => set("slug", e.target.value)} />
        <div className="flex gap-3">
          <select className="field" value={form.category} onChange={(e) => set("category", e.target.value)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input className="field" type="number" min={1} step={1} required placeholder="Preço em Robux" value={form.price} onChange={(e) => set("price", e.target.value)} />
        </div>
        <input className="field" inputMode="numeric" pattern="[1-9][0-9]*" placeholder="ID do Game Pass" value={form.game_pass_id} onChange={(e) => set("game_pass_id", e.target.value)} />
        <input className="field" placeholder="Resumo curto" value={form.short_description} onChange={(e) => set("short_description", e.target.value)} />
        <textarea className="field" rows={4} placeholder="Descrição completa" value={form.description} onChange={(e) => set("description", e.target.value)} />
        <textarea className="field" rows={3} placeholder="Funções (uma por linha)" value={form.features} onChange={(e) => set("features", e.target.value)} />
        <input className="field" placeholder="Link da imagem de capa" value={form.cover_url} onChange={(e) => set("cover_url", e.target.value)} />
        <textarea className="field" rows={2} placeholder="Links de fotos da galeria (um por linha)" value={form.gallery} onChange={(e) => set("gallery", e.target.value)} />
        <input className="field" placeholder="ID do vídeo do YouTube (ex: dQw4w9WgXcQ)" value={form.youtube_id} onChange={(e) => set("youtube_id", e.target.value)} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} /> Destaque na página inicial</label>
        <div className="flex gap-2">
          <button className="btn-energy flex-1 py-3">SALVAR</button>
          {editId && <button type="button" onClick={() => { setEditId(null); setForm(empty); }} className="rounded-lg border px-4">Cancelar</button>}
        </div>
      </form>

      <div className="space-y-3">
        <h2 className="text-xl font-black">Produtos</h2>
        {data.map((p) => (
          <div key={p.id} className="card-neon p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.category} · {productPrice(p)}</p>
              </div>
              <button onClick={() => edit(p)} className="text-sm text-primary">Editar</button>
            </div>
            <div className="mt-3 text-xs">
              <p className={p.file_path ? "text-success" : "text-destructive"}>{p.file_path ? `Arquivo: ${p.file_path.split("/").pop()}` : "Sem arquivo para entrega"}</p>
              <input type="file" accept=".rbxl,.rbxm,.rbxmx,.zip" className="mt-2 text-xs" onChange={(e) => e.target.files?.[0] && upload(p, e.target.files[0])} />
            </div>
          </div>
        ))}
      </div>
    </div>
    <SellerReview />
    <PromoterLedger />
    </>
  );
}
