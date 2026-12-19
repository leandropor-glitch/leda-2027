(() => {
  const painel = document.getElementById('leda54-hoje');
  const cards = document.getElementById('leda54-hoje-cards');
  const tela = document.getElementById('hud');
  const grade = document.getElementById('grid');
  const posicaoGrade = document.createComment('Posição original da grade da casa');
  grade.before(posicaoGrade);
  const informativos = ['market','climaP'].map(id => {
    const card = document.getElementById(id);
    const posicao = document.createComment('Posição original do card informativo');
    card.before(posicao);
    return {card,posicao};
  });
  const formato = new Intl.DateTimeFormat('pt-BR', {dateStyle:'full',timeZone:'America/Sao_Paulo'});

  function montar() {
    const visivel = tela.dataset.tab === 'hoje';
    painel.hidden = !visivel;
    if (visivel) {
      if (grade.parentElement !== cards) cards.append(grade);
      const dia = document.getElementById('leda54-data');
      const data = new Date();
      dia.textContent = formato.format(data);
      dia.dateTime = new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Sao_Paulo'}).format(data);
      const novos = informativos.map(({card}) => card).filter(card => card.parentElement !== grade);
      if (novos.length) grade.prepend(...novos);
    } else {
      if (grade.parentElement === cards) posicaoGrade.after(grade);
      for (const {card,posicao} of informativos) {
        if (card.previousSibling !== posicao) posicao.after(card);
      }
    }
  }
  window.LedaHoje55 = {montar};
  new MutationObserver(() => { montar(); renderMatrix(); }).observe(tela,{attributes:true,attributeFilter:['data-tab']});
  montar();
})();
