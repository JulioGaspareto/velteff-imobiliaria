const jwt = require('jsonwebtoken');
const service = require('../services/auth.service');
const { gerarHash, conferirSenha } = require('../utils/senha');
const limite = require('../utils/limiteLogin');
const { lerEmail } = require('../utils/validacao');
const config = require('../config/jwt');

let hashFalso;

async function compararComHashFalso(senha) {
  hashFalso ??= gerarHash('senha-que-nao-existe-em-nenhum-usuario');
  await conferirSenha(senha, await hashFalso);
}

async function login(req, res, next) {
  try {
    const chave = req.ip;
    const espera = limite.segundosBloqueado(chave);

    if (espera > 0) {
      res.set('Retry-After', String(espera));
      return res.status(429).json({
        erro: `Muitas tentativas de login. Tente novamente em ${Math.ceil(espera / 60)} minuto(s).`,
      });
    }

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
      limite.registrarFalha(chave);
      return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
    }

    limite.limpar(chave);

    const token = jwt.sign({ papel: usuario.papel }, config.segredo, {
      algorithm: config.algoritmo,
      expiresIn: config.expiraEm,
      subject: String(usuario.id),
    });
    const { exp } = jwt.decode(token);

    res.json({
      token,
      expira_em: new Date(exp * 1000).toISOString(),
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, papel: usuario.papel },
    });
  } catch (erro) {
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

module.exports = { login, eu };
