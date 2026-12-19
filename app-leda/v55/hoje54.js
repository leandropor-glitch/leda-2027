(() => {
  const painel = document.getElementById('leda54-hoje');
  const cards = document.getElementById('leda54-hoje-cards');
  const tela = document.getElementById('hud');
  const secoes = ['.leda53-hoje-favoritos', '#market', '#climaP'].map(seletor => {
    const card = document.querySelector(seletor);
    const lugar = document.createComment('Posição original do card');
    card.before(lugar);
    return {card, lugar};
  });
  const formato = new Intl.DateTimeFormat('pt-BR', {dateStyle:'full',timeZone:'America/Sao_Paulo'});

  function atualizar() {
    const visivel = tela.dataset.tab === 'hoje';
    painel.hidden = !visivel;
    if (visivel) {
      const data = new Date();
      const dia = document.getElementById('leda54-data');
      dia.textContent = formato.format(data);
      dia.dateTime = new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Sao_Paulo'}).format(data);
      for (const {card} of secoes) cards.append(card);
      favoritosHoje53();
    } else {
      for (const {card,lugar} of secoes) lugar.after(card);
    }
  }

  new MutationObserver(atualizar).observe(tela,{attributes:true,attributeFilter:['data-tab']});
  atualizar();
})();
