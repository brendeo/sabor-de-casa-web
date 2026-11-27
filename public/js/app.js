const estado = {
  telaAtual: 'categorias',
  categorias: [],
  pratos: [],
  categoriaFiltroId: ''
};

const elementos = {
  alerta: document.getElementById('alerta'),
  alertaTexto: document.getElementById('alerta-texto'),
  btnFecharAlerta: document.getElementById('btn-fechar-alerta'),
  btnNavCategorias: document.getElementById('btn-nav-categorias'),
  btnNavPratos: document.getElementById('btn-nav-pratos'),
  telaCategorias: document.getElementById('tela-categorias'),
  telaPratos: document.getElementById('tela-pratos'),

  formCategoria: document.getElementById('form-categoria'),
  tituloFormCategoria: document.getElementById('titulo-form-categoria'),
  categoriaId: document.getElementById('categoria-id'),
  categoriaNome: document.getElementById('categoria-nome'),
  categoriaDescricao: document.getElementById('categoria-descricao'),
  btnSalvarCategoria: document.getElementById('btn-salvar-categoria'),
  btnCancelarCategoria: document.getElementById('btn-cancelar-categoria'),
  contadorCategorias: document.getElementById('contador-categorias'),
  listaCategorias: document.getElementById('lista-categorias'),

  formPrato: document.getElementById('form-prato'),
  tituloFormPrato: document.getElementById('titulo-form-prato'),
  pratoId: document.getElementById('prato-id'),
  pratoNome: document.getElementById('prato-nome'),
  pratoPreco: document.getElementById('prato-preco'),
  pratoCategoria: document.getElementById('prato-categoria'),
  pratoDescricao: document.getElementById('prato-descricao'),
  btnSalvarPrato: document.getElementById('btn-salvar-prato'),
  btnCancelarPrato: document.getElementById('btn-cancelar-prato'),
  filtroCategoria: document.getElementById('filtro-categoria'),
  subtituloFiltroPratos: document.getElementById('subtitulo-filtro-pratos'),
  listaPratos: document.getElementById('lista-pratos')
};

function escaparHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatarPreco(valor) {
  return Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function exibirAlerta(mensagem, tipo = 'sucesso') {
  elementos.alertaTexto.textContent = mensagem;
  elementos.alerta.className = `alerta ${tipo === 'erro' ? 'alerta-erro' : 'alerta-sucesso'}`;
}

function limparAlerta() {
  elementos.alerta.className = 'alerta oculto';
  elementos.alertaTexto.textContent = '';
}

function alternarTela(tela) {
  estado.telaAtual = tela;
  const mostrandoCategorias = tela === 'categorias';

  elementos.telaCategorias.classList.toggle('oculto', !mostrandoCategorias);
  elementos.telaPratos.classList.toggle('oculto', mostrandoCategorias);
  elementos.btnNavCategorias.classList.toggle('ativo', mostrandoCategorias);
  elementos.btnNavPratos.classList.toggle('ativo', !mostrandoCategorias);
}

function preencherSelectsCategorias() {
  const valorPratoAtual = elementos.pratoCategoria.value;
  const opcoesPrato = ['<option value="">Selecione uma categoria...</option>'];
  const opcoesFiltro = ['<option value="">Todas as categorias</option>'];

  estado.categorias.forEach((cat) => {
    const idStr = String(cat.id);
    const nomeEscapado = escaparHtml(cat.nome);
    opcoesPrato.push(`<option value="${idStr}">${nomeEscapado}</option>`);
    opcoesFiltro.push(`<option value="${idStr}">${nomeEscapado}</option>`);
  });

  elementos.pratoCategoria.innerHTML = opcoesPrato.join('');
  elementos.filtroCategoria.innerHTML = opcoesFiltro.join('');

  if (valorPratoAtual) {
    elementos.pratoCategoria.value = valorPratoAtual;
  }
  elementos.filtroCategoria.value = estado.categoriaFiltroId;
}

function renderizarCategorias() {
  const total = estado.categorias.length;
  elementos.contadorCategorias.textContent = `${total} ${total === 1 ? 'categoria' : 'categorias'}`;

  if (total === 0) {
    elementos.listaCategorias.innerHTML =
      '<tr><td colspan="4" class="vazio">Nenhuma categoria cadastrada.</td></tr>';
    return;
  }

  elementos.listaCategorias.innerHTML = estado.categorias
    .map((cat) => {
      const descricao = cat.descricao ? escaparHtml(cat.descricao) : '<span class="texto-auxiliar">Sem descrição</span>';
      return `
        <tr>
          <td><strong>${escaparHtml(cat.nome)}</strong></td>
          <td>${descricao}</td>
          <td>${cat.total_pratos}</td>
          <td>
            <div class="acoes-linha">
              <button type="button" class="btn btn-pequeno btn-ver" data-acao="ver-pratos" data-id="${cat.id}">
                Ver Pratos
              </button>
              <button type="button" class="btn btn-pequeno btn-editar" data-acao="editar-categoria" data-id="${cat.id}">
                Editar
              </button>
              <button type="button" class="btn btn-pequeno btn-excluir" data-acao="excluir-categoria" data-id="${cat.id}">
                Excluir
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

function renderizarPratos() {
  if (estado.categoriaFiltroId) {
    const cat = estado.categorias.find((c) => String(c.id) === String(estado.categoriaFiltroId));
    elementos.subtituloFiltroPratos.textContent = cat
      ? `Exibindo pratos da categoria: ${cat.nome}`
      : 'Exibindo pratos filtrados';
  } else {
    elementos.subtituloFiltroPratos.textContent = 'Exibindo todos os pratos cadastrados';
  }

  if (estado.pratos.length === 0) {
    elementos.listaPratos.innerHTML =
      '<tr><td colspan="5" class="vazio">Nenhum prato encontrado para o filtro selecionado.</td></tr>';
    return;
  }

  elementos.listaPratos.innerHTML = estado.pratos
    .map((prato) => {
      const descricao = prato.descricao
        ? escaparHtml(prato.descricao)
        : '<span class="texto-auxiliar">Sem descrição</span>';
      return `
        <tr>
          <td><strong>${escaparHtml(prato.nome)}</strong></td>
          <td>${descricao}</td>
          <td>${escaparHtml(prato.categoria_nome)}</td>
          <td class="preco">${formatarPreco(prato.preco)}</td>
          <td>
            <div class="acoes-linha">
              <button type="button" class="btn btn-pequeno btn-editar" data-acao="editar-prato" data-id="${prato.id}">
                Editar
              </button>
              <button type="button" class="btn btn-pequeno btn-excluir" data-acao="excluir-prato" data-id="${prato.id}">
                Excluir
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

async function carregarCategorias() {
  estado.categorias = await api.listarCategorias();
  preencherSelectsCategorias();
  renderizarCategorias();
}

async function carregarPratos() {
  estado.pratos = await api.listarPratos(estado.categoriaFiltroId);
  renderizarPratos();
}

function resetarFormCategoria() {
  elementos.categoriaId.value = '';
  elementos.categoriaNome.value = '';
  elementos.categoriaDescricao.value = '';
  elementos.tituloFormCategoria.textContent = 'Nova Categoria';
  elementos.btnSalvarCategoria.textContent = 'Salvar Categoria';
  elementos.btnCancelarCategoria.classList.add('oculto');
}

function preencherFormCategoria(categoria) {
  elementos.categoriaId.value = categoria.id;
  elementos.categoriaNome.value = categoria.nome;
  elementos.categoriaDescricao.value = categoria.descricao || '';
  elementos.tituloFormCategoria.textContent = `Editando Categoria: ${categoria.nome}`;
  elementos.btnSalvarCategoria.textContent = 'Atualizar Categoria';
  elementos.btnCancelarCategoria.classList.remove('oculto');
  elementos.categoriaNome.focus();
}

function resetarFormPrato() {
  elementos.pratoId.value = '';
  elementos.pratoNome.value = '';
  elementos.pratoPreco.value = '';
  elementos.pratoDescricao.value = '';
  elementos.pratoCategoria.value = estado.categoriaFiltroId || '';
  elementos.tituloFormPrato.textContent = 'Novo Prato';
  elementos.btnSalvarPrato.textContent = 'Salvar Prato';
  elementos.btnCancelarPrato.classList.add('oculto');
}

function preencherFormPrato(prato) {
  elementos.pratoId.value = prato.id;
  elementos.pratoNome.value = prato.nome;
  elementos.pratoPreco.value = prato.preco;
  elementos.pratoCategoria.value = String(prato.categoria_id);
  elementos.pratoDescricao.value = prato.descricao || '';
  elementos.tituloFormPrato.textContent = `Editando Prato: ${prato.nome}`;
  elementos.btnSalvarPrato.textContent = 'Atualizar Prato';
  elementos.btnCancelarPrato.classList.remove('oculto');
  elementos.pratoNome.focus();
}

async function aoSalvarCategoria(evento) {
  evento.preventDefault();
  limparAlerta();

  const id = elementos.categoriaId.value;
  const payload = {
    nome: elementos.categoriaNome.value,
    descricao: elementos.categoriaDescricao.value
  };

  try {
    if (id) {
      await api.atualizarCategoria(id, payload);
      exibirAlerta('Categoria atualizada com sucesso.');
    } else {
      await api.criarCategoria(payload);
      exibirAlerta('Categoria cadastrada com sucesso.');
    }

    resetarFormCategoria();
    await carregarCategorias();
    await carregarPratos();
  } catch (erro) {
    exibirAlerta(erro.message, 'erro');
  }
}

async function aoSalvarPrato(evento) {
  evento.preventDefault();
  limparAlerta();

  const id = elementos.pratoId.value;
  const payload = {
    nome: elementos.pratoNome.value,
    preco: elementos.pratoPreco.value,
    categoria_id: elementos.pratoCategoria.value,
    descricao: elementos.pratoDescricao.value
  };

  try {
    if (id) {
      await api.atualizarPrato(id, payload);
      exibirAlerta('Prato atualizado com sucesso.');
    } else {
      await api.criarPrato(payload);
      exibirAlerta('Prato cadastrado com sucesso.');
    }

    resetarFormPrato();
    await carregarCategorias();
    await carregarPratos();
  } catch (erro) {
    exibirAlerta(erro.message, 'erro');
  }
}

async function aoClicarTabelaCategorias(evento) {
  const botao = evento.target.closest('button[data-acao]');
  if (!botao) return;

  const id = Number(botao.dataset.id);
  const acao = botao.dataset.acao;
  const categoria = estado.categorias.find((c) => c.id === id);
  if (!categoria) return;

  limparAlerta();

  if (acao === 'ver-pratos') {
    estado.categoriaFiltroId = String(id);
    elementos.filtroCategoria.value = String(id);
    elementos.pratoCategoria.value = String(id);
    alternarTela('pratos');
    try {
      await carregarPratos();
    } catch (erro) {
      exibirAlerta(erro.message, 'erro');
    }
    return;
  }

  if (acao === 'editar-categoria') {
    preencherFormCategoria(categoria);
    return;
  }

  if (acao === 'excluir-categoria') {
    if (!window.confirm(`Deseja excluir a categoria "${categoria.nome}"?`)) {
      return;
    }
    try {
      await api.excluirCategoria(id);
      if (estado.categoriaFiltroId === String(id)) {
        estado.categoriaFiltroId = '';
      }
      if (elementos.categoriaId.value === String(id)) {
        resetarFormCategoria();
      }
      exibirAlerta('Categoria excluída com sucesso.');
      await carregarCategorias();
      await carregarPratos();
    } catch (erro) {
      exibirAlerta(erro.message, 'erro');
    }
  }
}

async function aoClicarTabelaPratos(evento) {
  const botao = evento.target.closest('button[data-acao]');
  if (!botao) return;

  const id = Number(botao.dataset.id);
  const acao = botao.dataset.acao;
  const prato = estado.pratos.find((p) => p.id === id);
  if (!prato) return;

  limparAlerta();

  if (acao === 'editar-prato') {
    preencherFormPrato(prato);
    return;
  }

  if (acao === 'excluir-prato') {
    if (!window.confirm(`Deseja excluir o prato "${prato.nome}"?`)) {
      return;
    }
    try {
      await api.excluirPrato(id);
      if (elementos.pratoId.value === String(id)) {
        resetarFormPrato();
      }
      exibirAlerta('Prato excluído com sucesso.');
      await carregarCategorias();
      await carregarPratos();
    } catch (erro) {
      exibirAlerta(erro.message, 'erro');
    }
  }
}

function registrarEventos() {
  elementos.btnFecharAlerta.addEventListener('click', limparAlerta);

  elementos.btnNavCategorias.addEventListener('click', () => {
    limparAlerta();
    alternarTela('categorias');
  });

  elementos.btnNavPratos.addEventListener('click', async () => {
    limparAlerta();
    alternarTela('pratos');
    try {
      await carregarPratos();
    } catch (erro) {
      exibirAlerta(erro.message, 'erro');
    }
  });

  elementos.formCategoria.addEventListener('submit', aoSalvarCategoria);
  elementos.btnCancelarCategoria.addEventListener('click', resetarFormCategoria);
  elementos.listaCategorias.addEventListener('click', aoClicarTabelaCategorias);

  elementos.formPrato.addEventListener('submit', aoSalvarPrato);
  elementos.btnCancelarPrato.addEventListener('click', resetarFormPrato);
  elementos.listaPratos.addEventListener('click', aoClicarTabelaPratos);

  elementos.filtroCategoria.addEventListener('change', async (evento) => {
    estado.categoriaFiltroId = evento.target.value;
    if (!elementos.pratoId.value && estado.categoriaFiltroId) {
      elementos.pratoCategoria.value = estado.categoriaFiltroId;
    }
    try {
      await carregarPratos();
    } catch (erro) {
      exibirAlerta(erro.message, 'erro');
    }
  });
}

async function inicializar() {
  registrarEventos();
  try {
    await carregarCategorias();
    await carregarPratos();
  } catch (erro) {
    exibirAlerta(erro.message, 'erro');
  }
}

document.addEventListener('DOMContentLoaded', inicializar);
