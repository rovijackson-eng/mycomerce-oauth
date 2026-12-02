# mycomerce-oauth

Página estática de retorno de login (OAuth) do **My Comerce Mídia**.

Ela recebe o retorno do login da Meta ou do TikTok e envia o navegador, na mesma hora,
para o aplicativo que roda no computador do responsável (`http://localhost:8787`).
A troca do código pelo token acontece lá, nunca aqui.

- Não contém segredos, tokens nem dados.
- Só repassa `code`, `state` e campos de erro com formato válido, sempre para o mesmo endereço local.
- Remove o código da barra de endereço e não envia o endereço de origem.

Endereços:
- Meta: `/meta/`
- TikTok: `/tiktok/`
