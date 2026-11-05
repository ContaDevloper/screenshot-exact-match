# NRG LOJA — Loja de produtos Roblox com Pix automático

## Visual
- Tema escuro: fundo grafite fosco, brilhos em azul elétrico e roxo neon.
- Títulos em fonte futurista (Orbitron), textos em Rajdhani/Inter-alternativa legível (Exo 2).
- Cartões com bordas luminosas, gradiente azul→roxo nos botões principais.

## Páginas
1. **Início (/)** — banner "NRG LOJA - Scripts Avançados e Jogos Completos para Roblox", vantagens (Suporte rápido, Entrega instantânea, Códigos limpos), vitrine de destaques.
2. **Produtos (/produtos)** — catálogo com filtro por tipo (Jogo, Script, Mapa, Interface).
3. **Detalhe (/produto/$slug)** — galeria de fotos, vídeo do YouTube, descrição das funções, preço e botão "Comprar com Pix".
4. **Pagamento (/checkout/$pedido)** — QR Code + Pix Copia e Cola, status atualizado sozinho; ao aprovar, libera o download.
5. **Entrar / Cadastrar (/entrar)** — conta por e-mail e Google.
6. **Minha conta (/conta)** — histórico de compras e botão para baixar de novo.
7. **Admin (/admin)** — cadastrar produtos, enviar fotos e o arquivo .rbxl/.rbxm.

## Como funciona a venda automática
```text
Cliente clica Comprar -> pedido criado -> Mercado Pago gera Pix
 -> tela mostra QR Code e verifica a cada poucos segundos
 -> Mercado Pago avisa o site (webhook) que foi pago
 -> pedido marcado como pago -> botão de download liberado
```

## Segurança dos arquivos
- Arquivos guardados em local privado no Lovable Cloud; ninguém acessa pelo link direto.
- O download gera um link temporário (expira em ~5 min) só para quem tem pedido pago.
- O aviso de pagamento é confirmado consultando o Mercado Pago antes de liberar.

## Detalhes técnicos
- Lovable Cloud: tabelas `products`, `product_images`, `orders`, `user_roles` (admin), RLS por usuário; bucket privado `product-files` e público `product-media`.
- Server functions: `createPixPayment` (Mercado Pago `/v1/payments`, payment_method_id `pix`), `getOrderStatus`, `getDownloadUrl` (createSignedUrl 300s, só se order.status = paid e do usuário).
- Rota pública `/api/public/mercadopago-webhook`: recebe id, consulta o pagamento na API do MP com o token e atualiza o pedido.
- Segredo necessário: `MERCADOPAGO_ACCESS_TOKEN` (pedirei depois; usar token de teste primeiro).
- Produtos de exemplo inseridos na criação do banco para a vitrine não ficar vazia.
- Imagens geradas para banner e produtos de exemplo.

## Observação
A estrutura em Next.js/Express citada no pedido é substituída pela base desta plataforma (React + Tailwind com funções no servidor), que entrega o mesmo resultado sem servidor separado.
