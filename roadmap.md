# Robux marketplace
- [x] Seller submissions, private uploads, admin review, and Robux catalog; verified through signed-in submission and publication.
- [x] Commission ledger and administrator-confirmed settlements; verified with a temporary 700-net/70-commission fixture, removed after testing.
- [x] Protected download checks and rule tests; five tests pass, paid-fixture signed download verified, non-admin page access and unconfigured purchases blocked.
- [ ] In-game Roblox PIN linking: secure issuance, atomic confirmation, private live notifications, account modal and game scripts; verify the signed-in flow.
- [x] Admin-only Flying Wood site flow: separate inactive 15-Robux product, private file, protected endpoints, single-use order rules and Studio script. Signed-in browser checks created and reused pending order `026e339d-7cde-43d0-90f4-2395502b5c5d`; no download appears before payment, and unsigned game calls are rejected.
- [ ] Real Flying Wood charge and post-payment download — waiting for the owner to install the Studio script, configure the game secret and make the one-time 15-Robux purchase; not simulated or marked paid by testing.
- [ ] Roblox purchase connection — blocked by external purchase/delivery validation and verification of permitted external-file use; keep real public purchases disabled.
# Divulgação
- [x] Divisão fechada em 1.000 Robux: 300 do Roblox, 70 da NRG, 70 do grupo e 560 do vendedor. O cálculo do vendedor agora desconta o 10% do divulgador em vendas indicadas (630 sem indicação, 560 com indicação); conferido por execução direta das funções e na página Como funciona. Painel do vendedor não verificado em tela porque exige login.
- [x] Configurar identificação manual de vendas indicadas, 10% do líquido para o grupo e registro separado de repasse. Verificado no painel com venda fictícia de 700 líquidos: 70 para o grupo e 70 para a NRG; indicação, remoção, registro e releitura após recarregar. Registros de teste removidos.
