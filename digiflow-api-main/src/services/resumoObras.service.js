// src/services/resumoObras.service.js
const { pool, poolConnect } = require('./PrismaService');
const { loadSql } = require('../utils/sqlLoader');

exports.getObraResumo = async () => {
  await poolConnect;
  const sql = loadSql('resumo-obras/getObraResumo.sql').replace('/* WHERE_CLAUSE */', '');
  const result = await pool.request().query(sql);

  return result.recordset.map(row => ({
    centroCustoId: Number(row.CentroCustoId ?? 0),
    obra: row.Obra ?? '',
    nomeProjeto: row.NomeProjeto ?? '',
    data: row.Data ? new Date(row.Data).toLocaleDateString('pt-BR') : '',
    medicaoId: Number(row.MedicaoId ?? 0),
    totalLancamentos: Number(row.TotalLancamentos ?? 0),
    valorFaturado: Number(row.ValorFaturado ?? 0),
    custoTotal: Number(row.CustoTotal ?? 0),
    resultado: Number(row.ValorFaturado ?? 0) - Number(row.CustoTotal ?? 0)
  }));
};