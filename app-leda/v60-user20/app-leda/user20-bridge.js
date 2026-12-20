(() => {
  'use strict';

  // The native handler independently checks the frame and the exact app URL.
  if (window.top !== window) return;

  async function resolve() {
    const bridge = window.webkit?.messageHandlers?.vinciResolveCasa20;
    if (typeof bridge?.postMessage !== 'function') {
      throw Error('A vinculação da casa 20 ainda não está disponível.');
    }
    try {
      return await bridge.postMessage({});
    } catch {
      throw Error('Não foi possível confirmar a casa 20 para esta sessão.');
    }
  }

  Object.defineProperty(window, 'VinciLedaUser20Catalogo', {
    value: Object.freeze({ resolve }),
  });
})();
