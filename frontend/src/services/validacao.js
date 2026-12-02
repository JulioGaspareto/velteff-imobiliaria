export const LIMITES = {
  titulo: { min: 5, max: 60 },
  local: { min: 2, max: 80 },
  nome: { min: 2, max: 100 },
  descricao: 1000,
}

const SO_LETRAS = /^\p{L}+(?:[ '’-]\p{L}+)*$/u

export const semNumeros = (valor) => valor.replace(/\d/g, '')

export function valorLimitado(campo) {
  const max = campo.maxLength
  return max > 0 ? campo.value.slice(0, max) : campo.value
}

export function erroSoLetras(valor, rotulo, { min, max }) {
  const v = valor.trim().replace(/\s+/g, ' ')
  if (v.length < min || v.length > max) return `${rotulo} deve ter entre ${min} e ${max} caracteres.`
  if (!SO_LETRAS.test(v)) return `${rotulo} deve conter apenas letras.`
  return ''
}

export function erroTitulo(valor) {
  const v = valor.trim()
  const { min, max } = LIMITES.titulo
  if (v.length < min || v.length > max) return `O título deve ter entre ${min} e ${max} caracteres.`
  return ''
}
