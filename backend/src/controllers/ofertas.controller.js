const service = require('../services/ofertas.service');
const {
  FINALIDADES,
  TIPOS,
  lerTexto,
  lerSoLetras,
  lerOpcao,
  lerDecimal,
  lerInteiro,
  lerEmail,
  lerTelefone,
} = require('../utils/validacao');

async function criar(req, res, next) {
  try {
    const corpo = req.body || {};
    const erros = [];

    const oferta = {
      nome: lerSoLetras(corpo, 'nome', 'nome', { min: 2, max: 100 }, erros),
      email: lerEmail(corpo, 'email', erros),
      telefone: lerTelefone(corpo, 'telefone', { obrigatorio: true }, erros),
      finalidade: lerOpcao(corpo, 'finalidade', 'finalidade', FINALIDADES, erros),
      tipo: lerOpcao(corpo, 'tipo', 'tipo', TIPOS, erros),
      bairro: lerSoLetras(corpo, 'bairro', 'bairro', { max: 80 }, erros),
      cidade: lerSoLetras(corpo, 'cidade', 'cidade', { max: 80 }, erros),
      valorPretendido: lerDecimal(corpo, 'valorPretendido', 'valor pretendido', { maximo: 9999999999.99 }, erros),
      area: lerDecimal(corpo, 'area', 'área', { maximo: 999999.99 }, erros),
      quartos: lerInteiro(corpo, 'quartos', 'quartos', { maximo: 50 }, erros),
      descricao: lerTexto(corpo, 'descricao', 'descrição', { min: 1, max: 1000 }, erros),
    };

    if (erros.length > 0) {
      return res.status(400).json({ erro: 'Dados inválidos', detalhes: erros });
    }

    const criada = await service.criar(oferta);

    res.status(201).json({
      mensagem: 'Oferta recebida! Um corretor vai entrar em contato para avaliar o imóvel.',
      id: criada.id,
      criado_em: criada.criado_em,
    });
  } catch (erro) {
    next(erro);
  }
}

async function listar(req, res, next) {
  try {
    res.json(await service.listar());
  } catch (erro) {
    next(erro);
  }
}

module.exports = { criar, listar };
