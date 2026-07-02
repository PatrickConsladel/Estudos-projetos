SELECT
  (SELECT SUM(TotalComReajuste) FROM dbo.VWProducao2)  AS ValorFaturadoTotal,
  (SELECT SUM(ImpostoPrevisto)  FROM dbo.VWProducao2)  AS ImpostoPrevistoTotal,
  (SELECT SUM(CustoTotal)       FROM dbo.VWProducao2)  AS CustoTotalTotal,
  (SELECT SUM(CustoTotal)       FROM dbo.VWCustoEquipamento)  AS CustoEquipamentoTotal,
  (SELECT SUM(CustoTotal)       FROM dbo.VWMaoDeObra)  AS CustoMaoDeObraTotal,
  (SELECT SUM(CustoMaoDeObraTerceirizada) FROM dbo.VWProducao2) AS CustoMaoDeObraTerceirizadaTotal
