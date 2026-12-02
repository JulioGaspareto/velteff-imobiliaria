const jwt = require('jsonwebtoken');
const service = require('../services/auth.service');
const { gerarHash, conferirSenha } = require('../utils/senha');
const { limiteLogin, limiteCadastro, limiteTrocaSenha } = require('../utils/limitador');
const { lerEmail, lerSoLetras, lerTelefone } = require('../utils/validacao');
const config = require('../config/jwt');

let hashFalso;

async function compararComHashFalso(senha) {
  hashFalso ??= gerarHash('senha-que-nao-existe-em-nenhum-usuario');
  await conferirSenha(senha, await hashFalso);
}

function responderBloqueio(res, espera, acao) {
  res.set('Retry-After', String(espera));
  return res.status(429).json({
    erro: `Muitas tentativas de ${acao}. Tente novamente em ${Math.ceil(espera / 60)} minuto(s).`,
  });
}

function emitirSessao(usuario) {
  const token = jwt.sign({ papel: usuario.papel }, config.segredo, {
    algorithm: config.algoritmo,
    expiresIn: config.expiraEm,
    subject: String(usuario.id),
  });
  const { exp } = jwt.decode(token);

  return {
    token,
    expira_em: new Date(exp * 1000).toISOString(),
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      telefone: usuario.telefone,
      papel: usuario.papel,
    },
  };
}

async function login(req, res, next) {
  try {
    const chave = req.ip;
    const espera = limiteLogin.segundosBloqueado(chave);
    if (espera > 0) return responderBloqueio(res, espera, 'login');

    const corpo = req.body || {};
    const erros = [];
    const email = lerEmail(corpo, 'email', erros);
    const senha = typeof corpo.senha === 'string' ? corpo.senha : '';

    if (senha.length === 0 || senha.length > 200) erros.push('senha é obrigatória');

    if (erros.length > 0) {
      return res.status(400).json({ erro: 'Dados inválidos', detalhes: erros });
    }

    const usuario = await service.buscarPorEmail(email);
    let senhaCorreta = false;

    if (usuario) senhaCorreta = await conferirSenha(senha, usuario.senha_hash);
    else await compararComHashFalso(senha);

    if (!senhaCorreta) {
      limiteLogin.registrar(chave);
      return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
    }

    limiteLogin.limpar(chave);
    res.json(emitirSessao(usuario));
  } catch (erro) {
    next(erro);
  }
}

async function cadastro(req, res, next) {
  try {
    const chave = req.ip;
    const espera = limiteCadastro.segundosBloqueado(chave);
    if (espera > 0) return responderBloqueio(res, espera, 'cadastro');

    const corpo = req.body || {};
    const erros = [];
    const nome = lerSoLetras(corpo, 'nome', 'nome', { min: 2, max: 100 }, erros);
    const email = lerEmail(corpo, 'email', erros);
    const telefone = lerTelefone(corpo, 'telefone', { obrigatorio: true }, erros);
    const senha = typeof corpo.senha === 'string' ? corpo.senha : '';
    const confirmacao = typeof corpo.confirmarSenha === 'string' ? corpo.confirmarSenha : '';

    if (senha.length < 8 || senha.length > 200) erros.push('a senha deve ter pelo menos 8 caracteres');
    else if (senha !== confirmacao) erros.push('as senhas não conferem');

    if (erros.length > 0) {
      return res.status(400).json({ erro: 'Dados inválidos', detalhes: erros });
    }

    limiteCadastro.registrar(chave);

    const usuario = await service.criar({
      nome,
      email,
      telefone,
      senhaHash: await gerarHash(senha),
      papel: 'cliente',
    });

    res.status(201).json(emitirSessao(usuario));
  } catch (erro) {
    if (erro.code === '23505') {
      return res.status(409).json({ erro: 'Já existe uma conta com esse e-mail. Tente entrar.' });
    }
    next(erro);
  }
}

async function eu(req, res, next) {
  try {
    const usuario = await service.buscarPorId(req.usuario.id);
    if (!usuario) return res.status(401).json({ erro: 'Usuário não encontrado ou inativo' });
    res.json(usuario);
  } catch (erro) {
    next(erro);
  }
}

async function atualizarPerfil(req, res, next) {
  try {
    const corpo = req.body || {};
    const erros = [];
    const nome = lerSoLetras(corpo, 'nome', 'nome', { min: 2, max: 100 }, erros);
    const telefone = lerTelefone(corpo, 'telefone', { obrigatorio: false }, erros);

    if (erros.length > 0) {
      return res.status(400).json({ erro: 'Dados inválidos', detalhes: erros });
    }

    const usuario = await service.atualizarDados(req.usuario.id, { nome, telefone });
    if (!usuario) return res.status(401).json({ erro: 'Usuário não encontrado ou inativo' });

    res.json({ mensagem: 'Dados atualizados', usuario });
  } catch (erro) {
    next(erro);
  }
}

async function alterarSenha(req, res, next) {
  try {
    const chave = `usuario:${req.usuario.id}`;
    const espera = limiteTrocaSenha.segundosBloqueado(chave);
    if (espera > 0) return responderBloqueio(res, espera, 'troca de senha');

    const corpo = req.body || {};
    const senhaAtual = typeof corpo.senhaAtual === 'string' ? corpo.senhaAtual : '';
    const novaSenha = typeof corpo.novaSenha === 'string' ? corpo.novaSenha : '';
    const confirmacao = typeof corpo.confirmarSenha === 'string' ? corpo.confirmarSenha : '';
    const erros = [];

    if (senhaAtual.length === 0 || senhaAtual.length > 200) erros.push('informe a senha atual');
    if (novaSenha.length < 8 || novaSenha.length > 200) erros.push('a nova senha deve ter pelo menos 8 caracteres');
    else if (novaSenha !== confirmacao) erros.push('as senhas não conferem');
    else if (novaSenha === senhaAtual) erros.push('a nova senha deve ser diferente da atual');

    if (erros.length > 0) {
      return res.status(400).json({ erro: 'Dados inválidos', detalhes: erros });
    }

    const hashAtual = await service.buscarHashPorId(req.usuario.id);
    if (!hashAtual) return res.status(401).json({ erro: 'Usuário não encontrado ou inativo' });

    if (!(await conferirSenha(senhaAtual, hashAtual))) {
      limiteTrocaSenha.registrar(chave);
      return res.status(400).json({ erro: 'A senha atual está incorreta' });
    }

    limiteTrocaSenha.limpar(chave);
    await service.atualizarSenha(req.usuario.id, await gerarHash(novaSenha));
    res.json({ mensagem: 'Senha alterada com sucesso' });
  } catch (erro) {
    next(erro);
  }
}

module.exports = { login, cadastro, eu, atualizarPerfil, alterarSenha };
