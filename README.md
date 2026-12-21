# Atualizações do app DAVI

Arquivos que o app **DAVI – Meu Mundo de Brincadeiras** baixa para se atualizar sozinho, sem reinstalar o APK.

- `android/<versão do APK>/manifest.json`: a lista de arquivos da versão publicada.
- `android/<versão do APK>/...`: o código do app e as imagens e sons.
- `versao.json`: número e data da última publicação.
- `servidor/`: o intermediário na Cloudflare (Worker `davi-atualizacoes`). O expo-updates só aceita o
  `manifest.json` com o cabeçalho `expo-protocol-version`, que o GitHub Pages não manda. O Worker busca
  o arquivo aqui e devolve com os cabeçalhos certos.

Para publicar uma versão nova, rode `npm run publicar` na pasta do projeto do app.
