const multer = require('multer');

const MAXIMO_FOTOS = 10;
const TAMANHO_MAXIMO = 5 * 1024 * 1024;
const TIPOS_ACEITOS = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: TAMANHO_MAXIMO,
    files: MAXIMO_FOTOS,
    fields: 20,
    fieldSize: 8 * 1024,
    parts: 30,
  },
  fileFilter(req, arquivo, aceitar) {
    if (arquivo.fieldname !== 'fotos') {
      return aceitar(new multer.MulterError('LIMIT_UNEXPECTED_FILE', arquivo.fieldname));
    }
    if (!TIPOS_ACEITOS.includes(arquivo.mimetype)) {
      const erro = new Error('Envie apenas fotos JPG, PNG ou WebP');
      erro.status = 400;
      return aceitar(erro);
    }
    aceitar(null, true);
  },
}).array('fotos', MAXIMO_FOTOS);

const MENSAGENS = {
  LIMIT_FILE_SIZE: 'Cada foto pode ter no máximo 5 MB',
  LIMIT_FILE_COUNT: `Envie no máximo ${MAXIMO_FOTOS} fotos`,
  LIMIT_UNEXPECTED_FILE: `Envie as fotos no campo "fotos", no máximo ${MAXIMO_FOTOS}`,
  LIMIT_FIELD_VALUE: 'Algum campo de texto está grande demais',
  LIMIT_FIELD_COUNT: 'Campos demais no formulário',
  LIMIT_PART_COUNT: 'Campos demais no formulário',
};

function uploadFotos(req, res, next) {
  upload(req, res, (erro) => {
    if (!erro) return next();
    if (erro instanceof multer.MulterError) {
      return res.status(400).json({ erro: MENSAGENS[erro.code] || 'Envio de arquivos inválido' });
    }
    if (erro.status === 400) return res.status(400).json({ erro: erro.message });
    next(erro);
  });
}

module.exports = uploadFotos;
