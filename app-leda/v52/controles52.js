(function (root) {
  'use strict';

  const normalizar = value => String(value || '').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const tipos = [
    ['persiana', /\b(persiana|blind|shade)\b/],
    ['cortina', /\b(cortina|curtain|blackout)\b/],
    ['rgb', /\b(rgb|colorlight|colortemperaturelight)\b/],
    ['tv', /\b(tv|televisao|televisor)\b/]
  ];
  const botoesTV = [
    { id: 'power', label: 'Liga/desliga', texto: '⏻' },
    { id: 'mute', label: 'Mudo', texto: 'Mudo', aliases: ['mudo', 'mute'] },
    { id: 'down', label: 'Diminuir volume', texto: '−', aliases: ['volume −', 'vol −', 'volume -', 'vol -'] },
    { id: 'up', label: 'Aumentar volume', texto: '+', aliases: ['volume +', 'vol +'] },
    { id: 'remote', label: 'Abrir controle completo', texto: 'Controle' }
  ];

  function tipo(tile, instalado) {
    const rotulo = normalizar([tile?.googleTipo, tile?.houseKind, tile?.tipo, tile?.n].join(' '));
    return tipos.find(([, pattern]) => pattern.test(rotulo))?.[0] || (/^(ar|dimmer|tv)$/.test(instalado || '') ? instalado : '');
  }

  function cenaMapeada(bindings, aliases, localizar) {
    const encontrados = bindings.filter(button => aliases.includes(normalizar(button.rot)));
    if (encontrados.length !== 1) return null;
    const { cena, cenaId } = encontrados[0];
    return localizar(cena, cenaId);
  }

  function nomeCena(value) {
    const palavras = String(value || '').trim().split(/\s+/);
    return palavras.map((word, index) => {
      if (/^(tv|rgb|led|ir|ac)$/i.test(word)) return word.toLocaleUpperCase('pt-BR');
      if (/^[A-Z0-9]{2,}$/.test(word)) return word;
      if (index && /^(da|de|do|das|dos|e|em)$/i.test(word)) return word.toLowerCase();
      return word.charAt(0).toLocaleUpperCase('pt-BR') + word.slice(1);
    }).join(' ');
  }

  root.Leda52Controles = Object.freeze({ tipo, botoesTV, cenaMapeada, nomeCena });
})(typeof window === 'undefined' ? globalThis : window);
