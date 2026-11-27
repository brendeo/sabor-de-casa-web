const { executar, buscarUm, buscarTodos } = require('./conexao');

async function listarTodas() {
  const sql = `
    SELECT
      c.id,
      c.nome,
      c.descricao,
      c.criado_em,
      COUNT(p.id) AS total_pratos
    FROM categorias c
    LEFT JOIN pratos p ON p.categoria_id = c.id
    GROUP BY c.id
    ORDER BY c.nome COLLATE NOCASE ASC
  `;
  return buscarTodos(sql);
}

async function buscarPorId(id) {
  const sql = `
    SELECT
      c.id,
      c.nome,
      c.descricao,
      c.criado_em,
      COUNT(p.id) AS total_pratos
    FROM categorias c
    LEFT JOIN pratos p ON p.categoria_id = c.id
    WHERE c.id = ?
    GROUP BY c.id
  `;
  return buscarUm(sql, [id]);
}

async function buscarPorNome(nome) {
  const sql = `
    SELECT id, nome, descricao, criado_em
    FROM categorias
    WHERE LOWER(TRIM(nome)) = LOWER(TRIM(?))
  `;
  return buscarUm(sql, [nome]);
}

async function contarPratosDaCategoria(categoriaId) {
  const sql = 'SELECT COUNT(*) AS total FROM pratos WHERE categoria_id = ?';
  const resultado = await buscarUm(sql, [categoriaId]);
  return resultado ? resultado.total : 0;
}

async function criar({ nome, descricao = '' }) {
  const sql = 'INSERT INTO categorias (nome, descricao) VALUES (?, ?)';
  const resultado = await executar(sql, [nome, descricao]);
  return buscarPorId(resultado.id);
}

async function atualizar(id, { nome, descricao = '' }) {
  const sql = 'UPDATE categorias SET nome = ?, descricao = ? WHERE id = ?';
  await executar(sql, [nome, descricao, id]);
  return buscarPorId(id);
}

async function remover(id) {
  const sql = 'DELETE FROM categorias WHERE id = ?';
  const resultado = await executar(sql, [id]);
  return resultado.alteracoes > 0;
}

module.exports = {
  listarTodas,
  buscarPorId,
  buscarPorNome,
  contarPratosDaCategoria,
  criar,
  atualizar,
  remover
};
