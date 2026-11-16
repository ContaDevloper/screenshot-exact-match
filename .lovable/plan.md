# NRG LOJA — Robux e vendas de terceiros

## Pagamento e comissão
- Cada vendedor recebe os Robux diretamente pelo próprio Game Pass.
- Sua comissão é de **10% dos Robux recebidos após as taxas do Roblox**. O restante pertence ao vendedor.
- Registrar comissão a receber e repasses confirmados separadamente. O site não consegue retirar Robux da conta do vendedor nem dividir automaticamente essa compra.
- Exibir valores em Robux para os produtos configurados para esse pagamento; manter o histórico dos antigos pedidos Pix.

## Vendedores
- Criar uma área para o vendedor cadastrar seus produtos, Game Pass e arquivos privados, consultar suas vendas e ver a comissão pendente.
- Publicar produtos de terceiros somente após aprovação do administrador.
- Permitir ao administrador revisar produtos e acompanhar repasses. Nenhum vendedor acessa arquivos ou pedidos de outro vendedor.

## Compra e entrega protegida
- Vincular a conta do comprador à conta Roblox por uma confirmação de identidade verificável; digitar o nome de outro jogador não libera compras.
- Abrir o Game Pass correto no Roblox e manter o pedido aguardando confirmação.
- Liberar o arquivo somente após uma confirmação confiável do Roblox associada ao comprador e ao Game Pass do pedido; um botão “já paguei” ou print nunca aprova a compra.
- Manter os arquivos privados e fornecer links temporários apenas ao comprador autorizado com compra confirmada.
- Não contar a mesma aquisição como várias vendas. Um Game Pass é uma compra única por conta.

## Conexão com Roblox
- Preparar a vinculação oficial de identidade e a confirmação por um servidor de jogo Roblox autorizado. Não pedir senha nem cookie da conta Roblox.
- Não depender de vendas de Game Pass de outros jogos dentro de um jogo central: o Roblox anunciou a desativação desse mecanismo em maio de 2026. Usar a página do próprio passe ou a experiência do vendedor, conforme os recursos permitidos.
- Antes de ativar vendas reais, validar o caminho de confirmação com um Game Pass real e conferir as regras atuais para essa utilização. A documentação descreve Game Passes como benefícios dentro de experiências; não presumir que ela autoriza qualquer venda de arquivo externo.
- Enquanto essa conexão não estiver configurada e validada, informar que o pagamento está indisponível, sem simular aprovação ou entrega automática.

## Detalhes técnicos
- Alterações aditivas para proprietário do produto, revisão, preço em Robux, Game Pass, vínculo Roblox, pedidos Robux e registro de comissão; preservar os pedidos Pix existentes.
- Funções autenticadas para publicação, criação de pedido, consulta e download. Políticas de acesso por proprietário/comprador e validação administrativa no servidor.
- Vinculação Roblox com OAuth e estado de uso único; eventos do jogo com credencial privada, proteção contra repetição e associação ao pedido. Escolher o mecanismo final de confirmação após validar o recurso oficial disponível, sem depender de inventário público ou de um nome informado pelo cliente.
- Registrar a comissão usando a receita líquida comprovada. Não fixar a taxa do Roblox como 30% nem deduzir uma receita real apenas do preço anunciado.
- Testar isolamento entre vendedores, download bloqueado antes da confirmação, rejeição de eventos falsos/repetidos, aquisição única e comissão de 10% sobre receita líquida.

## O que depende de configuração externa
- Aplicativo de vinculação de conta Roblox, endereço público de retorno e credenciais privadas necessárias.
- Game Passes reais dos vendedores e uma experiência autorizada para testar a confirmação.
- Comprovação da receita líquida e dos repasses: se o Roblox não disponibilizar confirmação adequada, manter revisão administrativa explícita, sem apresentar isso como repasse automático.