const { getObraResumo } = require('../services/resumoObras.service');

exports.getObraResumo = async (req, res) => {
  try {
    const obras = await getObraResumo();
    res.status(200).json({
      success: true,
      data: obras,
      count: obras.length
    });
  } catch (err) {
    console.error('Erro ao buscar resumo de obras:', err);
    res.status(500).json({
      success: false,
      error: err.message,
      message: 'Erro ao buscar resumo de obras'
    });
  }
};