const fs = require('fs');
const path = require('path');

const SQL_BASE_DIR = path.resolve(__dirname, '../../prisma/sql');

function loadSql(relativePath) {
  const fullPath = path.join(SQL_BASE_DIR, relativePath);

  if (!fs.existsSync(fullPath)) {
    throw new Error(`Arquivo SQL não encontrado: ${fullPath}`);
  }

  return fs.readFileSync(fullPath, 'utf8');
}

module.exports = { loadSql };
