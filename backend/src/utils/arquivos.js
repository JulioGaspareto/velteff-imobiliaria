const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');

const PASTA_UPLOADS = path.join(__dirname, '..', '..', 'uploads');

function detectarTipoImagem(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';

  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((byte, i) => buffer[i] === byte)) return 'png';

  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';

  return null;
}

async function salvarImagens(arquivos) {
  await fs.mkdir(PASTA_UPLOADS, { recursive: true });
  const salvos = [];

  try {
    for (const arquivo of arquivos) {
      const nome = `${crypto.randomUUID()}.${arquivo.extensao}`;
      await fs.writeFile(path.join(PASTA_UPLOADS, nome), arquivo.buffer, { flag: 'wx' });
      salvos.push(nome);
    }
  } catch (erro) {
    await apagarImagens(salvos);
    throw erro;
  }

  return salvos;
}

async function apagarImagens(nomes) {
  await Promise.all(
    nomes.map((nome) => fs.unlink(path.join(PASTA_UPLOADS, path.basename(nome))).catch(() => {}))
  );
}

module.exports = { PASTA_UPLOADS, detectarTipoImagem, salvarImagens, apagarImagens };
