"use strict";
const avatarSemAcao = () => {};
const avatarInativo = () => false;
// A Leda usa o áudio Gacrux do Gemini e o retrato local nesta versão.
window.Leda51Retrato = Object.freeze({
  abrir: async () => false, modo: () => 'voz', diagnostico: () => 'retrato estático',
  aceitouDesde: avatarInativo, falandoAgora: avatarInativo, falouDesde: avatarInativo, tocando: avatarInativo,
  desistir: avatarSemAcao, esconder: avatarSemAcao, falar: avatarSemAcao, fechar: avatarSemAcao,
  fim: avatarSemAcao, interromper: avatarSemAcao, liberarSom: avatarSemAcao,
  ouvir: avatarSemAcao, usar: avatarSemAcao
});
