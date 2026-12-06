-- NRG LOJA: teste administrativo do Flying Wood.
-- Coloque em um Script dentro de ServerScriptService no Tree Incremental.
-- Nunca converta para LocalScript e nunca cole o segredo diretamente aqui.

local Players = game:GetService("Players")
local MarketplaceService = game:GetService("MarketplaceService")
local HttpService = game:GetService("HttpService")
local DataStoreService = game:GetService("DataStoreService")

local TEST_PLAYER_ID = 1802541842 -- @dandestrutio; outros jogadores são ignorados.
local GAME_PASS_ID = 1793239396
local EXPECTED_PRICE = 15
local SITE = "https://project--95b7c845-dac9-4906-9c65-3a01e3d137d0.lovable.app"
local store = DataStoreService:GetDataStore("NRG_FlyingWood_Test_v1")
local prompted = {}

local function ownsPass(player)
	return pcall(function()
		return MarketplaceService:UserOwnsGamePassAsync(player.UserId, GAME_PASS_ID)
	end)
end

local function setAwaitingConfirmation(player, value)
	local ok, err = pcall(function()
		store:SetAsync(tostring(player.UserId), value)
	end)
	if not ok then
		warn("[NRG teste] Não foi possível salvar o estado da compra:", err)
	end
	return ok
end

local function post(player, path)
	local ok, result = pcall(function()
		return HttpService:RequestAsync({
			Url = SITE .. path,
			Method = "POST",
			Headers = {
				["Content-Type"] = "application/json",
				["x-api-secret"] = HttpService:GetSecret("ROBLOX_WEBHOOK_SECRET"),
			},
			Body = HttpService:JSONEncode({
				roblox_user_id = player.UserId,
				game_pass_id = tostring(GAME_PASS_ID),
			}),
		})
	end)
	if not ok then
		warn("[NRG teste] Falha na chamada ao site:", result)
		return nil
	end
	if not result.Success then
		warn("[NRG teste] Site respondeu HTTP", result.StatusCode, result.StatusMessage)
		return nil
	end
	local decodeOk, data = pcall(function()
		return HttpService:JSONDecode(result.Body)
	end)
	if not decodeOk then
		warn("[NRG teste] Resposta inválida do site")
		return nil
	end
	return data
end

local function confirmPurchase(player)
	for attempt = 1, 5 do
		local data = post(player, "/api/public/confirm-robux-test-order")
		if data and data.success == true then
			setAwaitingConfirmation(player, false)
			print("[NRG teste] Compra confirmada e arquivo liberado para", player.Name)
			return true
		end
		task.wait(attempt * 2)
	end
	warn("[NRG teste] Confirmação ainda pendente; o estado foi salvo para tentar na próxima entrada")
	return false
end

local function handlePlayer(player)
	if player.UserId ~= TEST_PLAYER_ID or prompted[player] then
		return
	end

	local stateOk, awaitingConfirmation = pcall(function()
		return store:GetAsync(tostring(player.UserId))
	end)
	if not stateOk then
		warn("[NRG teste] DataStore indisponível; nenhuma cobrança será oferecida")
		return
	end

	local ownershipOk, alreadyOwns = ownsPass(player)
	if not ownershipOk then
		warn("[NRG teste] Não foi possível consultar a posse do passe")
		return
	end
	if alreadyOwns then
		if awaitingConfirmation == true then
			confirmPurchase(player)
		else
			warn("[NRG teste] Esta conta já possuía o passe; o pedido NÃO foi aprovado")
		end
		return
	end

	local status = post(player, "/api/public/check-robux-test-order")
	if not status or status.pending ~= true then
		warn("[NRG teste] Crie primeiro o pedido pendente na página de teste do site")
		return
	end

	local infoOk, info = pcall(function()
		return MarketplaceService:GetProductInfoAsync(GAME_PASS_ID, Enum.InfoType.GamePass)
	end)
	if not infoOk or info.PriceInRobux ~= EXPECTED_PRICE then
		warn("[NRG teste] Preço atual diferente de 15 Robux; cobrança bloqueada")
		return
	end

	-- O marcador permite retomar uma confirmação sem cobrar novamente.
	if not setAwaitingConfirmation(player, true) then
		return
	end
	prompted[player] = true
	MarketplaceService:PromptGamePassPurchase(player, GAME_PASS_ID)
end

Players.PlayerAdded:Connect(function(player)
	task.spawn(handlePlayer, player)
end)

Players.PlayerRemoving:Connect(function(player)
	prompted[player] = nil
end)

MarketplaceService.PromptGamePassPurchaseFinished:Connect(function(player, passId, purchased)
	if player.UserId ~= TEST_PLAYER_ID or passId ~= GAME_PASS_ID then
		return
	end
	prompted[player] = nil
	if not purchased then
		setAwaitingConfirmation(player, false)
		print("[NRG teste] Compra cancelada; nenhuma confirmação foi enviada")
		return
	end

	for _ = 1, 5 do
		local ownershipOk, owns = ownsPass(player)
		if ownershipOk and owns then
			confirmPurchase(player)
			return
		end
		task.wait(2)
	end
	warn("[NRG teste] Compra concluída, mas a posse ainda não pôde ser confirmada; estado mantido")
end)
