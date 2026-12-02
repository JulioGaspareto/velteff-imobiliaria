require('dotenv').config();
const fs = require('fs');
const app = require('./app');
const pool = require('./config/db');
const jwtConfig = require('./config/jwt');
const { PASTA_UPLOADS } = require('./utils/arquivos');

const porta = process.env.PORT || 3000;

if (!jwtConfig.configuracaoValida()) {
  console.error('JWT_SECRET ausente ou com menos de 32 caracteres no .env. O servidor não vai subir sem ele.');
  process.exit(1);
}

fs.mkdirSync(PASTA_UPLOADS, { recursive: true });

pool
  .query('SELECT 1')
  .then(() => {
    app.listen(porta, () => {
      console.log(`API rodando em http://localhost:${porta}`);
    });
  })
  .catch((erro) => {
    console.error('Falha ao conectar no banco de dados:', erro.message);
    process.exit(1);
  });
