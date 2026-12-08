import type { LucideIcon } from "lucide-react";
import { CreditCard, Download, Search, ShieldCheck, Upload, UserPlus, Wallet } from "lucide-react";

export type Step = { icon: LucideIcon; title: string; text: string };

export const BUYER_STEPS: Step[] = [
  {
    icon: Search,
    title: "Escolha o produto",
    text: "Veja a descrição, o vídeo e o que está incluso antes de comprar.",
  },
  {
    icon: UserPlus,
    title: "Crie sua conta",
    text: "Cadastre-se na NRG e, depois, vincule sua conta Roblox para liberar a entrega.",
  },
  {
    icon: CreditCard,
    title: "Pague em Robux",
    text: "A compra é feita pelo Game Pass do produto, direto na sua conta Roblox.",
  },
  {
    icon: Download,
    title: "Baixe o arquivo",
    text: "Assim que o pagamento é confirmado, o arquivo aparece na sua conta para download.",
  },
];

export const SELLER_STEPS: Step[] = [
  {
    icon: UserPlus,
    title: "Crie sua conta",
    text: "Cadastre-se e vincule o Roblox para receber e comprovar seus repasses.",
  },
  {
    icon: Upload,
    title: "Cadastre o produto",
    text: "Informe o Game Pass, o preço em Robux e envie o arquivo para a revisão da NRG.",
  },
  {
    icon: ShieldCheck,
    title: "Passe pela revisão",
    text: "A equipe confere o produto e publica no catálogo com selo de revisão.",
  },
  {
    icon: Wallet,
    title: "Acompanhe e receba",
    text: "Você recebe pelo Game Pass e acompanha vendas, histórico e repasse dos 10% no painel.",
  },
];

export function StepGrid({ steps, className = "" }: { steps: Step[]; className?: string }) {
  return (
    <ol className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-4 ${className}`}>
      {steps.map(({ icon: Icon, title, text }, i) => (
        <li key={title} className="relative rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/12 text-primary">
              <Icon className="h-5 w-5" />
            </span>
            <span className="font-display text-sm font-bold text-muted-foreground/70">
              0{i + 1}
            </span>
          </div>
          <h3 className="mt-4 text-base font-bold">{title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
        </li>
      ))}
    </ol>
  );
}
