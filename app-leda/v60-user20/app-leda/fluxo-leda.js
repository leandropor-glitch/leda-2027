(function (host) {
  'use strict';

  const identifier = /^[a-z0-9][a-z0-9._-]{0,63}@user20$/;
  const googleAccount = /^gh4_[a-f0-9]{64}$/;
  const confirmed = values => typeof values === 'string' && values.trim() === values && values.length > 0;

  function sameBinding(binding, google) {
    return Boolean(binding && google && binding.accountId === google.accountId &&
      confirmed(binding.structureId) && binding.structureId === google.structureId && !binding.structureId.startsWith('ponte:'));
  }

  async function resolve(getSession, resolver) {
    const session = getSession();
    if (!session || typeof resolver !== 'function') throw Error('A vinculação da casa 20 ainda não está disponível.');
    const binding = await resolver();
    if (getSession() !== session) throw Error('A sessão mudou. Conecte sua casa novamente.');
    if (!binding || !identifier.test(binding.user20 || '') || !confirmed(binding.casaId) ||
        !googleAccount.test(binding.accountId || '') || !sameBinding(binding, binding) ||
        !Array.isArray(binding.cenas)) {
      throw Error('Não foi possível confirmar sua casa 20.');
    }
    return binding;
  }

  function catalogo(binding, inventory) {
    if (!sameBinding(binding, inventory)) throw Error('A casa selecionada não pertence a este usuário.');
    const devices = new Map();
    for (const device of inventory.dispositivos) {
      if (!confirmed(device?.id) || !confirmed(device.nome)) continue;
      devices.set(device.id, devices.has(device.id) ? null : device);
    }

    const ids = new Set();
    const duplicates = new Set();
    for (const scene of binding.cenas) {
      if (ids.has(scene?.id)) duplicates.add(scene.id);
      ids.add(scene?.id);
    }
    const cenas = [];
    for (const scene of binding.cenas) {
      if (!scene || scene.casaId !== binding.casaId || !confirmed(scene.id) || duplicates.has(scene.id) ||
          !confirmed(scene.nome) || !Array.isArray(scene.acoes) || scene.acoes.length === 0) continue;
      if (!scene.acoes.every(action => action && devices.get(action.id)?.liga_desliga === true && typeof action.ligar === 'boolean')) continue;
      cenas.push({
        id: 'user20:' + scene.id,
        nome: scene.nome,
        executavel: true,
        importada: true,
        vinciSceneId: scene.id,
        acoes: scene.acoes.map(action => ({ id: action.id, ligar: action.ligar })),
      });
    }
    return { ...inventory, dispositivos: [...devices.values()].filter(Boolean), cenas, user20: binding.user20, casaId: binding.casaId };
  }

  const api = Object.freeze({ resolve, sameBinding, catalogo });
  if (host) host.VinciLedaFluxo = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window === 'object' ? window : null);
