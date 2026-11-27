const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const CAMINHO_BANCO = path.resolve(__dirname, '../../cardapio.db');

const db = new sqlite3.Database(CAMINHO_BANCO, (erro) => {
  if (erro) {
    console.error('Erro ao conectar no SQLite:', erro.message);
  }
});

function executar(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (erro) {
      if (erro) return reject(erro);
      return resolve({ id: this.lastID, alteracoes: this.changes });
    });
  });
}

function buscarUm(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (erro, linha) => {
      if (erro) return reject(erro);
      return resolve(linha || null);
    });
  });
}

function buscarTodos(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (erro, linhas) => {
      if (erro) return reject(erro);
      return resolve(linhas || []);
    });
  });
}

async function popularDadosIniciais() {
  const resultado = await buscarUm('SELECT COUNT(*) AS total FROM categorias');
  if (resultado && resultado.total > 0) {
    return;
  }

  const catTradicionais = await executar(
    'INSERT INTO categorias (nome, descricao) VALUES (?, ?)',
    ['Marmitas Tradicionais', 'Pratos caseiros do dia a dia']
  );
  const catFit = await executar(
    'INSERT INTO categorias (nome, descricao) VALUES (?, ?)',
    ['Marmitas Fit', 'Opções mais leves e grelhadas']
  );
  const catBebidas = await executar(
    'INSERT INTO categorias (nome, descricao) VALUES (?, ?)',
    ['Bebidas', 'Sucos naturais e bebidas geladas']
  );

  const pratosIniciais = [
    [
      'Marmita de Frango Grelhado',
      'Arroz, feijão, filé de frango grelhado e salada',
      22.9,
      catTradicionais.id
    ],
    [
      'Marmita de Bife Acebolado',
      'Arroz, feijão preto, bife acebolado, purê e farofa',
      26.5,
      catTradicionais.id
    ],
    [
      'Marmita Low Carb de Tilápia',
      'Filé de tilápia grelhado com legumes no vapor e salada',
      28.0,
      catFit.id
    ],
    [
      'Suco Natural de Laranja 400ml',
      'Suco feito na hora sem açúcar',
      8.5,
      catBebidas.id
    ]
  ];

  for (const prato of pratosIniciais) {
    await executar(
      'INSERT INTO pratos (nome, descricao, preco, categoria_id) VALUES (?, ?, ?, ?)',
      prato
    );
  }
}

async function inicializarBanco() {
  await executar('PRAGMA foreign_keys = ON');

  await executar(`
    CREATE TABLE IF NOT EXISTS categorias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      descricao TEXT DEFAULT '',
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await executar(`
    CREATE TABLE IF NOT EXISTS pratos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      descricao TEXT DEFAULT '',
      preco REAL NOT NULL,
      categoria_id INTEGER NOT NULL,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT
    )
  `);

  await popularDadosIniciais();
}

module.exports = {
  db,
  executar,
  buscarUm,
  buscarTodos,
  inicializarBanco
};
