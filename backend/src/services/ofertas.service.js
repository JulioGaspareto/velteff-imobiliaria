const pool = require('../config/db');

async function criar(oferta) {
  const { rows } = await pool.query(
    `
    INSERT INTO ofertas_imovel (
      nome, email, telefone, finalidade, tipo, bairro, cidade,
      valor_pretendido, area, quartos, descricao
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
    RETURNING id, criado_em
    `,
    [
      oferta.nome,
      oferta.email,
      oferta.telefone,
      oferta.finalidade,
      oferta.tipo,
      oferta.bairro,
      oferta.cidade,
      oferta.valorPretendido,
      oferta.area,
      oferta.quartos,
      oferta.descricao,
    ]
  );
  return rows[0];
}

async function listar() {
  const { rows } = await pool.query(
    `
    SELECT
      id, nome, email, telefone, finalidade, tipo, bairro, cidade,
      valor_pretendido, area, quartos, descricao, status, criado_em
    FROM ofertas_imovel
    ORDER BY criado_em DESC, id DESC
    `
  );
  return rows;
}

module.exports = { criar, listar };
