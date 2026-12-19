(function (host) {
  'use strict';

  const nomesDescartados = new Set(['3wacfelipe', 'interruptor desconhecido', 'restart10s']);
  const nomeNormalizado = value => String(value || '').normalize('NFD')
    .replace(/\p{Diacritic}/gu, '').trim().replace(/\s+/g, ' ').toLowerCase();

  function catalogo(inventario) {
    const dispositivos = (inventario.dispositivos || []).filter(item =>
      item?.id && item.nome && item.origem !== 'amazon' &&
      !nomesDescartados.has(nomeNormalizado(item.nome))
    );
    const cenas = (inventario.cenas || []).filter(item =>
      item?.id && item.nome && item.origem === 'amazon' && item.executavel === true
    );
    return { ...inventario, dispositivos, cenas };
  }

  host.VinciLedaFluxo = Object.freeze({ catalogo });
})(window);
