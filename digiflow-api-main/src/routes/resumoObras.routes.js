const express = require('express');
const router = express.Router();
const resumoObrasController = require('../controllers/resumoObras.controller');

router.get('/obras/resumo', resumoObrasController.getObraResumo);

module.exports = router;