# Teste Flying Wood — Tree Incremental

Este teste é exclusivo para o administrador (`@dandestrutio`, Roblox ID `1802541842`). O produto fica inativo e fora do catálogo público. A compra pode gastar **15 Robux de verdade** e só deve ser feita por uma conta que ainda não possua o passe.

## Configurar no Roblox

1. Publique a versão atual do site NRG LOJA.
2. No Creator Dashboard, abra o **Tree Incremental** (Place ID `81126320748316`) e crie o segredo `ROBLOX_WEBHOOK_SECRET` com exatamente o mesmo valor salvo no site. Restrinja o domínio a `project--95b7c845-dac9-4906-9c65-3a01e3d137d0.lovable.app`. Os Secrets Stores são separados por jogo: configurar o jogo de PIN não configura este.
3. No Roblox Studio, abra o Tree Incremental. Em **File → Experience Settings → Security**, ative **Allow HTTP Requests** e **Studio Access to API Services**. O segundo permite salvar o estado de uma compra para retomar a confirmação sem cobrar novamente.
4. Crie um **Script** em **ServerScriptService**, copie todo o conteúdo de `TreeIncrementalFlyingWood.server.lua` e publique o jogo. Não use LocalScript.
5. Entre em um servidor publicado ou em teste colaborativo com `@dandestrutio`. O Secrets Store não funciona em um teste local comum sem configurar Local Secrets.

## Fazer o teste

1. Entre no site como administrador, abra **Admin → Teste Flying Wood** e crie o pedido pendente.
2. Abra o Tree Incremental pelo botão da página do pedido.
3. O jogo consulta o site antes de mostrar a compra, confere o preço de 15 Robux e só oferece o passe à conta de teste.
4. Confirme no Roblox. O jogo verifica a posse no servidor e chama o site; a página muda para pago e libera `FlyingWoodTest.rbxmx`.
5. Se já possuir o passe antes do teste, o script não aprova o pedido. O mesmo jogador e passe não podem confirmar outra compra.

## Endpoints usados pelo script

- Verificar pedido pendente: `POST https://project--95b7c845-dac9-4906-9c65-3a01e3d137d0.lovable.app/api/public/check-robux-test-order`
- Confirmar compra: `POST https://project--95b7c845-dac9-4906-9c65-3a01e3d137d0.lovable.app/api/public/confirm-robux-test-order`

Ambos exigem `x-api-secret` e JSON com `roblox_user_id` e `game_pass_id`. A receita líquida e a comissão não são calculadas pelo teste: ficam aguardando comprovação real, sem presumir a taxa do Roblox.
