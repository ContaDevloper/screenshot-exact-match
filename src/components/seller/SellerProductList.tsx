import { FileCheck2, FileWarning, Send, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatRobux } from "@/lib/marketplace";

export type SellerListing = {
  id: string;
  name: string;
  status: string;
  price_robux: number;
  file_path: string | null;
  cover_url: string | null;
  category: string;
  created_at: string;
};

const statusStyle: Record<string, string> = {
  draft: "border-border bg-secondary text-muted-foreground",
  pending: "border-primary/40 bg-primary/10 text-primary",
  approved: "border-success/40 bg-success/10 text-success",
  rejected: "border-destructive/40 bg-destructive/10 text-destructive",
};

const statusLabel: Record<string, string> = {
  draft: "Rascunho",
  pending: "Em revisão",
  approved: "Publicado",
  rejected: "Recusado",
};

export function SellerProductList({
  listings,
  busy,
  onUpload,
  onSubmitReview,
}: {
  listings: SellerListing[];
  busy: boolean;
  onUpload: (id: string, file: File) => void;
  onSubmitReview: (id: string) => void;
}) {
  if (!listings.length) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card/40 p-10 text-center">
        <p className="font-display text-lg font-bold">Nenhum produto cadastrado</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Use o formulário ao lado para criar seu primeiro rascunho.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {listings.map((p) => (
        <article key={p.id} className="card-neon overflow-hidden">
          <div className="flex flex-col gap-4 p-4 sm:flex-row">
            <div className="h-24 w-full shrink-0 overflow-hidden rounded-lg border border-border bg-secondary sm:w-36">
              {p.cover_url ? (
                <img src={p.cover_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-[11px] uppercase tracking-widest text-muted-foreground">
                  sem capa
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="break-words font-bold">{p.name}</h3>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${statusStyle[p.status] ?? "border-border bg-secondary text-muted-foreground"}`}
                >
                  {statusLabel[p.status] ?? p.status}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {p.category} · {formatRobux(p.price_robux)} · criado em{" "}
                {new Date(p.created_at).toLocaleDateString("pt-BR")}
              </p>
              <p
                className={`mt-2 inline-flex items-center gap-1.5 text-xs ${p.file_path ? "text-success" : "text-muted-foreground"}`}
              >
                {p.file_path ? (
                  <FileCheck2 className="h-3.5 w-3.5" />
                ) : (
                  <FileWarning className="h-3.5 w-3.5" />
                )}
                {p.file_path ? "Arquivo privado enviado" : "Sem arquivo para entrega"}
              </p>

              {p.status === "draft" && (
                <div className="mt-4 space-y-3 border-t border-border pt-4">
                  <label className="block text-xs font-medium text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                      <Upload className="h-4 w-4" /> Arquivo do produto (.rbxl, .rbxm, .rbxmx ou
                      .zip, até 50 MB)
                    </span>
                    <input
                      type="file"
                      aria-label={`Arquivo de ${p.name}`}
                      className="mt-2 block w-full min-w-0 text-xs file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-xs file:font-medium file:text-foreground"
                      disabled={busy}
                      accept=".rbxl,.rbxm,.rbxmx,.zip"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onUpload(p.id, file);
                      }}
                    />
                  </label>
                  <Button
                    variant="outline"
                    disabled={busy || !p.file_path}
                    onClick={() => onSubmitReview(p.id)}
                  >
                    <Send /> Enviar para revisão
                  </Button>
                </div>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
