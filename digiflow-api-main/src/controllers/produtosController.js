const produtosService = require('../services/produtosService');

/**
 * Controller para recuperar lista de produtos
 * @async
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
exports.getProdutos = async (req, res) => {
  try {
    const produtos = await produtosService.getProdutos();
    
    res.status(200).json({
      success: true,
      data: produtos,
      count: produtos.length
    });
  } catch (error) {
    console.error('Erro no controller getProdutos:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      message: 'Erro ao recuperar produtos'
    });
  }
};