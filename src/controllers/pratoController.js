const pratoService = require('../services/pratoService');
const { tratarRequisicao } = require('../utils/httpHelpers');

const listar = tratarRequisicao(async (req, res) => {
  const pratos = await pratoService.listarTodos(req.query.categoria_id);
  return res.status(200).json(pratos);
});

const criar = tratarRequisicao(async (req, res) => {
  const prato = await pratoService.criar(req.body || {});
  return res.status(201).json(prato);
});

const atualizar = tratarRequisicao(async (req, res) => {
  const prato = await pratoService.atualizar(req.params.id, req.body || {});
  return res.status(200).json(prato);
});

const remover = tratarRequisicao(async (req, res) => {
  await pratoService.remover(req.params.id);
  return res.status(200).json({ mensagem: 'Prato excluído com sucesso.' });
});

module.exports = {
  listar,
  criar,
  atualizar,
  remover
};
