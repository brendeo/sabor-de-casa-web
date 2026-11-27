class ErroHttp extends Error {
  constructor(mensagem, statusCode = 400) {
    super(mensagem);
    this.statusCode = statusCode;
  }
}

function validarId(valor, nomeCampo = 'ID') {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErroHttp(`${nomeCampo} inválido.`, 400);
  }
  return id;
}

function tratarRequisicao(handler) {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (erro) {
      if (erro instanceof ErroHttp) {
        return res.status(erro.statusCode).json({ erro: erro.message });
      }
      console.error('Erro inesperado:', erro);
      return res.status(500).json({ erro: 'Erro interno no servidor.' });
    }
  };
}

module.exports = {
  ErroHttp,
  validarId,
  tratarRequisicao
};
