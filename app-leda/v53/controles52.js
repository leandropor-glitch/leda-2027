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
    { id: 'remote', label: 'Abrir controle completo', texto: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="3"/><circle cx="12" cy="7" r="1.6"/><path d="M10 12h4m-4 3h4m-4 3h4"/></svg>' }
  ];

  function tipo(tile, instalado) {
    const rotulo = normalizar([tile?.googleTipo, tile?.googleCategoria, tile?.houseKind, tile?.tipo, tile?.n].join(' ')).replace(/_/g, ' ');
    const identificado=tipos.find(([, pattern]) => pattern.test(rotulo))?.[0];
    if (!identificado && normalizar(tile?.n).replace(/[^a-z0-9]/g, '') === 'cortdir') return 'sem-categoria';
    const comprovado=instalado||tile?.googleTipo;
    return identificado || (/^(ar|dimmer|tv)$/.test(comprovado || '') ? comprovado : '');
  }

  function importaAparelho(device) {
    const name = normalizar(device?.nome).replace(/[^a-z0-9]/g, '');
    if (['3wacfelipe', 'interruptordesconhecido', 'restart10s'].includes(name)) return false;
    return !/^(cena|scene|automation|automacao)$/i.test(String(device?.tipo || ''));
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

  root.Leda52Controles = Object.freeze({ tipo, botoesTV, cenaMapeada, nomeCena, importaAparelho });
})(typeof window === 'undefined' ? globalThis : window);
