(() => {
  const tela = document.documentElement;
  const plataforma = new URLSearchParams(location.search).get('p');
  const eixoCurto = Math.min(screen.width, screen.height);
  const toque = matchMedia('(pointer: coarse)').matches || ['ios','ipad','android'].includes(plataforma);
  const escolherPerfil = () => {
    const dobravel = tela.hasAttribute('data-duo-bordas') || new URLSearchParams(location.search).has('duo');
    tela.dataset.leda54Tela = dobravel || (toque && eixoCurto < 650) ? 'telefone' : toque ? 'tablet' : 'ampla';
  };
  escolherPerfil();
  new MutationObserver(escolherPerfil).observe(tela, {attributes:true, attributeFilter:['data-duo-bordas']});

  const grade = document.getElementById('grid');
  if (!grade) return;
  new ResizeObserver(([medida]) => {
    const estilo = getComputedStyle(grade);
    const lado = Number.parseFloat(estilo.getPropertyValue('--leda54-tecla'));
    const folga = Number.parseFloat(estilo.columnGap);
    const largura = medida.contentRect.width;
    if (!largura || !lado || !Number.isFinite(folga)) return;
    const cabem = Math.floor((largura + folga) / (lado + folga));
    const colunas = Math.min(8, cabem >= 2 ? cabem - cabem % 2 : 1);
    grade.style.setProperty('--leda54-colunas', colunas);
    grade.dataset.leda54Estreita = String(colunas === 1);
  }).observe(grade);
})();
