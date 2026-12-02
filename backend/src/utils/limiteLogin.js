const MAXIMO_FALHAS = 5;
const JANELA_MS = 15 * 60 * 1000;

const falhasPorChave = new Map();

function falhasRecentes(chave, agora) {
  const lista = (falhasPorChave.get(chave) || []).filter((momento) => agora - momento < JANELA_MS);
  if (lista.length === 0) falhasPorChave.delete(chave);
  else falhasPorChave.set(chave, lista);
  return lista;
}

function segundosBloqueado(chave, agora = Date.now()) {
  const lista = falhasRecentes(chave, agora);
  if (lista.length < MAXIMO_FALHAS) return 0;
  return Math.ceil((lista[0] + JANELA_MS - agora) / 1000);
}

function registrarFalha(chave, agora = Date.now()) {
  const lista = falhasRecentes(chave, agora);
  lista.push(agora);
  falhasPorChave.set(chave, lista);
}

function limpar(chave) {
  falhasPorChave.delete(chave);
}

module.exports = { segundosBloqueado, registrarFalha, limpar };
