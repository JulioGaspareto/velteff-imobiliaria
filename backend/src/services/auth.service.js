const pool = require('../config/db');

async function buscarPorEmail(email) {
  const { rows } = await pool.query(
    `
    SELECT id, nome, email, telefone, senha_hash, papel
    FROM usuarios
    WHERE LOWER(email) = LOWER($1) AND ativo = TRUE
    `,
    [email]
  );
  return rows[0] || null;
}

async function buscarPorId(id) {
  const { rows } = await pool.query(
    'SELECT id, nome, email, telefone, papel FROM usuarios WHERE id = $1 AND ativo = TRUE',
    [id]
  );
  return rows[0] || null;
}

async function criar({ nome, email, telefone = null, senhaHash, papel }) {
  const { rows } = await pool.query(
    `
    INSERT INTO usuarios (nome, email, telefone, senha_hash, papel)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, nome, email, telefone, papel
    `,
    [nome, email, telefone, senhaHash, papel]
  );
  return rows[0];
}

async function buscarHashPorId(id) {
  const { rows } = await pool.query('SELECT senha_hash FROM usuarios WHERE id = $1 AND ativo = TRUE', [id]);
  return rows[0]?.senha_hash || null;
}

async function atualizarDados(id, { nome, telefone }) {
  const { rows } = await pool.query(
    `
    UPDATE usuarios SET nome = $2, telefone = $3
    WHERE id = $1 AND ativo = TRUE
    RETURNING id, nome, email, telefone, papel
    `,
    [id, nome, telefone]
  );
  return rows[0] || null;
}

async function atualizarSenha(id, senhaHash) {
  const { rowCount } = await pool.query(
    'UPDATE usuarios SET senha_hash = $2 WHERE id = $1 AND ativo = TRUE',
    [id, senhaHash]
  );
  return rowCount === 1;
}

module.exports = { buscarPorEmail, buscarPorId, criar, buscarHashPorId, atualizarDados, atualizarSenha };
