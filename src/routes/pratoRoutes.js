const express = require('express');
const pratoController = require('../controllers/pratoController');

const router = express.Router();

router.get('/', pratoController.listar);
router.post('/', pratoController.criar);
router.put('/:id', pratoController.atualizar);
router.delete('/:id', pratoController.remover);

module.exports = router;
