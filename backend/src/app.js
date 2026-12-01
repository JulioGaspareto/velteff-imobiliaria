const express = require('express');
const cors = require('cors');
const imoveisRoutes = require('./routes/imoveis.routes');
const corretoresRoutes = require('./routes/corretores.routes');
const contatosRoutes = require('./routes/contatos.routes');
const ofertasRoutes = require('./routes/ofertas.routes');
const authRoutes = require('./routes/auth.routes');
const { PASTA_UPLOADS } = require('./utils/arquivos');

const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));

app.use(
  '/uploads',
  express.static(PASTA_UPLOADS, {
    dotfiles: 'deny',
    index: false,
    fallthrough: false,
    setHeaders(res) {
      res.set('X-Content-Type-Options', 'nosniff');
      res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  })
);

app.get('/api/saude', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/imoveis', imoveisRoutes);
app.use('/api/corretores', corretoresRoutes);
app.use('/api/contatos', contatosRoutes);
app.use('/api/ofertas', ofertasRoutes);

app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

app.use((erro, req, res, next) => {
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido' });
  }
  if (erro.type === 'entity.too.large') {
    return res.status(413).json({ erro: 'Dados grandes demais' });
  }
  if ([403, 404].includes(erro.status) && req.path.startsWith('/uploads/')) {
    return res.status(404).json({ erro: 'Arquivo não encontrado' });
  }
  console.error(erro);
  res.status(500).json({ erro: 'Erro interno do servidor' });
});

module.exports = app;
