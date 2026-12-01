const FINALIDADES = ['aluguel', 'venda'];
const TIPOS = ['apartamento', 'casa', 'cobertura', 'terreno', 'comercial'];
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_SO_LETRAS = /^\p{L}+(?:[ '’-]\p{L}+)*$/u;

function vazio(valor) {
  return valor === undefined || valor === null || valor === '';
}

function texto(valor) {
  return typeof valor === 'string' ? valor.trim().replace(/\s+/g, ' ') : '';
}

function lerTexto(corpo, campo, rotulo, { min = 0, max, obrigatorio = false }, erros) {
  const valor = texto(corpo[campo]);
  if (valor === '') {
    if (obrigatorio) erros.push(`${rotulo} é obrigatório`);
    return null;
  }
  if (valor.length < min || valor.length > max) {
    erros.push(`${rotulo} deve ter entre ${min} e ${max} caracteres`);
    return null;
  }
  return valor;
}

function lerSoLetras(corpo, campo, rotulo, { min = 2, max, obrigatorio = true }, erros) {
  const valor = lerTexto(corpo, campo, rotulo, { min, max, obrigatorio }, erros);
  if (valor === null) return null;
  if (!REGEX_SO_LETRAS.test(valor)) {
    erros.push(`${rotulo} deve conter apenas letras`);
    return null;
  }
  return valor;
}

function lerOpcao(corpo, campo, rotulo, opcoes, erros) {
  const valor = texto(corpo[campo]);
  if (!opcoes.includes(valor)) {
    erros.push(`${rotulo} deve ser um destes: ${opcoes.join(', ')}`);
    return null;
  }
  return valor;
}

function lerDecimal(corpo, campo, rotulo, { maximo, obrigatorio = false }, erros) {
  const bruto = corpo[campo];
  if (vazio(bruto)) {
    if (obrigatorio) erros.push(`${rotulo} é obrigatório`);
    return null;
  }
  const numero = Number(bruto);
  if (!Number.isFinite(numero) || numero <= 0 || numero > maximo) {
    erros.push(`${rotulo} deve ser um número maior que zero e até ${maximo}`);
    return null;
  }
  return Math.round(numero * 100) / 100;
}

function lerInteiro(corpo, campo, rotulo, { minimo = 0, maximo, padrao = null }, erros) {
  const bruto = corpo[campo];
  if (vazio(bruto)) return padrao;
  const numero = Number(bruto);
  if (!Number.isInteger(numero) || numero < minimo || numero > maximo) {
    erros.push(`${rotulo} deve ser um número inteiro entre ${minimo} e ${maximo}`);
    return null;
  }
  return numero;
}

function lerEmail(corpo, campo, erros) {
  const valor = texto(corpo[campo]).toLowerCase();
  if (!REGEX_EMAIL.test(valor) || valor.length > 150) {
    erros.push('e-mail inválido');
    return null;
  }
  return valor;
}

function lerTelefone(corpo, campo, { obrigatorio }, erros) {
  const bruto = corpo[campo];
  if (vazio(bruto)) {
    if (obrigatorio) erros.push('telefone é obrigatório');
    return null;
  }
  const valor = texto(bruto);
  const digitos = valor.replace(/\D/g, '');
  if (digitos.length < 10 || digitos.length > 11 || valor.length > 20) {
    erros.push('telefone deve ter 10 ou 11 dígitos');
    return null;
  }
  return valor;
}

module.exports = {
  FINALIDADES,
  TIPOS,
  REGEX_SO_LETRAS,
  texto,
  lerTexto,
  lerSoLetras,
  lerOpcao,
  lerDecimal,
  lerInteiro,
  lerEmail,
  lerTelefone,
};
