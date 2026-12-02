require('dotenv').config();

const segredo = process.env.JWT_SECRET || '';
const expiraEm = process.env.JWT_EXPIRES_IN || '2h';

function configuracaoValida() {
  return segredo.length >= 32;
}

module.exports = { segredo, expiraEm, algoritmo: 'HS256', configuracaoValida };
