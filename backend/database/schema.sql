DROP TABLE IF EXISTS ofertas_imovel, mensagens_contato, fotos_imovel, imoveis, usuarios, corretores CASCADE;

CREATE TABLE corretores (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  telefone VARCHAR(20) NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  telefone VARCHAR(20),
  senha_hash VARCHAR(255) NOT NULL,
  papel VARCHAR(10) NOT NULL DEFAULT 'cliente' CHECK (papel IN ('admin', 'corretor', 'cliente')),
  corretor_id INTEGER REFERENCES corretores (id) ON DELETE SET NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_usuarios_email ON usuarios (LOWER(email));

CREATE TABLE imoveis (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(60) NOT NULL CHECK (char_length(titulo) BETWEEN 5 AND 60),
  finalidade VARCHAR(10) NOT NULL CHECK (finalidade IN ('aluguel', 'venda')),
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('apartamento', 'casa', 'cobertura', 'terreno', 'comercial')),
  preco NUMERIC(12, 2) NOT NULL CHECK (preco > 0),
  bairro VARCHAR(80) NOT NULL CHECK (char_length(bairro) >= 2 AND bairro !~ '[0-9]'),
  cidade VARCHAR(80) NOT NULL CHECK (char_length(cidade) >= 2 AND cidade !~ '[0-9]'),
  quartos SMALLINT NOT NULL DEFAULT 0 CHECK (quartos BETWEEN 0 AND 50),
  banheiros SMALLINT NOT NULL DEFAULT 0 CHECK (banheiros BETWEEN 0 AND 50),
  vagas SMALLINT NOT NULL DEFAULT 0 CHECK (vagas BETWEEN 0 AND 50),
  area NUMERIC(8, 2) CHECK (area > 0),
  descricao VARCHAR(1000),
  status VARCHAR(15) NOT NULL DEFAULT 'disponivel' CHECK (status IN ('disponivel', 'alugado', 'vendido', 'inativo')),
  corretor_id INTEGER REFERENCES corretores (id) ON DELETE SET NULL,
  criado_por INTEGER REFERENCES usuarios (id) ON DELETE SET NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE fotos_imovel (
  id SERIAL PRIMARY KEY,
  imovel_id INTEGER NOT NULL REFERENCES imoveis (id) ON DELETE CASCADE,
  url VARCHAR(255) NOT NULL,
  principal BOOLEAN NOT NULL DEFAULT FALSE,
  ordem SMALLINT NOT NULL DEFAULT 1
);

CREATE TABLE mensagens_contato (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  telefone VARCHAR(20),
  mensagem VARCHAR(1000) NOT NULL,
  imovel_id INTEGER REFERENCES imoveis (id) ON DELETE SET NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'nova' CHECK (status IN ('nova', 'lida', 'respondida')),
  criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE ofertas_imovel (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  telefone VARCHAR(20) NOT NULL,
  finalidade VARCHAR(10) NOT NULL CHECK (finalidade IN ('aluguel', 'venda')),
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('apartamento', 'casa', 'cobertura', 'terreno', 'comercial')),
  bairro VARCHAR(80) NOT NULL CHECK (char_length(bairro) >= 2 AND bairro !~ '[0-9]'),
  cidade VARCHAR(80) NOT NULL CHECK (char_length(cidade) >= 2 AND cidade !~ '[0-9]'),
  valor_pretendido NUMERIC(12, 2) CHECK (valor_pretendido > 0),
  area NUMERIC(8, 2) CHECK (area > 0),
  quartos SMALLINT CHECK (quartos BETWEEN 0 AND 50),
  descricao VARCHAR(1000),
  status VARCHAR(12) NOT NULL DEFAULT 'nova' CHECK (status IN ('nova', 'em_analise', 'aceita', 'recusada')),
  criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_imoveis_finalidade_status ON imoveis (finalidade, status);
CREATE INDEX idx_fotos_imovel_imovel ON fotos_imovel (imovel_id);
CREATE INDEX idx_ofertas_imovel_status ON ofertas_imovel (status);
