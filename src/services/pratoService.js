const pratoRepository = require('../database/pratoRepository');
const categoriaRepository = require('../database/categoriaRepository');
const { ErroHttp, validarId } = require('../utils/httpHelpers');

function validarPreco(precoOriginal) {
  if (precoOriginal === undefined || precoOriginal === null || String(precoOriginal).trim() === '') {
    throw new ErroHttp('Informe o preço do prato.', 400);
  }

  const texto = typeof precoOriginal === 'string'
    ? precoOriginal.trim().replace(',', '.')
    : precoOriginal;
  const preco = Number(texto);

  if (!Number.isFinite(preco) || preco <= 0) {
    throw new ErroHttp('O preço do prato precisa ser um número maior que zero.', 400);
  }

  return Number(preco.toFixed(2));
}

async function validarDadosPrato({ nome, descricao, preco, categoria_id }) {
  const nomeLimpo = typeof nome === 'string' ? nome.trim().replace(/\s+/g, ' ') : '';
  if (!nomeLimpo) {
    throw new ErroHttp('Informe o nome do prato.', 400);
  }

  const precoValidado = validarPreco(preco);

  if (categoria_id === undefined || categoria_id === null || String(categoria_id).trim() === '') {
    throw new ErroHttp('Selecione uma categoria para o prato.', 400);
  }

  const categoriaId = validarId(categoria_id, 'Categoria');
  const categoria = await categoriaRepository.buscarPorId(categoriaId);
  if (!categoria) {
    throw new ErroHttp('A categoria selecionada não existe.', 400);
  }

  const descricaoLimpa = typeof descricao === 'string' ? descricao.trim() : '';

  return {
    nome: nomeLimpo,
    descricao: descricaoLimpa,
    preco: precoValidado,
    categoria_id: categoriaId
  };
}

async function listarTodos(categoriaIdParam) {
  if (categoriaIdParam !== undefined && categoriaIdParam !== '') {
    const categoriaId = validarId(categoriaIdParam, 'Categoria');
    return pratoRepository.listarPorCategoria(categoriaId);
  }
  return pratoRepository.listarTodos();
}

async function criar(dados) {
  const dadosValidados = await validarDadosPrato(dados);
  return pratoRepository.criar(dadosValidados);
}

async function atualizar(idParam, dados) {
  const id = validarId(idParam, 'ID do prato');
  const pratoAtual = await pratoRepository.buscarPorId(id);
  if (!pratoAtual) {
    throw new ErroHttp('Prato não encontrado.', 404);
  }

  const dadosValidados = await validarDadosPrato(dados);
  return pratoRepository.atualizar(id, dadosValidados);
}

async function remover(idParam) {
  const id = validarId(idParam, 'ID do prato');
  const pratoAtual = await pratoRepository.buscarPorId(id);
  if (!pratoAtual) {
    throw new ErroHttp('Prato não encontrado.', 404);
  }

  await pratoRepository.remover(id);
}

module.exports = {
  listarTodos,
  criar,
  atualizar,
  remover
};
