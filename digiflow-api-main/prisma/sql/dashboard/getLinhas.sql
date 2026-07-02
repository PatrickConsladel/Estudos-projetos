-- CORREÇÃO: Query reescrita para evitar duplicação de lançamentos
-- PROBLEMA: Antes, usava FaturamentoConsorciada como tabela principal (linha 41),
--           causando N linhas por MedicaoId quando existiam múltiplos registros
-- SOLUÇÃO: Usar Medicao como base e agregar FaturamentoConsorciada separadamente
WITH ValorProducao AS (
  SELECT
    MedicaoId,
    SUM(TotalComReajuste) as TotalCalculado,
    SUM(CustoMaoDeObraTerceirizada) as CustoMaoDeObraTerceirizada
  FROM dbo.VWProducao2
  GROUP BY MedicaoId
),
CustoMaoDeObraAgrupado AS (
  SELECT
    MedicaoId,
    SUM(CustoTotal) as TotalMaoDeObra
  FROM dbo.VWMaoDeObra
  GROUP BY MedicaoId
),
  CustoEquipamentoAgrupado AS (
  SELECT
    MedicaoId,
    SUM(CustoTotal) as TotalCustoEquipamento
  FROM dbo.VWCustoEquipamento
  GROUP BY MedicaoId
),
FaturamentoAgrupado AS (
  SELECT
    fc.MedicaoId,
    MAX(fc.ValorFaturado) as ValorFaturado -- assume mesmo valor para a mesma medição
  FROM dbo.FaturamentoConsorciada fc
  GROUP BY fc.MedicaoId
)
SELECT
  m.DataInicio        AS Data,
  cdc.Id              AS CentroCusto,
  cdc.Descricao       AS Obra,
  emp.NomeEmpresa     AS MaoDeObra,
  ISNULL(fa.ValorFaturado, 0) AS ValorFaturado,
  ISNULL((SELECT SUM(nf.TotalImpostos) FROM dbo.NotaFaturamento nf WHERE nf.MedicaoId = m.Id), 0) AS ImpostoPrevisto,
  ISNULL((SELECT SUM(ds.ValorPago) FROM dbo.DespesaConsorciada ds WHERE ds.MedicaoId = m.Id), 0) AS CustoMaterial,
  ISNULL(mdo.TotalMaoDeObra, 0) AS CustoMaoDeObra,
  ISNULL(vp.CustoMaoDeObraTerceirizada, 0) AS CustoMaoDeObraTerceirizada,
  ISNULL(ce.TotalCustoEquipamento, 0) AS CustoEquipamento,
  ISNULL(fa.ValorFaturado, 0) - ISNULL(mdo.TotalMaoDeObra, 0) AS ResultadoPrevisto,
  CASE
    WHEN ISNULL(fa.ValorFaturado, 0) > 0
    THEN (ISNULL(fa.ValorFaturado, 0) - ISNULL(mdo.TotalMaoDeObra, 0)) / fa.ValorFaturado
    ELSE 0
  END AS PercentualLucro
FROM dbo.Medicao m
INNER JOIN dbo.CentroDeCusto cdc ON cdc.Id = m.CentroDeCustoId
LEFT  JOIN dbo.Empresa emp ON emp.Id  = cdc.EmpresaId
LEFT  JOIN FaturamentoAgrupado fa ON fa.MedicaoId = m.Id
LEFT  JOIN ValorProducao vp ON vp.MedicaoId  = m.Id
LEFT  JOIN CustoMaoDeObraAgrupado mdo ON mdo.MedicaoId = m.Id
LEFT  JOIN CustoEquipamentoAgrupado ce ON ce.MedicaoId = m.Id
/* WHERE_CLAUSE */
