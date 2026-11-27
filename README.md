# Marmitaria Sabor de Casa

Cardápio digital desenvolvido para a disciplina N695 - Desenvolvimento de Plataformas Web (UNIFOR), referente ao Cenário 3.

## Estrutura do projeto

- `server.js`: servidor Express e registro das rotas.
- `src/database/`: conexão com SQLite (`cardapio.db`) e consultas SQL.
- `src/services/`: regras de validação de categorias e pratos.
- `src/controllers/` e `src/routes/`: endpoints REST em `/api/categorias` e `/api/pratos`.
- `public/`: interface web em HTML, CSS e JavaScript.

## Como executar

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Inicie o servidor:
   ```bash
   npm start
   ```

3. Acesse `http://localhost:3000`.
