require('dotenv').config();

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL must be defined in environment variables.');
}

function parseConnectionString(url) {
  const withoutProtocol = url.replace('sqlserver://', '');
  const parts           = withoutProtocol.split(';');
  const serverRaw       = parts[0].trim();

  const params = {};
  parts.slice(1).forEach(part => {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) return;
    const key   = part.substring(0, eqIndex).trim().toLowerCase();
    const value = part.substring(eqIndex + 1).trim();
    if (key) params[key] = value;
  });

  let server       = serverRaw;
  let instanceName = undefined;
  let port         = undefined;

  if (serverRaw.includes('\\')) {
    [server, instanceName] = serverRaw.split('\\');
  } else if (serverRaw.includes(':')) {
    const portSeparatorIndex = serverRaw.lastIndexOf(':');
    server = serverRaw.substring(0, portSeparatorIndex);
    port = Number(serverRaw.substring(portSeparatorIndex + 1));
  }

  const usesWindowsAuth =
    params['trusted_connection'] === 'true' ||
    params['trustedconnection'] === 'true' ||
    params['integrated security'] === 'true';

  const config = {
    server,
    port,
    database: params['database'],
    usesWindowsAuth,
    options: {
      encrypt:                params['encrypt'] === 'true',
      trustServerCertificate: params['trustservercertificate'] !== 'false',
    },
  };

  if (usesWindowsAuth) {
    config.driver = params['driver'] || 'ODBC Driver 17 for SQL Server';
    config.options.trustedConnection = true;
  } else {
    config.user = params['user'];
    config.password = params['password'];
  }

  if (instanceName) {
    config.options.instanceName = instanceName;
  }

  return config;
}

const mssqlConfig = parseConnectionString(databaseUrl);
const usesWindowsAuth = mssqlConfig.usesWindowsAuth;
delete mssqlConfig.usesWindowsAuth;

const mssql = usesWindowsAuth ? require('mssql/msnodesqlv8') : require('mssql');

const pool = new mssql.ConnectionPool(mssqlConfig);

const poolConnect = pool.connect()
  .then(() => console.log('[DB] ✅ Pool conectado ao SQL Server'))
  .catch(err => {
    console.error('[DB] ❌ Falha na conexão:', err.message);
    process.exit(1);
  });

module.exports = { pool, poolConnect, sql: mssql };
