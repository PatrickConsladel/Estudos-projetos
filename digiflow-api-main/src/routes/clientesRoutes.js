// routes/clientesRoutes.js

const express = require('express');
const router = express.Router();
const clientesController = require('../controllers/clientesController');

router.get('/clientes', clientesController.getClientes);

module.exports = router;