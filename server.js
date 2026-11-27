const path = require('path');
const express = require('express');
const { inicializarBanco } = require('./src/database/conexao');
const categoriaRoutes = require('./src/routes/categoriaRoutes');
const pratoRoutes = require('./src/routes/pratoRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/categorias', categoriaRoutes);
app.use('/api/pratos', pratoRoutes);

app.use((erro, _req, res, next) => {
  if (erro instanceof SyntaxError && erro.status === 400 && 'body' in erro) {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição.' });
  }
  return next(erro);
});

async function iniciar() {
  try {
    await inicializarBanco();
    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
  } catch (erro) {
    console.error('Erro ao iniciar banco de dados:', erro);
    process.exit(1);
  }
}

iniciar();
