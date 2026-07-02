const clientesService = require('../services/clientesService');

/**
 * Controller para recuperar lista de clientes
 * @async
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
exports.getClientes = async (req, res) => {
  try {
    const clientes = await clientesService.getClientes();
    res.status(200).json({
      success: true,
      data: clientes,
      count: clientes.length
    });
  } catch (error) {
    console.error('Erro ao buscar clientes:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      message: 'Erro ao buscar clientes'
    });
  }
};