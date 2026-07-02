const { getLinhas } = require('../services/relatorioProducaoService');
const { getTotaisDashboard } = require('../services/dashboardService');

exports.getLinhas = async (req, res) => {
  try {
    const linhas = await getLinhas();
    res.status(200).json({
      success: true,
      data: linhas,
      count: linhas.length
    });
  } catch (err) {
    console.error('Erro ao buscar linhas:', err);
    res.status(500).json({
      success: false,
      error: err.message,
      message: 'Erro ao buscar linhas'
    });
  }
};

exports.getTotais = async (req, res) => {
  const dados = await getTotaisDashboard();
  res.json(dados);
};
