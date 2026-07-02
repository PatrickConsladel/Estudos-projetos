const { Router } = require('express');
const { getFaturamentoConsorciada } = require('../controllers/faturamentoConsorciada.controller');

const router = Router();

/**
 * GET /api/faturamento-consorciada
 * Query params opcionais:
 *   - centroDeCustoId: number
 *   - empresaId: number
 *   - dataInicio: ISO string (YYYY-MM-DD)
 *   - dataFim: ISO string (YYYY-MM-DD)
 */
router.get('/', getFaturamentoConsorciada);

module.exports = router;
