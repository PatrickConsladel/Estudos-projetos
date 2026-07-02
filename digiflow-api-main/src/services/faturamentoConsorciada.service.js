// src/services/faturamentoConsorciadaService.js
const { pool, poolConnect, sql } = require('./PrismaService');

async function listarFaturamentoConsorciada(filtros = {}) {
  await poolConnect;

  const request = pool.request();
  const conditions = ['1=1'];

  if (filtros.centroDeCustoId) {
    conditions.push('m.CentroDeCustoId = @centroDeCustoId');
    request.input('centroDeCustoId', sql.Int, Number(filtros.centroDeCustoId));
  }
  if (filtros.empresaId) {
    conditions.push('fc.EmpresaId = @empresaId');
    request.input('empresaId', sql.Int, Number(filtros.empresaId));
  }
  if (filtros.dataInicio) {
    conditions.push('m.DataInicio >= @dataInicio');
    request.input('dataInicio', sql.Date, new Date(filtros.dataInicio));
  }
  if (filtros.dataFim) {
    conditions.push('m.DataFim <= @dataFim');
    request.input('dataFim', sql.Date, new Date(filtros.dataFim));
  }

  const where = conditions.join(' AND ');

  const query = `
    SELECT
      fc.MedicaoId     AS medicaoId,
      m.Numero         AS medicaoNumero,
      m.DataInicio     AS dataInicio,
      m.DataFim        AS dataFim,
      fc.EmpresaId     AS empresaId,
      e.NomeEmpresa    AS nomeEmpresa,
      e.CNPJ           AS cnpj,
      -- ALTERAÇÃO: Busca a soma da View de Produção em vez da coluna estática
      ISNULL((
        SELECT SUM(vp.TotalComReajuste)
        FROM dbo.VWProducao2 vp
        WHERE vp.MedicaoId = fc.MedicaoId
      ), 0)            AS valorFaturado,
      fc.Observacoes   AS observacoes,
      fc.CreatedAt     AS createdAt
    FROM dbo.FaturamentoConsorciada fc
    LEFT JOIN dbo.Medicao       m  ON m.Id  = fc.MedicaoId
    LEFT JOIN dbo.Empresa       e  ON e.Id  = fc.EmpresaId
    LEFT JOIN dbo.CentroDeCusto cc ON cc.Id = m.CentroDeCustoId
    WHERE ${where}
    ORDER BY m.DataInicio DESC, fc.MedicaoId DESC
  `;

  const result = await request.query(query);
  return result.recordset;
}

module.exports = { listarFaturamentoConsorciada };