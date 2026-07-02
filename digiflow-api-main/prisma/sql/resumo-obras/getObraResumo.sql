-- RESUMO DE OBRAS - Usando subqueries para evitar timeout
SELECT 
  cc.Id AS CentroCustoId,
  cc.Descricao AS Obra,
  pj.Projeto AS NomeProjeto,
  m.DataInicio AS Data,
  m.Id AS MedicaoId,
  ISNULL((SELECT COUNT(*) FROM dbo.VWProducao2 p WHERE p.MedicaoId = m.Id), 0) AS TotalLancamentos,
  ISNULL((SELECT SUM(p.TotalComReajuste) FROM dbo.VWProducao2 p WHERE p.MedicaoId = m.Id), 0) AS ValorFaturado,
  ISNULL((SELECT SUM(p.CustoTotal) FROM dbo.VWProducao2 p WHERE p.MedicaoId = m.Id), 0) AS CustoTotal
FROM dbo.Medicao m
INNER JOIN dbo.CentroDeCusto cc ON cc.Id = m.CentroDeCustoId
LEFT JOIN dbo.Projeto pj ON pj.CentroDeCustoId = cc.Id
WHERE EXISTS (SELECT 1 FROM dbo.VWProducao2 p WHERE p.MedicaoId = m.Id)
ORDER BY m.DataInicio DESC