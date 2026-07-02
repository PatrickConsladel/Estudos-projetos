// src/services/clientesService.js
const { pool, poolConnect } = require('./PrismaService');

exports.getClientes = async () => {
  await poolConnect;
  const result = await pool.request().query(`
    SELECT Id, Razao, Nfantasia, CNPJ, Municipio, Estado
    FROM dbo.Cliente
    ORDER BY Razao ASC
  `);
  return result.recordset;
};