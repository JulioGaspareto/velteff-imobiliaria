require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const pool = require('../src/config/db');

const PASTA = path.join(__dirname, '..', 'database');

async function principal() {
  if (!process.argv.includes('--sim')) {
    console.error('Este comando APAGA todas as tabelas do banco e cria tudo de novo, com os dados de exemplo.');
    console.error('Usuários, mensagens e ofertas que existirem hoje serão perdidos.');
    console.error('Para confirmar, rode: npm run recriar-banco -- --sim');
    process.exitCode = 1;
    return;
  }

  const cliente = await pool.connect();
  try {
    await cliente.query('BEGIN');
    await cliente.query(fs.readFileSync(path.join(PASTA, 'schema.sql'), 'utf8'));
    await cliente.query(fs.readFileSync(path.join(PASTA, 'seed.sql'), 'utf8'));
    await cliente.query('COMMIT');

    const { rows } = await cliente.query(`
      SELECT
        (SELECT count(*) FROM corretores) AS corretores,
        (SELECT count(*) FROM imoveis) AS imoveis,
        (SELECT count(*) FROM fotos_imovel) AS fotos,
        (SELECT count(*) FROM usuarios) AS usuarios
    `);
    const total = rows[0];
    console.log(`Banco recriado: ${total.corretores} corretores, ${total.imoveis} imóveis, ${total.fotos} fotos, ${total.usuarios} usuários.`);
    console.log('Agora crie o administrador: npm run criar-usuario -- "Nome Completo" email admin');
  } catch (erro) {
    await cliente.query('ROLLBACK').catch(() => {});
    console.error('Falha ao recriar o banco. Nada foi alterado.');
    console.error(erro.message);
    process.exitCode = 1;
  } finally {
    cliente.release();
  }
}

principal().finally(() => pool.end());
