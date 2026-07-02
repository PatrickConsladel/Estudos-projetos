const express = require('express');
const router = express.Router();
const linhasController = require('../controllers/linhasController');

router.get('/linhas', linhasController.getLinhas);

router.get('/linhas/totais',linhasController.getTotais);

module.exports = router;