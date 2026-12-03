// relay.js — página intermediária de retorno do login (OAuth) do My Comerce Mídia.
//
// A Meta e o TikTok exigem um endereço de retorno HTTPS público. Esta página estática
// (publicada, por exemplo, no GitHub Pages) recebe o retorno do login e repassa
// IMEDIATAMENTE o navegador para o servidor local do My Comerce Mídia, que valida o
// "state" e troca o código pelo token. Esta página:
//  - não contém nenhum segredo e não guarda nada;
//  - só repassa para o endereço fixo abaixo (não é um redirecionamento aberto);
//  - só repassa parâmetros conhecidos e com formato válido;
//  - remove o código da barra de endereço e do histórico antes de sair;
//  - não envia o endereço de origem (referrer).
(function () {
  'use strict';

  // Endereço local do My Comerce Mídia no computador do responsável.
  var DESTINO = 'http://localhost:8787';
  var CAMINHOS = { meta: '/oauth/meta/callback', tiktok: '/oauth/tiktok/callback' };
  var PERMITIDOS = {
    code: /^[A-Za-z0-9\-_.~*!]{1,2048}$/,
    state: /^[a-f0-9]{64}$/,
    error: /^[A-Za-z0-9_.\-]{1,100}$/,
    error_reason: /^[A-Za-z0-9_.\-]{1,100}$/,
    error_code: /^\d{1,10}$/,
    error_description: /^[^<>"'`]{0,500}$/
  };

  /** Monta o endereço local de destino ou devolve null se o retorno for inválido. */
  function montarDestino(rede, busca) {
    var caminho = Object.prototype.hasOwnProperty.call(CAMINHOS, rede) ? CAMINHOS[rede] : null;
    if (!caminho) return null;
    var entrada = new URLSearchParams(busca || '');
    var saida = new URLSearchParams();
    var chaves = Object.keys(PERMITIDOS);
    for (var i = 0; i < chaves.length; i++) {
      var k = chaves[i];
      var valores = entrada.getAll(k);
      if (valores.length === 0) continue;
      if (valores.length > 1 || !PERMITIDOS[k].test(valores[0])) return null;
      saida.set(k, valores[0]);
    }
    if (!saida.get('state')) return null;
    if (!saida.get('code') && !saida.get('error')) return null;
    return DESTINO + caminho + '?' + saida.toString();
  }

  window.MyComerceRelay = { montarDestino: montarDestino, DESTINO: DESTINO };

  var rede = document.body && document.body.getAttribute('data-rede');
  if (!rede) return; // carregado fora das páginas de retorno (ex.: testes)

  var msg = document.getElementById('msg');
  var destino = montarDestino(rede, window.location.search);
  // Tira o código da barra de endereço e do histórico em qualquer caso.
  try { window.history.replaceState(null, '', window.location.pathname); } catch (e) { /* ignora */ }

  if (!destino) {
    if (msg) msg.textContent = 'Retorno de login inválido ou incompleto. Volte ao painel do My Comerce Mídia e tente conectar de novo.';
    return;
  }
  window.location.replace(destino);
  setTimeout(function () {
    if (!msg) return;
    msg.textContent = 'Se nada aconteceu, confira se o My Comerce Mídia está aberto neste computador (iniciar.cmd) e tente conectar de novo pelo painel.';
  }, 4000);
})();
