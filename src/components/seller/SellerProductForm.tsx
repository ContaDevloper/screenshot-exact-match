import { Upload } from "lucide-react";
import { CATEGORIES } from "@/lib/catalog";

export type SellerDraft = {
  name: string;
  category: string;
  description: string;
  price: string;
  game_pass_id: string;
  cover_url: string;
};

export const EMPTY_DRAFT: SellerDraft = {
  name: "",
  category: "Script",
  description: "",
  price: "",
  game_pass_id: "",
  cover_url: "",
};

export function SellerProductForm({
  form,
  setForm,
  busy,
  onSubmit,
}: {
  form: SellerDraft;
  setForm: (next: SellerDraft) => void;
  busy: boolean;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const set = (k: keyof SellerDraft, v: string) => setForm({ ...form, [k]: v });

  return (
    <form onSubmit={onSubmit} className="card-neon p-6">
      <h2 className="text-lg font-bold">Novo produto</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Salve como rascunho, envie o arquivo e mande para revisão.
      </p>

      <fieldset className="mt-6 space-y-4">
        <legend className="eyebrow">Apresentação</legend>
        <label className="block text-sm">
          Nome do produto
          <input
            className="field mt-1.5"
            required
            minLength={3}
            maxLength={120}
            placeholder="Ex: Sistema de combate com skills"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
          />
        </label>
        <label className="block text-sm">
          Descrição
          <textarea
            className="field mt-1.5"
            rows={5}
            required
            minLength={10}
            maxLength={10000}
            placeholder="Explique o que o produto faz, o que vem incluso e como instalar."
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </label>
        <label className="block text-sm">
          Imagem de capa (opcional)
          <input
            className="field mt-1.5"
            type="url"
            pattern="https://.*"
            placeholder="https://..."
            value={form.cover_url}
            onChange={(e) => set("cover_url", e.target.value)}
          />
          <span className="mt-1 block text-xs text-muted-foreground">
            Use um link https de imagem. Sem capa, a NRG usa uma arte padrão.
          </span>
        </label>
      </fieldset>

      <fieldset className="mt-6 space-y-4 border-t border-border pt-5">
        <legend className="eyebrow">Game Pass e preço</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            Categoria
            <select
              className="field mt-1.5"
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Preço em Robux
            <input
              className="field mt-1.5"
              type="number"
              min={1}
              max={100000000}
              step={1}
              required
              value={form.price}
              onChange={(e) => set("price", e.target.value)}
            />
          </label>
        </div>
        <label className="block text-sm">
          ID do seu Game Pass
          <input
            className="field mt-1.5"
            inputMode="numeric"
            pattern="[1-9][0-9]*"
            required
            placeholder="Número que aparece no link do passe"
            value={form.game_pass_id}
            onChange={(e) => set("game_pass_id", e.target.value)}
          />
          <span className="mt-1 block text-xs text-muted-foreground">
            O preço do passe no Roblox deve ser igual ao preço aqui.
          </span>
        </label>
      </fieldset>

      <button type="submit" disabled={busy} className="btn-energy mt-6 w-full py-3 text-sm">
        <Upload className="h-4 w-4" /> Salvar rascunho
      </button>
    </form>
  );
}
