(() => {
  const raiz = document.documentElement;
  const parametros = new URLSearchParams(location.search);
  const plataforma = parametros.get('p');
  const menor = Math.min(screen.width,screen.height);
  const maior = Math.max(screen.width,screen.height);
  const toque = !['mac','vision'].includes(plataforma) && (matchMedia('(pointer: coarse)').matches || ['ios','ipad','android'].includes(plataforma));
  const grade = document.getElementById('grid');
  if (!grade) return;

  function dimensionar() {
    const duo = raiz.hasAttribute('data-duo-bordas') || parametros.has('duo');
    const tablet = !duo && toque && (plataforma === 'ipad' || menor >= 650);
    const tipo = duo ? 'duo' : tablet ? 'tablet' : toque ? 'telefone' : 'computador';
    const espaco = tablet ? 16 : 12;
    const lado = duo ? 206 : tablet ? (maior - 128) / 6 : toque ? (menor - 44) / 2 : 208;
    raiz.dataset.leda55Tela = tipo;
    raiz.style.setProperty('--leda55-card',lado+'px');
    raiz.style.setProperty('--leda55-gap',espaco+'px');
    const largura = grade.clientWidth;
    if (!largura) return;
    const paisagem = innerWidth > innerHeight;
    const desejadas = tablet ? (paisagem ? 6 : 4) : duo ? 6 : toque ? (paisagem ? 4 : 2) : 8;
    const cabem = Math.floor((largura + espaco + .5) / (lado + espaco));
    const colunas = Math.min(desejadas, cabem >= 2 ? cabem - cabem % 2 : 1);
    raiz.style.setProperty('--leda55-colunas',colunas);
  }

  new ResizeObserver(dimensionar).observe(grade);
  new MutationObserver(dimensionar).observe(raiz,{attributes:true,attributeFilter:['data-duo-bordas']});
  addEventListener('resize',dimensionar);
  dimensionar();

  const editarInicio=document.getElementById('leda55-editar');
  const saudacao=document.getElementById('leda55-saudacao');
  const titulo=document.getElementById('leda55-casa');
  editarInicio.onclick=()=>{ document.getElementById('editBtn').click(); editarInicio.textContent=editMode?'Concluir':'Editar'; };
  window.LedaInicio55=()=>{
    const hora=Number(new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',hourCycle:'h23',timeZone:'America/Sao_Paulo'}).format(new Date()));
    saudacao.textContent=hora<12?'Bom dia':hora<18?'Boa tarde':'Boa noite';
    const vinculada=window.VinciGoogleHouseAllowed?.()===true;
    const casa=vinculada?String(window.VinciGoogleHouseBridge?.getState?.().house||'').trim():'';
    titulo.textContent=casa&&!casa.includes('@')?casa:'Início';
    editarInicio.hidden=!vinculada;
    editarInicio.textContent=editMode?'Concluir':'Editar';
  };
  window.LedaInicio55();
})();
