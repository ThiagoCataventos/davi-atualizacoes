// Intermediário das atualizações do app DAVI (Cloudflare Worker "davi-atualizacoes").
//
// O expo-updates do app pede o manifest em https://davi-atualizacoes.controle-feira.workers.dev/manifest
// e só aceita a resposta com o cabeçalho expo-protocol-version, que o GitHub Pages não deixa colocar.
// Este Worker busca o manifest.json no GitHub Pages e devolve o mesmo conteúdo com os cabeçalhos certos.
// As imagens, os sons e o código do app são baixados direto do GitHub Pages (o manifest aponta para lá).
const ORIGEM = 'https://thiagocataventos.github.io/davi-atualizacoes';
const CABECALHOS = {
  'expo-protocol-version': '1',
  'expo-sfv-version': '0',
  'cache-control': 'private, max-age=0',
};
const PLATAFORMAS = ['android', 'ios'];

export default {
  async fetch(pedido) {
    const url = new URL(pedido.url);
    if (url.pathname !== '/manifest') {
      return new Response('DAVI – Meu Mundo de Brincadeiras: endereço das atualizações do app.\n', {
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      });
    }

    const plataforma = pedido.headers.get('expo-platform') ?? url.searchParams.get('platform') ?? '';
    const versao = pedido.headers.get('expo-runtime-version') ?? url.searchParams.get('runtime-version') ?? '';
    if (!PLATAFORMAS.includes(plataforma) || !/^[0-9A-Za-z._-]{1,40}$/.test(versao)) {
      return new Response('Pedido de atualização inválido.', { status: 400 });
    }

    // O ?t= passa por cima do cache do GitHub Pages (10 minutos), para a versão nova chegar logo.
    const resposta = await fetch(`${ORIGEM}/${plataforma}/${versao}/manifest.json?t=${Date.now()}`, { cache: 'no-store' });
    if (resposta.status === 404) {
      // Ainda não há atualização publicada para esta versão do APK: o app segue com o que tem.
      return new Response(null, { status: 204, headers: CABECALHOS });
    }
    if (!resposta.ok) {
      return new Response('As atualizações estão indisponíveis agora.', { status: 502 });
    }
    return new Response(await resposta.text(), {
      headers: { ...CABECALHOS, 'content-type': 'application/json; charset=utf-8' },
    });
  },
};
