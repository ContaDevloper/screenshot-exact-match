import { MessageCircle, ShieldCheck } from "lucide-react";

export const DISCORD_URL = "https://discord.gg/98fm8eSQ8D";

const steps = [
  {
    t: "Crie seu Game Pass no Roblox",
    d: "No Creator Dashboard, abra seu jogo, vá em Monetização → Passes, crie um passe com o preço do produto e coloque à venda. Copie o número (ID) que aparece no link do passe.",
  },
  {
    t: 'Preencha o "Novo produto"',
    d: "Coloque nome, categoria, preço em Robux (igual ao do passe), o ID do Game Pass e uma descrição clara. A imagem de capa é opcional (link https).",
  },
  {
    t: "Salve o rascunho",
    d: 'Clique em "Salvar rascunho". O produto aparece em "Produtos" ao lado.',
  },
  {
    t: "Envie o arquivo",
    d: "No rascunho, escolha o arquivo (.rbxl, .rbxm, .rbxmx ou .zip, até 50 MB). Ele fica privado e só vai para quem pagar.",
  },
  {
    t: "Mande para revisão",
    d: 'Clique em "Enviar para revisão". A equipe confere e publica no catálogo.',
  },
  {
    t: "Repasse os 10%",
    d: "Você recebe pelo seu Game Pass. Depois de cada venda, repasse 10% do valor após as taxas do Roblox e informe na aba de repasses.",
  },
];

export function SellerTutorial() {
  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Como vender — passo a passo</h2>
        <span className="chip">
          <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Revisão antes de publicar
        </span>
      </div>
      <ol className="mt-5 grid gap-4 sm:grid-cols-2">
        {steps.map((s, i) => (
          <li key={s.t} className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/12 font-display text-xs font-bold text-primary">
              {i + 1}
            </span>
            <div>
              <p className="text-sm font-semibold">{s.t}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-5 rounded-lg border border-border bg-background/60 p-4 text-sm leading-relaxed">
        <h3 className="font-semibold">Taxa do Roblox e comissões</h3>
        <p className="mt-2 text-muted-foreground">Na venda padrão de Game Pass, o Roblox fica com 30% e o criador recebe 70%, antes das comissões da loja. Exemplo: 1.000 Robux pagos → 700 Robux após a taxa → 70 Robux para a NRG → 630 Robux para o vendedor, sem divulgação.</p>
        <p className="mt-2 text-muted-foreground">Se a venda veio da Loja da capivara, há mais 10% do líquido para o grupo: nesse exemplo, 70 Robux, restando 560 para o vendedor. O dono da NRG faz o repasse manual ao grupo; o site apenas registra o acerto.</p>
        <p className="mt-2 text-xs text-muted-foreground">Exemplo ilustrativo. As regras do Roblox podem mudar; as comissões usam o líquido confirmado da venda, não uma estimativa.</p>
        <a href="https://create.roblox.com/docs/get-started/monetization" target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-primary underline">Consultar a taxa na documentação do Roblox</a>
      </div>
      <a
        href={DISCORD_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-outline mt-5 px-4 py-2 text-xs"
      >
        <MessageCircle className="h-4 w-4" /> Dúvidas ou problemas? Fale no Discord
      </a>
    </section>
  );
}
