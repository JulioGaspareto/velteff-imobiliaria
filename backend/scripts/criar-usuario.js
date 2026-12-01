require('dotenv').config();
const pool = require('../src/config/db');
const service = require('../src/services/auth.service');
const { gerarHash } = require('../src/utils/senha');
const { lerSoLetras, lerEmail } = require('../src/utils/validacao');

const PAPEIS = ['admin', 'corretor'];

async function principal() {
  const [nomeBruto, emailBruto, senha, papel = 'corretor'] = process.argv.slice(2);
  const erros = [];

  const nome = lerSoLetras({ nome: nomeBruto }, 'nome', 'nome', { min: 2, max: 100 }, erros);
  const email = lerEmail({ email: emailBruto }, 'email', erros);

  if (typeof senha !== 'string' || senha.length < 8 || senha.length > 200) {
    erros.push('senha deve ter pelo menos 8 caracteres');
  }
  if (!PAPEIS.includes(papel)) erros.push('papel deve ser admin ou corretor');

  if (erros.length > 0) {
    console.error('Uso: npm run criar-usuario -- "Nome Completo" email "senha" admin');
    erros.forEach((erro) => console.error(`- ${erro}`));
    process.exitCode = 1;
    return;
  }

  try {
    const usuario = await service.criar({ nome, email, senhaHash: await gerarHash(senha), papel });
    console.log(`Usuário criado: id ${usuario.id}, ${usuario.email} (${usuario.papel})`);
  } catch (erro) {
    if (erro.code === '23505') console.error('Já existe um usuário com esse e-mail.');
    else console.error('Falha ao criar usuário:', erro.message);
    process.exitCode = 1;
  }
}

principal().finally(() => pool.end());
