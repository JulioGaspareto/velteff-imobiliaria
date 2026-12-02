const jwt = require('jsonwebtoken');
const config = require('../config/jwt');

function autenticar(req, res, next) {
  const cabecalho = req.get('Authorization') || '';
  const [esquema, token] = cabecalho.split(' ');

  if (esquema !== 'Bearer' || !token) {
    return res.status(401).json({ erro: 'Faça login para continuar' });
  }

  try {
    const dados = jwt.verify(token, config.segredo, { algorithms: [config.algoritmo] });
    const id = Number(dados.sub);
    if (!Number.isInteger(id) || id <= 0) throw new Error('token sem usuário');
    req.usuario = { id, papel: dados.papel };
    next();
  } catch {
    return res.status(401).json({ erro: 'Sessão expirada ou inválida. Faça login novamente.' });
  }
}

module.exports = autenticar;
