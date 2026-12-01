require('dotenv').config({ quiet: true });
const readline = require('readline');
const pool = require('../src/config/db');
const service = require('../src/services/auth.service');
const { gerarHash } = require('../src/utils/senha');
const { lerSoLetras, lerEmail } = require('../src/utils/validacao');

const PAPEIS = ['admin', 'corretor'];

function perguntarEscondido(pergunta) {
  return new Promise((resolver, rejeitar) => {
    const entrada = process.stdin;
    let senha = '';

    const encerrar = () => {
      entrada.removeListener('data', aoDigitar);
      entrada.setRawMode(false);
      entrada.pause();
      process.stdout.write('\n');
    };

    const aoDigitar = (pedaco) => {
      for (const tecla of pedaco) {
        if (tecla === '\r' || tecla === '\n') {
          encerrar();
          return resolver(senha);
        }
        if (tecla === '\u0003') {
          encerrar();
          return rejeitar(new Error('Cancelado.'));
        }
        if (tecla === '\u007f' || tecla === '\b') senha = senha.slice(0, -1);
        else if (tecla >= ' ') senha += tecla;
      }
    };

    process.stdout.write(pergunta);
    entrada.setEncoding('utf8');
    entrada.setRawMode(true);
    entrada.resume();
    entrada.on('data', aoDigitar);
  });
}

async function lerSenha() {
  if (!process.stdin.isTTY) {
    const linhas = [];
    for await (const linha of readline.createInterface({ input: process.stdin })) linhas.push(linha);
    return linhas[0] || '';
  }
  const senha = await perguntarEscondido('Senha (nada aparece enquanto você digita): ');
  const confirmacao = await perguntarEscondido('Repita a senha: ');
  if (senha !== confirmacao) throw new Error('As senhas não conferem.');
  return senha;
}

async function principal() {
  const [nomeBruto, emailBruto, papel = 'corretor'] = process.argv.slice(2);
  const erros = [];

  const nome = lerSoLetras({ nome: nomeBruto }, 'nome', 'nome', { min: 2, max: 100 }, erros);
  const email = lerEmail({ email: emailBruto }, 'email', erros);
  if (!PAPEIS.includes(papel)) erros.push('papel deve ser admin ou corretor');

  if (erros.length > 0) {
    console.error('Uso: npm run criar-usuario -- "Nome Completo" email admin');
    erros.forEach((erro) => console.error(`- ${erro}`));
    process.exitCode = 1;
    return;
  }

  try {
    const senha = await lerSenha();
    if (senha.length < 8 || senha.length > 200) throw new Error('A senha deve ter pelo menos 8 caracteres.');

    const usuario = await service.criar({ nome, email, senhaHash: await gerarHash(senha), papel });
    console.log(`Usuário criado: id ${usuario.id}, ${usuario.email} (${usuario.papel})`);
  } catch (erro) {
    if (erro.code === '23505') console.error('Já existe um usuário com esse e-mail.');
    else console.error(erro.code ? `Falha ao criar usuário: ${erro.message}` : erro.message);
    process.exitCode = 1;
  }
}

principal().finally(() => pool.end());
