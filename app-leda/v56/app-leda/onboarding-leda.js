(() => {
  'use strict';
  if (document.documentElement.dataset.produto2027 !== 'leda') return;

  const done = 'vinci.leda.beta.onboarding.v2';
  let original;
  let session = () => '';
  let sheet;
  let revision = 0;
  let resume;
  let owner;
  let name = '';
  let retryGoogle = false;

  const steps = {
    welcome: ['Olá.', 'Vamos deixar sua casa pronta.'],
    name: ['Como podemos te chamar?', 'É assim que a Leda vai falar com você.'],
    google: ['Vamos trazer sua casa do Google.', 'Ao voltar da autorização, você poderá conferir o que chegou.'],
    googleInventory: ['Casa conectada ao Google', 'Confira os aparelhos que chegaram.'],
    amazon: ['Você tem conta na Amazon?', 'Vamos integrar também com a Amazon para sua automação ficar ainda mais completa?'],
    amazonInventory: ['Casa conectada à Amazon', 'Confira as cenas que chegaram.'],
    googleAgain: ['Quer trazer também a sua casa do Google?', 'Você também pode conectar depois.'],
    complete: ['Sua casa está pronta.', 'Confira as integrações desta casa.']
  };

  function googleInventory() {
    if (window.VinciCasaServidor?.ativo?.()) {
      const inventory = window.VinciGoogleExtra?.inventarioConfirmado?.();
      return inventory ? window.VinciLedaFluxo.catalogo(inventory) : null;
    }
    const bridge = window.VinciGoogleHouseBridge;
    const state = bridge?.getState?.();
    const inventory = bridge?.getInventory?.();
    if (!state?.verified || !window.VinciGoogleHouseAllowed?.() ||
        !window.VinciGoogleHouse?.sameIdentity?.(state, inventory) ||
        !Array.isArray(inventory?.dispositivos)) return null;
    return window.VinciLedaFluxo.catalogo(inventory);
  }

  function amazonConnector() {
    const bridge = window.VinciAmazonOnboarding;
    return bridge?.available?.() === true && typeof bridge.connect === 'function' &&
      typeof bridge.getVerifiedInventory === 'function' ? bridge : null;
  }

  function amazonInventory() {
    const inventory = amazonConnector()?.getVerifiedInventory();
    return Array.isArray(inventory?.dispositivos) ? inventory : null;
  }

  function nextAfterGoogle() {
    if (retryGoogle || amazonInventory()) return 'complete';
    return amazonConnector() ? 'amazon' : 'complete';
  }

  function nextAfterAmazon() {
    return googleInventory() ? 'complete' : 'googleAgain';
  }

  async function connect(provider, actions, status) {
    const google = provider === 'Google';
    const bridge = google ? null : amazonConnector();
    const connectGoogle = window.VinciCasaServidor?.ativo?.()
      ? window.VinciGoogleExtra?.conectar : window.VinciGoogleHouseConnect;
    const start = google ? connectGoogle : bridge?.connect.bind(bridge);
    if (typeof start !== 'function') {
      status.textContent = 'A integração está temporariamente indisponível.';
      return;
    }
    const googleState = !google && googleInventory() && !window.VinciCasaServidor?.ativo?.()
      ? window.VinciGoogleHouseBridge.getState() : null;
    const current = ++revision;
    const valid = () => revision === current && session() === owner;
    for (const control of actions.children) control.disabled = true;
    status.textContent = 'Aguardando autorização.';
    try {
      const result = await start();
      if (!valid()) return;
      if (result?.cancelled) {
        status.textContent = 'Autorização cancelada. Você pode tentar de novo.';
        return;
      }
      if (google && !googleInventory()) {
        if (window.VinciCasaServidor?.ativo?.()) {
          await window.VinciGoogleExtra?.listar?.();
          if (window.VinciGoogleHouseAllowed?.() === true) await window.VinciGoogleHouseBridge.refresh();
        } else if (window.VinciGoogleHouseAllowed?.() === true) {
          await window.VinciGoogleHouseBridge.refresh();
        }
      }
      if (!valid()) return;
      if (!google && amazonInventory() && await window.VinciCasaServidor?.checar?.()) {
        if (!valid()) return;
        if (googleState && !await window.VinciGoogleExtra.adotar(googleState)) {
          throw new Error('Não foi possível confirmar o vínculo do Google.');
        }
        if (!valid()) return;
        await window.VinciGoogleHouseConnect();
      }
      if (!valid()) return;
      if (!(google ? googleInventory() : amazonInventory())) {
        status.textContent = 'A integração ainda não confirmou a casa e seu inventário.';
        return;
      }
      show(google ? 'googleInventory' : 'amazonInventory');
    } catch {
      if (valid()) status.textContent = 'Não foi possível concluir a autorização.';
    } finally {
      if (valid()) for (const control of actions.children) control.disabled = false;
    }
  }

  function showInventory(view, inventory) {
    const groups = new Map();
    for (const device of inventory.dispositivos) {
      if (!device?.nome) continue;
      const room = device.comodo || device.ambiente || device.roomName || 'Sem cômodo';
      if (!groups.has(room)) groups.set(room, []);
      groups.get(room).push(device.nome);
    }
    if (inventory.casa) view.append(element('h2', inventory.casa));
    const content = element('section', '', 'fx-inventory');
    function group(label, names) {
      const list = element('ul');
      for (const name of names) list.append(element('li', name));
      if (list.childElementCount) content.append(element('h3', label), list);
    }
    for (const [room, devices] of groups) group(room, devices);
    group('Cenas', (Array.isArray(inventory.cenas) ? inventory.cenas : [])
      .map(scene => typeof scene === 'string' ? scene : scene?.nome).filter(Boolean));
    if (!content.childElementCount) content.append(element('p', 'Nenhum aparelho ou cena foi recebido.'));
    view.append(content);
  }

  function element(tag, text, className) {
    const item = document.createElement(tag);
    item.className = className || '';
    if (text) item.textContent = text;
    return item;
  }

  function button(text, action, className) {
    const node = element('button', text, className);
    node.type = 'button';
    node.onclick = action;
    return node;
  }

  function close() {
    revision++;
    sheet?.remove();
    sheet = null;
    owner = null;
    name = '';
    retryGoogle = false;
    const callback = resume;
    resume = null;
    callback?.();
  }

  function show(step = 'welcome') {
    if (!session() || session() !== owner) { close(); return; }
    if (!sheet) {
      sheet = element('section', '', 'fx-beta-setup');
      sheet.id = 'ledaBetaOnboarding';
      sheet.setAttribute('aria-label', 'Preparar casa na Leda');
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      const styles = element('style');
      styles.textContent = `
        .fx-beta-setup{position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;overflow:auto;background:#1b120d;color:#fff3e5;padding:max(16px,env(safe-area-inset-top),var(--leda-safe-top,0px)) max(18px,env(safe-area-inset-right),var(--leda-safe-right,0px)) max(16px,env(safe-area-inset-bottom),var(--leda-safe-bottom,0px)) max(18px,env(safe-area-inset-left),var(--leda-safe-left,0px));font:400 16px/1.45 system-ui}
        .fx-beta-setup>article{width:min(100%,760px);flex:none;margin-block:auto;padding:clamp(20px,4vw,42px);display:grid;gap:16px;border:1px solid #654224;border-radius:19px;background:#2d1c12;box-sizing:border-box}
        .fx-beta-setup :is(h1,p,ul){margin:0}.fx-beta-setup h1{font-size:clamp(22px,4vw,32px);line-height:1.12}.fx-beta-setup ul{padding-inline-start:24px}
        .fx-beta-setup input[type=text]{border-color:#a8774f}.fx-beta-setup :is(button,input){min-height:44px;font:inherit;border:1px solid #815336;border-radius:10px;background:#382316;color:inherit;padding:8px 14px;box-sizing:border-box}.fx-beta-setup button:disabled{opacity:.55}.fx-beta-setup .primary{background:#df9658;color:#1a120e;border-color:#df9658;font-weight:650}.fx-beta-setup nav{display:flex;gap:10px;flex-wrap:wrap}.fx-beta-setup label{display:grid;gap:6px}.fx-beta-setup [role=status]{color:#efc69a}.fx-beta-setup progress{width:100%;height:4px;accent-color:#df9658}
        .fx-beta-setup nav>*{flex:1 1 150px}.fx-beta-setup h2,.fx-beta-setup h3{margin:0}
        @media (min-width:700px){.fx-beta-setup{font-size:20px}.fx-beta-setup button{min-height:52px}}
      `;
      sheet.append(styles, element('article'));
      document.body.append(sheet);
    }
    const view = sheet.querySelector('article');
    const [heading, detail] = steps[step];
    sheet.scrollTop = 0;
    view.replaceChildren(element('h1', heading), element('p', detail));
    view.dataset.step = step;
    const status = element('p');
    status.setAttribute('role', 'status');
    const actions = element('nav');
    if (step === 'welcome') {
      actions.append(button('Começar', () => show('name'), 'primary'));
    } else if (step === 'name') {
      const label = element('label', 'Nome');
      const input = element('input');
      input.type = 'text';
      input.autocomplete = 'given-name';
      input.maxLength = 60;
      input.value = name;
      const forward = button('Continuar', () => show(googleInventory() ? 'googleInventory' : 'google'), 'primary');
      forward.disabled = !name;
      input.oninput = () => { name = input.value.trim(); forward.disabled = !name; };
      label.append(input);
      view.append(label);
      actions.append(forward, button('Voltar', () => show('welcome')));
    } else if (step === 'google' || step === 'googleAgain') {
      actions.append(button('Conectar ao Google', () => {
        retryGoogle = step === 'googleAgain';
        return connect('Google', actions, status);
      }, 'primary'));
      actions.append(button(step === 'google' ? 'Não uso Google' : 'Agora não',
        () => show(step === 'google' ? nextAfterGoogle() : 'complete')));
    } else if (step === 'amazon') {
      if (!amazonConnector()) { show('complete'); return; }
      actions.append(button('Conectar à Amazon', () => connect('Amazon', actions, status), 'primary'));
      actions.append(button('Agora não', () => show(googleInventory() ? 'complete' : 'googleAgain')));
    } else if (step === 'googleInventory' || step === 'amazonInventory') {
      const google = step === 'googleInventory';
      const inventory = google ? googleInventory() : amazonInventory();
      if (!inventory) { show(google ? 'google' : 'amazon'); return; }
      showInventory(view, inventory);
      actions.append(button('Continuar', () => show(google ? nextAfterGoogle() : nextAfterAmazon()), 'primary'));
    } else if (step === 'complete') {
      const google = googleInventory();
      const amazon = amazonInventory();
      if (google || amazon) {
        const summary = element('div', '', 'fx-inventory');
        for (const [provider, inventory] of [['Google', google], ['Amazon', amazon]]) {
          if (!inventory) continue;
          summary.append(element('h2', provider+' ✓'));
          showInventory(summary, inventory);
        }
        view.append(summary);
      }
      if (!google && !amazon) {
        view.querySelector('h1').textContent = 'Conecte sua casa quando quiser';
        view.querySelector('h1 + p').textContent = 'Você pode voltar a esta configuração depois.';
      }
      actions.append(button(google || amazon ? 'Abrir minha casa' : 'Concluir', () => {
        if (session() !== owner) { close(); return; }
        if (google || amazon) localStorage.setItem(done, '1');
        close();
        if (google || amazon) document.querySelector('[data-tab-target=rooms]')?.click();
      }, 'primary'));
    }
    view.append(status, actions);
  }

  function open(callback, step = 'welcome', force = false) {
    if (sheet && owner !== session()) close();
    if (!session() || (!force && localStorage.getItem(done) &&
                       (googleInventory() || amazonInventory()))) {
      callback?.();
      return;
    }
    if (typeof callback === 'function') resume = callback;
    if (!sheet) { owner = session(); show(step); }
  }

  Object.defineProperty(window, 'VinciOnboarding', {
    configurable: true,
    get: () => original,
    set(value) {
      if (!value || typeof value.iniciar !== 'function') { original = value; return; }
      const start = value.iniciar.bind(value);
      original = {
        ...value,
        iniciar(options) { session = options?.sessao || session; start(options); },
        talvezAbrir(callback) { open(callback); },
        depoisDoLogin(callback) { open(callback); },
        abrir() { open(null, 'welcome', true); },
        abrirCasa() { open(null, 'welcome', true); },
        limpar() { localStorage.removeItem(done); close(); }
      };
    }
  });
})();
