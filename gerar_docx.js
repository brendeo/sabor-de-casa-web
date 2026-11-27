const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  PageBreak
} = require('docx');

const COR_PRETA = '000000';
const FONTE = 'Calibri';
const REPO_BASE = 'https://github.com/brendeo/sabor-de-casa-web/blob/main';

function texto(conteudo, opcoes = {}) {
  return new TextRun({
    text: conteudo,
    font: FONTE,
    size: opcoes.size || 24,
    bold: Boolean(opcoes.bold),
    italics: Boolean(opcoes.italics),
    color: COR_PRETA
  });
}

function paragrafo(conteudo, opcoes = {}) {
  return new Paragraph({
    alignment: opcoes.alignment || AlignmentType.LEFT,
    spacing: {
      before: opcoes.before ?? 80,
      after: opcoes.after ?? 120,
      line: 276
    },
    children: Array.isArray(conteudo) ? conteudo : [texto(conteudo, opcoes)]
  });
}

function tituloTopico(numero, nome) {
  return new Paragraph({
    spacing: { before: 240, after: 120 },
    children: [texto(`${numero}. ${nome}`, { size: 28, bold: true })]
  });
}

function itemLista(conteudo) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 40, after: 80, line: 276 },
    children: Array.isArray(conteudo) ? conteudo : [texto(conteudo)]
  });
}

function celula(conteudo, opcoes = {}) {
  const filhos = Array.isArray(conteudo)
    ? conteudo
    : [
        new Paragraph({
          alignment: opcoes.alignment || AlignmentType.LEFT,
          spacing: { before: 60, after: 60 },
          children: [texto(conteudo, { bold: Boolean(opcoes.bold), size: opcoes.size || 22 })]
        })
      ];

  return new TableCell({
    width: opcoes.width ? { size: opcoes.width, type: WidthType.PERCENTAGE } : undefined,
    shading: opcoes.shading ? { fill: opcoes.shading } : undefined,
    margins: {
      top: opcoes.paddingV ?? 100,
      bottom: opcoes.paddingV ?? 100,
      left: opcoes.paddingH ?? 140,
      right: opcoes.paddingH ?? 140
    },
    children: filhos
  });
}

function tabela(cabecalhos, linhas, larguras) {
  const bordas = {
    top: { style: BorderStyle.SINGLE, size: 1, color: '555555' },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: '555555' },
    left: { style: BorderStyle.SINGLE, size: 1, color: '555555' },
    right: { style: BorderStyle.SINGLE, size: 1, color: '555555' },
    insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: '888888' },
    insideVertical: { style: BorderStyle.SINGLE, size: 1, color: '888888' }
  };

  const linhaCabecalho = new TableRow({
    tableHeader: true,
    children: cabecalhos.map((item, i) =>
      celula(item, { bold: true, shading: 'EDEDED', width: larguras ? larguras[i] : undefined })
    )
  });

  const linhasCorpo = linhas.map(
    (colunas) =>
      new TableRow({
        children: colunas.map((item, i) =>
          celula(item, { width: larguras ? larguras[i] : undefined })
        )
      })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: bordas,
    rows: [linhaCabecalho, ...linhasCorpo]
  });
}

function quadroPrint(titulo, instrucao) {
  const bordas = {
    top: { style: BorderStyle.DASHED, size: 6, color: '444444' },
    bottom: { style: BorderStyle.DASHED, size: 6, color: '444444' },
    left: { style: BorderStyle.DASHED, size: 6, color: '444444' },
    right: { style: BorderStyle.DASHED, size: 6, color: '444444' }
  };

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: bordas,
    rows: [
      new TableRow({
        children: [
          celula(
            [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 220, after: 80 },
                children: [texto(titulo, { bold: true, size: 22 })]
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 40, after: 260 },
                children: [texto(instrucao, { italics: true, size: 20 })]
              })
            ],
            { shading: 'FAFAFA', paddingV: 220, paddingH: 200 }
          )
        ]
      })
    ]
  });
}

function montarDocumento() {
  return new Document({
    styles: {
      default: {
        document: {
          run: {
            font: FONTE,
            size: 24,
            color: COR_PRETA
          }
        }
      }
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
          }
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 400, after: 120 },
            children: [texto('UNIVERSIDADE DE FORTALEZA (UNIFOR)', { size: 28, bold: true })]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 60, after: 360 },
            children: [texto('N695 - Desenvolvimento de Plataformas Web | Turma 2026.2', { size: 24, bold: true })]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 120 },
            children: [texto('ENTREGA DO PROJETO WEB', { size: 32, bold: true })]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 60, after: 420 },
            children: [texto('Cenário 3: Marmitaria com Cardápio Digital (Marmitaria Sabor de Casa)', { size: 26 })]
          }),

          tituloTopico(1, 'Identificação'),
          paragrafo(
            'Trabalho da disciplina N695 - Desenvolvimento de Plataformas Web (turma 2026.2), sobre o Cenário 3 (Marmitaria com cardápio digital - Marmitaria Sabor de Casa).'
          ),
          tabela(
            ['Nome do integrante', 'Matrícula'],
            [
              ['Brendeo Celso Soares Pinto', '2525013'],
              ['[Preencher nome do integrante 2]', '[Matrícula]'],
              ['[Preencher nome do integrante 3]', '[Matrícula]'],
              ['[Preencher nome do integrante 4]', '[Matrícula]']
            ],
            [70, 30]
          ),
          new Paragraph({ children: [new PageBreak()] }),

          tituloTopico(2, 'Links de Acesso'),
          paragrafo('Links do código no GitHub e da aplicação publicada no Render:'),
          itemLista([texto('GitHub: ', { bold: true }), texto('https://github.com/brendeo/sabor-de-casa-web')]),
          itemLista([texto('Render: ', { bold: true }), texto('[Colar link do Render aqui]')]),

          tituloTopico(3, 'Cenário Escolhido e Justificativa'),
          paragrafo(
            'Escolhemos o Cenário 3 (Marmitaria com cardápio digital - Marmitaria Sabor de Casa). Muitas marmitarias pequenas ainda mandam o cardápio do dia por foto no WhatsApp, o que dá trabalho toda vez que muda um preço ou acaba algum prato.'
          ),
          paragrafo(
            'Com o sistema web, fica simples cadastrar as categorias e atualizar os pratos direto no navegador, já salvando tudo no banco de dados.'
          ),

          tituloTopico(4, 'Visão Geral da Solução'),
          paragrafo('O sistema gira em torno de duas tabelas ligadas no esquema 1:N (uma categoria para vários pratos):'),
          itemLista([
            texto('Categoria: ', { bold: true }),
            texto('guarda os grupos do cardápio (como Marmitas Tradicionais, Marmitas Fit e Bebidas), com id, nome, descrição e data de criação.')
          ]),
          itemLista([
            texto('Prato: ', { bold: true }),
            texto('guarda cada item vendido, com id, nome, descrição, preço e o campo categoria_id ligado à tabela de categorias.')
          ]),
          paragrafo(
            'Quando o sistema roda pela primeira vez com o banco vazio, ele já cria 3 categorias e 4 pratos iniciais para dar para testar logo de cara.'
          ),

          tituloTopico(5, 'Ferramentas e Stack Utilizadas'),
          tabela(
            ['Parte do projeto', 'O que foi usado', 'Para que serviu'],
            [
              ['Telas (Front-end)', 'HTML, CSS e JavaScript', 'Montar as duas telas do cardápio e chamar a API usando fetch.'],
              ['Servidor (Back-end)', 'Node.js e Express', 'Subir o servidor HTTP, entregar os arquivos da pasta public e responder as rotas JSON.'],
              ['Banco de dados', 'SQLite (sqlite3)', 'Salvar categorias e pratos no arquivo cardapio.db usando chave estrangeira.'],
              ['Código e versão', 'Git e GitHub', 'Organizar os commits do projeto e guardar o código online.'],
              ['Publicação', 'Render', 'Colocar a aplicação Node.js no ar para testar fora do computador local.']
            ],
            [24, 26, 50]
          ),

          tituloTopico(6, 'Interface'),
          paragrafo(
            'Fizemos a interface em português usando só HTML, CSS e JavaScript puro. No topo há dois botões para trocar entre "Categorias" e "Pratos da Categoria", além de uma barra de aviso para mostrar quando deu certo ou quando deu erro.'
          ),
          paragrafo(
            'Na tela de Categorias dá para criar, editar, excluir ou clicar em "Ver Pratos" para ir direto aos pratos daquela categoria. Na tela de Pratos dá para filtrar por categoria, cadastrar novos pratos, editar e excluir.'
          ),
          quadroPrint(
            '[Print 1 - Tela "Categorias"]',
            'Colar aqui o print da tela de Categorias com o formulário e a tabela.'
          ),
          paragrafo('', { before: 40, after: 40 }),
          quadroPrint(
            '[Print 2 - Tela "Pratos da Categoria"]',
            'Colar aqui o print da tela de Pratos com o filtro, formulário e tabela.'
          ),

          tituloTopico(7, 'Serviço Web'),
          paragrafo(
            'A API devolve JSON usando status 200 (ok), 201 (criado), 400 (erro nos dados), 404 (não encontrado) e 500 (erro no servidor).'
          ),
          tabela(
            ['Método', 'Rota', 'O que faz'],
            [
              ['GET', '/api/categorias', 'Lista as categorias e quantos pratos cada uma tem.'],
              ['GET', '/api/categorias/:id', 'Busca uma categoria pelo id.'],
              ['GET', '/api/categorias/:id/pratos', 'Lista os pratos de uma categoria.'],
              ['POST', '/api/categorias', 'Cria uma nova categoria.'],
              ['PUT', '/api/categorias/:id', 'Edita uma categoria existente.'],
              ['DELETE', '/api/categorias/:id', 'Apaga uma categoria se ela não tiver pratos.'],
              ['GET', '/api/pratos', 'Lista todos os pratos (ou filtra por categoria_id).'],
              ['POST', '/api/pratos', 'Cria um novo prato ligado a uma categoria.'],
              ['PUT', '/api/pratos/:id', 'Edita um prato existente.'],
              ['DELETE', '/api/pratos/:id', 'Apaga um prato pelo id.']
            ],
            [14, 34, 52]
          ),
          paragrafo('Arquivos no GitHub:', { before: 120, after: 60 }),
          itemLista(`${REPO_BASE}/server.js`),
          itemLista(`${REPO_BASE}/src/routes/categoriaRoutes.js`),
          itemLista(`${REPO_BASE}/src/routes/pratoRoutes.js`),
          itemLista(`${REPO_BASE}/src/controllers/categoriaController.js`),
          itemLista(`${REPO_BASE}/src/controllers/pratoController.js`),
          paragrafo('', { before: 40, after: 40 }),
          quadroPrint(
            '[Print 3 - Aba Network do navegador]',
            'Colar aqui o print da aba Network mostrando chamadas para /api/categorias e /api/pratos.'
          ),

          tituloTopico(8, 'Persistência dos Dados'),
          paragrafo(
            'Os dados ficam salvos no arquivo cardapio.db usando SQLite. Na abertura da conexão, rodamos PRAGMA foreign_keys = ON porque no SQLite a checagem de chave estrangeira vem desligada por padrão.'
          ),
          paragrafo(
            'Na tabela pratos, a coluna categoria_id aponta para categorias(id) com ON DELETE RESTRICT, para o banco barrar a exclusão de uma categoria que ainda tenha pratos. Todas as queries usam parâmetros com "?" para evitar SQL injection.'
          ),
          paragrafo('Arquivos do banco no GitHub:', { before: 80, after: 60 }),
          itemLista(`${REPO_BASE}/src/database/conexao.js`),
          itemLista(`${REPO_BASE}/src/database/categoriaRepository.js`),
          itemLista(`${REPO_BASE}/src/database/pratoRepository.js`),

          tituloTopico(9, 'Validação de Entrada e Tratamento de Erros'),
          paragrafo('As regras ficam na pasta services e devolvem mensagens claras para aparecerem direto na tela:'),
          itemLista(
            'Categorias: não deixa salvar sem nome, bloqueia nome repetido ignorando maiúsculas/minúsculas e espaços extras, e impede excluir categoria que ainda tenha pratos (retornando status 400).'
          ),
          itemLista(
            'Pratos: exige nome, preço e categoria_id; só aceita preço numérico maior que zero; e confere se a categoria escolhida existe.'
          ),
          itemLista(
            'IDs e erros gerais: id inválido ou JSON quebrado retorna 400, item não achado retorna 404 e qualquer falha inesperada cai no erro 500.'
          ),
          paragrafo('Arquivos de validação no GitHub:', { before: 80, after: 60 }),
          itemLista(`${REPO_BASE}/src/services/categoriaService.js`),
          itemLista(`${REPO_BASE}/src/services/pratoService.js`),
          itemLista(`${REPO_BASE}/src/utils/httpHelpers.js`),
          paragrafo('', { before: 40, after: 40 }),
          quadroPrint(
            '[Print 4 - Erro na regra de Categoria]',
            'Colar aqui o print tentando excluir uma categoria com pratos ou cadastrar nome repetido.'
          ),
          paragrafo('', { before: 40, after: 40 }),
          quadroPrint(
            '[Print 5 - Erro na regra de Prato]',
            'Colar aqui o print tentando salvar um prato sem nome ou com preço 0 ou negativo.'
          ),

          tituloTopico(10, 'Técnicas de Clean Code Aplicadas'),
          paragrafo('Quatro cuidados que aplicamos para deixar o código organizado:'),
          itemLista([
            texto('Divisão em pastas por função: ', { bold: true }),
            texto('separamos rotas, controllers, services e repositories para não misturar SQL com Express e validação: '),
            texto(`${REPO_BASE}/src/services/categoriaService.js`)
          ]),
          itemLista([
            texto('Tratamento de erro em um lugar só: ', { bold: true }),
            texto('usamos ErroHttp e tratarRequisicao para não repetir try/catch em todas as rotas: '),
            texto(`${REPO_BASE}/src/utils/httpHelpers.js`)
          ]),
          itemLista([
            texto('Fetch centralizado no front-end: ', { bold: true }),
            texto('a função requisitar em api.js faz o fetch e lê os erros JSON sem copiar código em cada botão: '),
            texto(`${REPO_BASE}/public/js/api.js`)
          ]),
          itemLista([
            texto('Helpers para o sqlite3 com Promise: ', { bold: true }),
            texto('criamos executar, buscarUm e buscarTodos para usar async/await nos repositórios sem callbacks aninhados: '),
            texto(`${REPO_BASE}/src/database/conexao.js`)
          ]),

          tituloTopico(11, 'Declaração de Uso de IA Generativa'),
          paragrafo(
            'Usamos IA generativa só como apoio pontual para revisar a organização das pastas, conferir validações e estruturar este documento. Todo o código do back-end, do banco e das telas foi lido, testado e entendido pela equipe.'
          ),

          tituloTopico(12, 'Considerações Finais e Aprendizados da Equipe'),
          paragrafo(
            'Fazendo o projeto deu para entender bem na prática como o front-end conversa com a API e com o banco. Um detalhe importante foi descobrir que o SQLite precisa do PRAGMA foreign_keys = ON ligado na conexão, senão ele ignora o ON DELETE RESTRICT na hora de apagar uma categoria.'
          ),
          paragrafo(
            'Os testes práticos da aplicação publicada foram feitos com no máximo 4 pessoas, testando cadastro e edição de categorias e pratos, bloqueio de categoria repetida e tentativa de apagar categoria que já tinha prato vinculado. Funcionou bem tanto no computador quanto no celular.'
          ),

          tituloTopico(13, 'Referências'),
          itemLista('Documentação do Express: https://expressjs.com/'),
          itemLista('SQLite Foreign Key Support: https://www.sqlite.org/foreignkeys.html'),
          itemLista('MDN Fetch API: https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API/Using_Fetch'),
          itemLista('Documentação do Node.js: https://nodejs.org/docs/')
        ]
      }
    ]
  });
}

async function main() {
  const doc = montarDocumento();
  const buffer = await Packer.toBuffer(doc);
  const caminhoSaida = path.resolve(__dirname, 'Entrega_N695_SaborDeCasa.docx');
  fs.writeFileSync(caminhoSaida, buffer);
  console.log(`Documento gerado em: ${caminhoSaida}`);
}

main().catch((erro) => {
  console.error('Erro ao gerar documento:', erro);
  process.exit(1);
});
