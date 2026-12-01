const pool = require('../config/db');

async function buscarPorEmail(email) {
  const { rows } = await pool.query(
    `
    SELECT id, nome, email, senha_hash, papel
    FROM usuarios
    WHERE LOWER(email) = LOWER($1) AND ativo = TRUE
    `,
    [email]
  );
  return rows[0] || null;
}

async function buscarPorId(id) {
  const { rows } = await pool.query(
    'SELECT id, nome, email, papel FROM usuarios WHERE id = $1 AND ativo = TRUE',
    [id]
  );
  return rows[0] || null;
}

async function criar({ nome, email, senhaHash, papel }) {
  const { rows } = await pool.query(
    `
    INSERT INTO usuarios (nome, email, senha_hash, papel)
    VALUES ($1, $2, $3, $4)
    RETURNING id, nome, email, papel
    `,
    [nome, email, senhaHash, papel]
  );
  return rows[0];
}

module.exports = { buscarPorEmail, buscarPorId, criar };
