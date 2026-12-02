function criarLimitador({ maximo, janelaMs }) {
  const eventosPorChave = new Map();

  function recentes(chave, agora) {
    const lista = (eventosPorChave.get(chave) || []).filter((momento) => agora - momento < janelaMs);
    if (lista.length === 0) eventosPorChave.delete(chave);
    else eventosPorChave.set(chave, lista);
    return lista;
  }

  function segundosBloqueado(chave, agora = Date.now()) {
    const lista = recentes(chave, agora);
    if (lista.length < maximo) return 0;
    return Math.ceil((lista[0] + janelaMs - agora) / 1000);
  }

  function registrar(chave, agora = Date.now()) {
    const lista = recentes(chave, agora);
    lista.push(agora);
    eventosPorChave.set(chave, lista);
  }

  function limpar(chave) {
    eventosPorChave.delete(chave);
  }

  return { segundosBloqueado, registrar, limpar };
}

const limiteLogin = criarLimitador({ maximo: 5, janelaMs: 15 * 60 * 1000 });
const limiteCadastro = criarLimitador({ maximo: 5, janelaMs: 60 * 60 * 1000 });

const limiteAnuncioCliente = criarLimitador({ maximo: 5, janelaMs: 60 * 60 * 1000 });
const limiteTrocaSenha = criarLimitador({ maximo: 5, janelaMs: 15 * 60 * 1000 });

module.exports = { criarLimitador, limiteLogin, limiteCadastro, limiteTrocaSenha, limiteAnuncioCliente };
