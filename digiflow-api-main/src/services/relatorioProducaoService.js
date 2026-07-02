// src/services/relatorioProducaoService.js
const { pool, poolConnect } = require('./PrismaService');
const { loadSql } = require('../utils/sqlLoader');

exports.getLinhas = async () => {
  await poolConnect;
  const whereClause = '';
  const sql = loadSql('dashboard/getLinhas.sql').replace('/* WHERE_CLAUSE */', whereClause);
  const request = pool.request();
  const result = await request.query(sql);

  return result.recordset.map(row => ({
    data:              row.Data              ?? '',
    centroCusto:       Number(row.CentroCusto       ?? 0),
    obra:              row.Obra              ?? '',
    maoDeObra:         String(row.MaoDeObra  ?? ''),
    valorFaturado:     Number(row.ValorFaturado     ?? 0),
    impostoPrevisto:   Number(row.ImpostoPrevisto   ?? 0),
    custoMaterial:     Number(row.CustoMaterial     ?? 0),
    custoMaoDeObraEnsin:Number(row.CustoMaoDeObra    ?? 0),
    custoMaoDeObraTerceirizada: Number(row.CustoMaoDeObraTerceirizada ?? 0),
    custoEquipamento:  Number(row.CustoEquipamento  ?? 0),
    resultadoPrevisto: Number(row.ResultadoPrevisto ?? 0),
    percentualLucro:   Number(row.PercentualLucro   ?? 0),
  }));
};
