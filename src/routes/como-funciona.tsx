import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Lock,
  MessageCircle,
  Percent,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { BUYER_STEPS, SELLER_STEPS, StepGrid } from "@/components/HowItWorks";

export const Route = createFileRoute("/como-funciona")({
  head: () => ({
    meta: [
      { title: "Como funciona — compra, venda e comissão | NRG LOJA" },
      {
        name: "description",
        content:
          "Entenda como comprar e vender na NRG: pagamento em Robux pelo Game Pass, entrega protegida, revisão de produtos, comissão de 10% e garantias para comprador e vendedor.",
      },
      { property: "og:title", content: "Como funciona a NRG LOJA" },
      {
        property: "og:description",
        content: "Compra protegida, venda com revisão e comissão transparente de 10%.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComoFunciona,
});

const buyerGuarantees = [
  "O arquivo só é liberado depois que o pagamento é confirmado.",
  "Cada download é vinculado à sua conta NRG e à sua conta Roblox verificada.",
  "Todo produto passa por revisão da equipe antes de aparecer no catálogo.",
  "Suporte direto no Discord para problemas de entrega ou acesso.",
];

const sellerGuarantees = [
  "Seu arquivo fica privado: só quem pagou recebe o link de download.",
  "Você mantém o produto no seu jogo e recebe pelo seu próprio Game Pass.",
  "Cada venda, comissão e repasse fica registrado no seu painel.",
  "Comissão da NRG de 10% sobre o líquido; vendas indicadas pela Loja da capivara têm mais 10% para o grupo.",
];

const faq = [
  {
    q: "Como recebo o arquivo que comprei?",
    a: "Depois que o pagamento é confirmado, o produto aparece em Minha conta com o botão de download. O link é temporário e gerado só para a sua conta.",
  },
  {
    q: "Preciso vincular minha conta Roblox?",
    a: "Sim. A vinculação é feita por um código gerado no site e confirmado dentro do jogo de verificação da NRG. Ela garante que a entrega vá para a pessoa certa e evita fraude dos dois lados.",
  },
  {
    q: "Como é feito o pagamento?",
    a: "Pela sua própria conta Roblox, no Game Pass do produto. A NRG não pede senha, e-mail ou código de acesso do Roblox em nenhum momento.",
  },
  {
    q: "O que é a comissão de 10%?",
    a: "É a taxa da NRG para manter o catálogo, a revisão dos produtos e o suporte. Ela incide sobre o valor que sobra depois das taxas do Roblox — nunca sobre o preço cheio.",
  },
  {
    q: "O Roblox também cobra uma taxa?",
    a: "Sim. Na venda padrão de Game Pass, o Roblox fica com 30% e o criador recebe 70%, antes das comissões da NRG e de divulgação. Por exemplo, 1.000 Robux pagos rendem 700 após essa taxa. As regras podem mudar; usamos o líquido confirmado de cada venda.",
  },
  {
    q: "Quem faz o repasse à Loja da capivara?",
    a: "O dono da NRG faz o repasse manual ao grupo nas vendas identificadas como vindas da divulgação deles. São 10% do líquido, além dos 10% da NRG. O site calcula e registra o acerto, mas não transfere Robux automaticamente.",
  },
  {
    q: "Como funciona o repasse do vendedor?",
    a: "O vendedor recebe direto pelo Game Pass. A comissão de 10% é repassada à NRG depois de cada venda, com referência registrada no painel do vendedor e conferida pela equipe.",
  },
  {
    q: "Meus arquivos ficam públicos?",
    a: "Não. Os arquivos ficam em armazenamento privado e são entregues por links assinados, de curta duração, apenas para pedidos pagos.",
  },
];

function ComoFunciona() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 grid-lines opacity-40" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p className="eyebrow">Transparência NRG</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-extrabold leading-tight sm:text-5xl">
            Como funciona a compra, a venda e a comissão
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            A NRG conecta criadores de Roblox a quem quer jogar e construir mais rápido. Aqui está
            cada etapa, com as garantias dos dois lados — sem letras miúdas.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/produtos" className="btn-energy px-6 py-3 text-sm">
              Explorar catálogo <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/vender" className="btn-outline px-6 py-3 text-sm">
              Quero vender
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="eyebrow">Para quem compra</p>
        <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
          Quatro passos até o arquivo na sua mão
        </h2>
        <StepGrid steps={BUYER_STEPS} className="mt-8" />
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="eyebrow">Para quem vende</p>
          <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            Publique seu produto e receba pelo seu Game Pass
          </h2>
          <StepGrid steps={SELLER_STEPS} className="mt-8" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow">Comissão</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              10% sobre o líquido. Sem taxa de anúncio.
            </h2>
            <p className="mt-4 text-muted-foreground">
              A comissão da NRG incide sobre a receita que sobra depois das taxas do Roblox.
              Publicar é gratuito e você só paga quando vende.
            </p>
            <p className="mt-3 text-muted-foreground">
              Na venda padrão de Game Pass, o Roblox fica com 30% e o criador recebe 70%,
              antes das comissões. Vendas indicadas pela Loja da capivara têm mais 10% do líquido
              para o grupo, com repasse manual feito pelo dono da NRG.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                "Sem mensalidade e sem taxa para publicar.",
                "A comissão aparece calculada em cada venda no painel.",
                "Repasse registrado com referência e conferido pela equipe.",
              ].map((t) => (
                <li key={t} className="flex gap-2.5 text-muted-foreground">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="card-neon p-6 sm:p-8">
            <div className="flex items-center gap-2 text-primary">
              <Percent className="h-4 w-4" />
              <span className="eyebrow">Exemplo de uma venda</span>
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Preço do produto</dt>
                <dd className="font-display text-base font-bold">1.000 Robux</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Taxa do Roblox (30% no exemplo)</dt>
                <dd className="font-display text-base font-bold">300 Robux</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Após as taxas do Roblox</dt>
                <dd className="font-display text-base font-bold">700 Robux</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Comissão NRG (10%)</dt>
                <dd className="font-display text-base font-bold text-primary">70 Robux</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-border pt-3">
                <dt className="font-semibold">Você fica com (sem divulgação)</dt>
                <dd className="font-display text-xl font-extrabold text-primary">630 Robux</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Valores ilustrativos. As taxas do Roblox são definidas pela própria plataforma e podem
              mudar. Com indicação da Loja da capivara, são mais 70 Robux para o grupo neste exemplo,
              restando 560 Robux para o vendedor. As comissões usam o líquido confirmado.
            </p>
            <a href="https://create.roblox.com/docs/get-started/monetization" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs text-primary underline">Consultar a taxa na documentação do Roblox</a>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-16 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-background/60 p-6 sm:p-8">
            <div className="flex items-center gap-2 text-primary">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="text-xl font-bold">Garantias do comprador</h2>
            </div>
            <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
              {buyerGuarantees.map((t) => (
                <li key={t} className="flex gap-2.5">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-border bg-background/60 p-6 sm:p-8">
            <div className="flex items-center gap-2 text-neon">
              <Lock className="h-5 w-5" />
              <h2 className="text-xl font-bold">Garantias do vendedor</h2>
            </div>
            <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
              {sellerGuarantees.map((t) => (
                <li key={t} className="flex gap-2.5">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-neon" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16">
        <p className="eyebrow">Dúvidas frequentes</p>
        <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
          Perguntas que todo mundo faz antes da primeira compra
        </h2>
        <Accordion type="single" collapsible className="mt-8">
          {faq.map((item) => (
            <AccordionItem key={item.q} value={item.q} className="border-border">
              <AccordionTrigger className="text-left text-base font-semibold hover:text-primary">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-primary/30 bg-primary/8 p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-extrabold">Ainda com dúvida?</h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              A equipe responde no Discord e ajuda tanto quem está comprando quanto quem quer vender
              pela primeira vez.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://discord.gg/98fm8eSQ8D"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-energy px-6 py-3 text-sm"
            >
              <MessageCircle className="h-4 w-4" /> Falar no Discord
            </a>
            <Link to="/vender" className="btn-outline px-6 py-3 text-sm">
              Começar a vender
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
