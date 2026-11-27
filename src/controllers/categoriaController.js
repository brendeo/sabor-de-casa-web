const categoriaService = require('../services/categoriaService');
const { tratarRequisicao } = require('../utils/httpHelpers');

const listar = tratarRequisicao(async (_req, res) => {
  const categorias = await categoriaService.listarTodas();
  return res.status(200).json(categorias);
});

const buscarPorId = tratarRequisicao(async (req, res) => {
  const categoria = await categoriaService.buscarPorId(req.params.id);
  return res.status(200).json(categoria);
});

const listarPratos = tratarRequisicao(async (req, res) => {
  const resultado = await categoriaService.listarPratosDaCategoria(req.params.id);
  return res.status(200).json(resultado);
});

const criar = tratarRequisicao(async (req, res) => {
  const categoria = await categoriaService.criar(req.body || {});
  return res.status(201).json(categoria);
});

const atualizar = tratarRequisicao(async (req, res) => {
  const categoria = await categoriaService.atualizar(req.params.id, req.body || {});
  return res.status(200).json(categoria);
});

const remover = tratarRequisicao(async (req, res) => {
  await categoriaService.remover(req.params.id);
  return res.status(200).json({ mensagem: 'Categoria excluída com sucesso.' });
});

module.exports = {
  listar,
  buscarPorId,
  listarPratos,
  criar,
  atualizar,
  remover
};
