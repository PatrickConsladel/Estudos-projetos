// src/services/dashboardService.js
const { pool, poolConnect } = require('./PrismaService');
const { loadSql } = require('../utils/sqlLoader');

exports.getTotaisDashboard = async () => {
  await poolConnect;
  const sql = loadSql('dashboard/getTotaisDashboard.sql');
  const result = await pool.request().query(sql);

  const valorFaturado = Number(result.recordset[0].ValorFaturadoTotal ?? 0);
  const impostoPrevisto = Number(result.recordset[0].ImpostoPrevistoTotal ?? 0);
  const custoMaterial = Number(result.recordset[0].CustoTotalTotal ?? 0);
  const custoMaoDeObraEnsin = Number(result.recordset[0].CustoMaoDeObraTotal ?? 0);
  const custoMaoDeObraTerceirizada = Number(result.recordset[0].CustoMaoDeObraTerceirizadaTotal ?? 0);
  const custoEquipamento = Number(result.recordset[0].CustoEquipamentoTotal ?? 0);

  const resultadoPrevisto =
    valorFaturado -
    impostoPrevisto -
    custoMaterial -
    custoEquipamento -
    custoMaoDeObraEnsin -
    custoMaoDeObraTerceirizada;

  return {
    valorFaturado,
    impostoPrevisto,
    custoMaterial,
    custoMaoDeObraEnsin,
    custoMaoDeObraTerceirizada,
    custoEquipamento,
    resultadoPrevisto
  };
};
