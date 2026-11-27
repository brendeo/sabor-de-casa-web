const categoriaRepository = require('../database/categoriaRepository');
const pratoRepository = require('../database/pratoRepository');
const { ErroHttp, validarId } = require('../utils/httpHelpers');

function limparEspacos(texto) {
  if (typeof texto !== 'string') return '';
  return texto.trim().replace(/\s+/g, ' ');
}

function chaveComparacao(texto) {
  return limparEspacos(texto).toLowerCase();
}

async function validarNomeCategoria(nomeOriginal, idIgnorado = null) {
  const nome = limparEspacos(nomeOriginal);
  if (!nome) {
    throw new ErroHttp('Informe o nome da categoria.', 400);
  }

  const chave = chaveComparacao(nome);
  const categorias = await categoriaRepository.listarTodas();
  const repetida = categorias.find(
    (cat) => chaveComparacao(cat.nome) === chave && cat.id !== idIgnorado
  );

  if (repetida) {
    throw new ErroHttp(`Já existe uma categoria com o nome "${repetida.nome}".`, 400);
  }

  return nome;
}

async function listarTodas() {
  return categoriaRepository.listarTodas();
}

async function buscarPorId(idParam) {
  const id = validarId(idParam, 'ID da categoria');
  const categoria = await categoriaRepository.buscarPorId(id);
  if (!categoria) {
    throw new ErroHttp('Categoria não encontrada.', 404);
  }
  return categoria;
}

async function listarPratosDaCategoria(idParam) {
  const categoria = await buscarPorId(idParam);
  const pratos = await pratoRepository.listarPorCategoria(categoria.id);
  return { categoria, pratos };
}

async function criar({ nome, descricao }) {
  const nomeValidado = await validarNomeCategoria(nome);
  const descricaoLimpa = typeof descricao === 'string' ? descricao.trim() : '';
  return categoriaRepository.criar({ nome: nomeValidado, descricao: descricaoLimpa });
}

async function atualizar(idParam, { nome, descricao }) {
  const categoriaAtual = await buscarPorId(idParam);
  const nomeValidado = await validarNomeCategoria(nome, categoriaAtual.id);
  const descricaoLimpa = typeof descricao === 'string' ? descricao.trim() : '';
  return categoriaRepository.atualizar(categoriaAtual.id, {
    nome: nomeValidado,
    descricao: descricaoLimpa
  });
}

async function remover(idParam) {
  const categoriaAtual = await buscarPorId(idParam);
  const totalPratos = await categoriaRepository.contarPratosDaCategoria(categoriaAtual.id);

  if (totalPratos > 0) {
    throw new ErroHttp(
      `Não dá para excluir a categoria "${categoriaAtual.nome}" porque ainda existem ${totalPratos} prato(s) cadastrado(s) nela.`,
      400
    );
  }

  await categoriaRepository.remover(categoriaAtual.id);
}

module.exports = {
  listarTodas,
  buscarPorId,
  listarPratosDaCategoria,
  criar,
  atualizar,
  remover
};
