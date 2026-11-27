const api = {
  async requisitar(url, opcoes = {}) {
    const configuracao = {
      headers: {
        'Content-Type': 'application/json',
        ...(opcoes.headers || {})
      },
      ...opcoes
    };

    const resposta = await fetch(url, configuracao);
    const tipoConteudo = resposta.headers.get('content-type') || '';
    const dados = tipoConteudo.includes('application/json') ? await resposta.json() : null;

    if (!resposta.ok) {
      const mensagem = (dados && dados.erro) || `Erro na requisição (HTTP ${resposta.status}).`;
      throw new Error(mensagem);
    }

    return dados;
  },

  listarCategorias() {
    return this.requisitar('/api/categorias');
  },

  buscarPratosDaCategoria(categoriaId) {
    return this.requisitar(`/api/categorias/${categoriaId}/pratos`);
  },

  criarCategoria(payload) {
    return this.requisitar('/api/categorias', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  atualizarCategoria(id, payload) {
    return this.requisitar(`/api/categorias/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },

  excluirCategoria(id) {
    return this.requisitar(`/api/categorias/${id}`, {
      method: 'DELETE'
    });
  },

  listarPratos(categoriaId = '') {
    if (categoriaId) {
      return this.buscarPratosDaCategoria(categoriaId).then((res) => res.pratos);
    }
    return this.requisitar('/api/pratos');
  },

  criarPrato(payload) {
    return this.requisitar('/api/pratos', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  atualizarPrato(id, payload) {
    return this.requisitar(`/api/pratos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },

  excluirPrato(id) {
    return this.requisitar(`/api/pratos/${id}`, {
      method: 'DELETE'
    });
  }
};
