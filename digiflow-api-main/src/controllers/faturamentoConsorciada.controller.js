const { listarFaturamentoConsorciada } = require('../services/faturamentoConsorciada.service');

/**
 * Valida e converte query param para número
 * @param {any} value
 * @returns {number | undefined}
 */
function parseOptionalNumber(value) {
  if (!value) return undefined;
  const num = Number(value);
  if (isNaN(num)) throw new Error(`Parâmetro inválido: "${value}" não é um número`);
  return num;
}

/**
 * Valida e converte query param para data ISO
 * @param {any} value
 * @returns {string | undefined}
 */
function parseOptionalDate(value) {
  if (!value) return undefined;
  const dateStr = String(value).trim();
  // Valida formato ISO básico
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    throw new Error(`Data inválida: "${dateStr}" deve estar em formato YYYY-MM-DD`);
  }
  return dateStr;
}

/**
 * Controlador para listar faturamento consorciada com filtros
 * @async
 * @param {import('express').Request} req - Request object
 * @param {import('express').Response} res - Response object
 */
exports.getFaturamentoConsorciada = async (req, res) => {
  try {
    // Parse e valida parâmetros
    const filtros = {
      centroDeCustoId: parseOptionalNumber(req.query.centroDeCustoId),
      empresaId: parseOptionalNumber(req.query.empresaId),
      dataInicio: parseOptionalDate(req.query.dataInicio),
      dataFim: parseOptionalDate(req.query.dataFim),
    };

    // Valida lógica: dataInicio não pode ser posterior a dataFim
    if (filtros.dataInicio && filtros.dataFim) {
      if (filtros.dataInicio > filtros.dataFim) {
        res.status(400).json({
          success: false,
          message: 'dataInicio não pode ser posterior a dataFim',
        });
        return;
      }
    }

    // Chama serviço com async/await
    const dados = await listarFaturamentoConsorciada(filtros);
    res.status(200).json({
      success: true,
      data: dados,
      count: dados.length
    });
  } catch (error) {
    console.error('Erro ao listar faturamento consorciada:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      message: 'Erro ao listar faturamento consorciada'
    });
  }
};
