// src/services/produtosService.js
const { pool, poolConnect } = require('./PrismaService');

exports.getProdutos = async () => {
  await poolConnect;
  const result = await pool.request().query(`
    SELECT Id, Codigo, Descricao, Unidade, Preco
    FROM dbo.Produto
    ORDER BY Id ASC
  `);
  return result.recordset;
};