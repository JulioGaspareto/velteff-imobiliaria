const service = require('../services/contatos.service');
const { lerSoLetras, lerEmail, lerTelefone, lerTexto } = require('../utils/validacao');

async function criar(req, res, next) {
  try {
    const corpo = req.body || {};
    const erros = [];

    const nome = lerSoLetras(corpo, 'nome', 'nome', { min: 2, max: 100 }, erros);
    const email = lerEmail(corpo, 'email', erros);
    const telefone = lerTelefone(corpo, 'telefone', { obrigatorio: false }, erros);
    const mensagem = lerTexto(corpo, 'mensagem', 'mensagem', { min: 5, max: 1000, obrigatorio: true }, erros);
    let imovelId = null;

    if (corpo.imovelId !== undefined && corpo.imovelId !== null && corpo.imovelId !== '') {
      const id = Number(corpo.imovelId);
      if (!Number.isInteger(id) || id <= 0) {
        erros.push('imovelId inválido');
      } else {
        imovelId = id;
      }
    }

    if (erros.length > 0) {
      return res.status(400).json({ erro: 'Dados inválidos', detalhes: erros });
    }

    const criado = await service.criar({ nome, email, telefone, mensagem, imovelId });

    res.status(201).json({
      mensagem: 'Mensagem enviada com sucesso',
      id: criado.id,
      criado_em: criado.criado_em,
    });
  } catch (erro) {
    if (erro.code === '23503') {
      return res.status(400).json({ erro: 'Imóvel informado não existe' });
    }
    next(erro);
  }
}

module.exports = { criar };
