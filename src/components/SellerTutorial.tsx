import { MessageCircle } from "lucide-react";

export const DISCORD_URL = "https://discord.gg/98fm8eSQ8D";

const steps = [
  { t: "Crie seu Game Pass no Roblox", d: "No Creator Dashboard, abra seu jogo, vá em Monetização → Passes, crie um passe com o preço do produto e coloque à venda. Copie o número (ID) que aparece no link do passe." },
  { t: "Preencha o formulário \"Novo produto\"", d: "Coloque nome, categoria, preço em Robux (igual ao do passe), o ID do Game Pass e uma descrição clara. A imagem de capa é opcional (link https)." },
  { t: "Salve o rascunho", d: "Clique em \"Salvar rascunho\". O produto aparece em \"Seus produtos\" ao lado." },
  { t: "Envie o arquivo", d: "No rascunho, escolha o arquivo (.rbxl, .rbxm, .rbxmx ou .zip, até 50 MB). Ele fica privado e só vai para quem pagar." },
  { t: "Mande para revisão", d: "Clique em \"Enviar para revisão\". A equipe confere e publica no catálogo." },
  { t: "Repasse os 10%", d: "Você recebe pelo seu Game Pass. Depois de cada venda, repasse 10% do valor após as taxas do Roblox e informe na seção de repasses abaixo." },
];

export function SellerTutorial() {
  return (
    <section className="mt-8 rounded-lg border border-border p-5">
      <h2 className="text-xl font-bold">Como vender — passo a passo</h2>
      <ol className="mt-4 grid gap-4 sm:grid-cols-2">
        {steps.map((s, i) => (
          <li key={s.t} className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
            <div><p className="font-semibold">{s.t}</p><p className="mt-1 text-sm text-muted-foreground">{s.d}</p></div>
          </li>
        ))}
      </ol>
      <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="btn-energy mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm">
        <MessageCircle className="h-4 w-4" /> Dúvidas ou problemas? Fale no Discord
      </a>
    </section>
  );
}
