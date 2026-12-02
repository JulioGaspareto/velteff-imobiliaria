const service = require('../services/imoveis.service');
const { detectarTipoImagem, salvarImagens, apagarImagens } = require('../utils/arquivos');
const { limiteAnuncioCliente } = require('../utils/limitador');
const {
  FINALIDADES,
  TIPOS,
  lerTexto,
  lerSoLetras,
  lerOpcao,
  lerDecimal,
  lerInteiro,
} = require('../utils/validacao');

const CAMPOS_NUMERICOS = ['precoMin', 'precoMax', 'quartos', 'banheiros', 'vagas'];

function lerFiltroTexto(valor, nome, erros) {
  if (valor === undefined || valor === '') return undefined;
  if (typeof valor !== 'string' || valor.trim().length > 80) {
    erros.push(`${nome} inválido`);
    return undefined;
  }
  return valor.trim();
}

function lerFiltroNumero(valor, nome, erros) {
  if (valor === undefined || valor === '') return undefined;
  const numero = Number(valor);
  if (typeof valor !== 'string' || !Number.isFinite(numero) || numero < 0) {
    erros.push(`${nome} deve ser um número maior ou igual a zero`);
    return undefined;
  }
  return numero;
}

async function listar(req, res, next) {
  try {
    const erros = [];
    const filtros = {};
    const { finalidade, tipo, cidade, bairro } = req.query;

    if (finalidade !== undefined && finalidade !== '') {
      if (!FINALIDADES.includes(finalidade)) erros.push('finalidade deve ser aluguel ou venda');
      else filtros.finalidade = finalidade;
    }

    if (tipo !== undefined && tipo !== '') {
      if (!TIPOS.includes(tipo)) erros.push(`tipo deve ser um destes: ${TIPOS.join(', ')}`);
      else filtros.tipo = tipo;
    }

    filtros.cidade = lerFiltroTexto(cidade, 'cidade', erros);
    filtros.bairro = lerFiltroTexto(bairro, 'bairro', erros);

    for (const campo of CAMPOS_NUMERICOS) {
      filtros[campo] = lerFiltroNumero(req.query[campo], campo, erros);
    }

    if (
      filtros.precoMin !== undefined &&
      filtros.precoMax !== undefined &&
      filtros.precoMin > filtros.precoMax
    ) {
      erros.push('precoMin não pode ser maior que precoMax');
    }

    if (erros.length > 0) {
      return res.status(400).json({ erro: 'Filtros inválidos', detalhes: erros });
    }

    const imoveis = await service.listar(filtros);
    res.json(imoveis);
  } catch (erro) {
    next(erro);
  }
}

async function buscarPorId(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: 'Identificador de imóvel inválido' });
    }

    const imovel = await service.buscarPorId(id);

    if (!imovel) {
      return res.status(404).json({ erro: 'Imóvel não encontrado' });
    }

    res.json(imovel);
  } catch (erro) {
    next(erro);
  }
}

function validarImovel(corpo, erros) {
  return {
    titulo: lerTexto(corpo, 'titulo', 'título', { min: 5, max: 60, obrigatorio: true }, erros),
    finalidade: lerOpcao(corpo, 'finalidade', 'finalidade', FINALIDADES, erros),
    tipo: lerOpcao(corpo, 'tipo', 'tipo', TIPOS, erros),
    preco: lerDecimal(corpo, 'preco', 'preço', { maximo: 9999999999.99, obrigatorio: true }, erros),
    bairro: lerSoLetras(corpo, 'bairro', 'bairro', { max: 80 }, erros),
    cidade: lerSoLetras(corpo, 'cidade', 'cidade', { max: 80 }, erros),
    quartos: lerInteiro(corpo, 'quartos', 'quartos', { maximo: 50, padrao: 0 }, erros),
    banheiros: lerInteiro(corpo, 'banheiros', 'banheiros', { maximo: 50, padrao: 0 }, erros),
    vagas: lerInteiro(corpo, 'vagas', 'vagas', { maximo: 50, padrao: 0 }, erros),
    area: lerDecimal(corpo, 'area', 'área', { maximo: 999999.99 }, erros),
    descricao: lerTexto(corpo, 'descricao', 'descrição', { min: 1, max: 1000 }, erros),
    corretorId: lerInteiro(corpo, 'corretorId', 'corretor', { minimo: 1, maximo: 2147483647 }, erros),
  };
}

function validarFotos(arquivos, erros) {
  if (arquivos.length === 0) {
    erros.push('envie pelo menos 1 foto do imóvel');
    return [];
  }

  return arquivos.map((arquivo, indice) => {
    const extensao = detectarTipoImagem(arquivo.buffer);
    if (!extensao) erros.push(`a foto ${indice + 1} não é uma imagem JPG, PNG ou WebP válida`);
    return { buffer: arquivo.buffer, extensao };
  });
}

async function criar(req, res, next) {
  let salvos = [];

  try {
    const erros = [];
    const dados = validarImovel(req.body || {}, erros);
    if (req.usuario.papel === 'cliente' && dados.corretorId === null && !erros.some((e) => e.startsWith('corretor'))) {
      erros.push('escolha o corretor que vai cuidar do seu imóvel');
    }
    if (dados.corretorId !== null && !(await service.corretorAtivo(dados.corretorId))) {
      erros.push('corretor informado não existe ou não está ativo');
    }
    const fotos = validarFotos(req.files || [], erros);

    if (erros.length > 0) {
      return res.status(400).json({ erro: 'Dados inválidos', detalhes: erros });
    }

    salvos = await salvarImagens(fotos);
    const urls = salvos.map((nome) => `/uploads/${nome}`);
    const criado = await service.criar(dados, urls, req.usuario.id);
    if (req.usuario.papel === 'cliente') limiteAnuncioCliente.registrar(`usuario:${req.usuario.id}`);

    res.status(201).location(`/api/imoveis/${criado.id}`).json(criado);
  } catch (erro) {
    await apagarImagens(salvos);
    if (erro.code === '23503') {
      return res.status(400).json({ erro: 'Corretor informado não existe' });
    }
    next(erro);
  }
}

function limitarCliente(req, res, next) {
  if (req.usuario.papel !== 'cliente') return next();
  const espera = limiteAnuncioCliente.segundosBloqueado(`usuario:${req.usuario.id}`);
  if (espera === 0) return next();
  res.set('Retry-After', String(espera));
  return res.status(429).json({
    erro: `Você atingiu o limite de anúncios por hora. Tente novamente em ${Math.ceil(espera / 60)} minuto(s).`,
  });
}

module.exports = { listar, buscarPorId, criar, limitarCliente };
