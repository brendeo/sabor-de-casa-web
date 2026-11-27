const { executar, buscarUm, buscarTodos } = require('./conexao');

async function listarTodos() {
  const sql = `
    SELECT
      p.id,
      p.nome,
      p.descricao,
      p.preco,
      p.categoria_id,
      p.criado_em,
      c.nome AS categoria_nome
    FROM pratos p
    INNER JOIN categorias c ON c.id = p.categoria_id
    ORDER BY p.nome COLLATE NOCASE ASC
  `;
  return buscarTodos(sql);
}

async function listarPorCategoria(categoriaId) {
  const sql = `
    SELECT
      p.id,
      p.nome,
      p.descricao,
      p.preco,
      p.categoria_id,
      p.criado_em,
      c.nome AS categoria_nome
    FROM pratos p
    INNER JOIN categorias c ON c.id = p.categoria_id
    WHERE p.categoria_id = ?
    ORDER BY p.nome COLLATE NOCASE ASC
  `;
  return buscarTodos(sql, [categoriaId]);
}

async function buscarPorId(id) {
  const sql = `
    SELECT
      p.id,
      p.nome,
      p.descricao,
      p.preco,
      p.categoria_id,
      p.criado_em,
      c.nome AS categoria_nome
    FROM pratos p
    INNER JOIN categorias c ON c.id = p.categoria_id
    WHERE p.id = ?
  `;
  return buscarUm(sql, [id]);
}

async function criar({ nome, descricao = '', preco, categoria_id }) {
  const sql = `
    INSERT INTO pratos (nome, descricao, preco, categoria_id)
    VALUES (?, ?, ?, ?)
  `;
  const resultado = await executar(sql, [nome, descricao, preco, categoria_id]);
  return buscarPorId(resultado.id);
}

async function atualizar(id, { nome, descricao = '', preco, categoria_id }) {
  const sql = `
    UPDATE pratos
    SET nome = ?, descricao = ?, preco = ?, categoria_id = ?
    WHERE id = ?
  `;
  await executar(sql, [nome, descricao, preco, categoria_id, id]);
  return buscarPorId(id);
}

async function remover(id) {
  const sql = 'DELETE FROM pratos WHERE id = ?';
  const resultado = await executar(sql, [id]);
  return resultado.alteracoes > 0;
}

module.exports = {
  listarTodos,
  listarPorCategoria,
  buscarPorId,
  criar,
  atualizar,
  remover
};
