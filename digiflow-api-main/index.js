require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. CORS primeiro — antes de tudo
app.use(cors({
  origin: ['http://localhost:4200', 'http://127.0.0.1:4200', 'http://10.0.0.130:4200'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Cache-Control', 'Pragma']
}));

// Responde preflight OPTIONS imediatamente
app.options('/{*path}', cors());

// 2. JSON parser
app.use(express.json());

// 3. Helmet depois do CORS
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// 4. Rate limiter
app.set('trust proxy', 'loopback');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Muitas requisições. Tente novamente mais tarde.' }
});
app.use(limiter);

// 5. Validação de variáveis
const REQUIRED_VARS = ['PORT', 'NODE_ENV', 'USE_MOCK'];
REQUIRED_VARS.forEach((key) => {
  if (!process.env[key]) {
    console.error(`❌ Variável de ambiente ausente: ${key}`);
    process.exit(1);
  }
});

// 6. Health check
app.get('/api/status', (req, res) => {
  res.json({ status: 'online', message: 'API operacional' });
});

// 7. Rotas
const clientesRouter = require('./src/routes/clientesRoutes');
app.use('/api', clientesRouter);

const produtosRouter = require('./src/routes/produtosRoutes');
app.use('/api', produtosRouter);

const linhasRouter = require('./src/routes/linhas');
app.use('/api', linhasRouter);

const faturamentoConsorciadaRouter = require('./src/routes/faturamentoConsorciada.routes');
app.use('/api/faturamento-consorciada', faturamentoConsorciadaRouter);

const resumoObrasRouter = require('./src/routes/resumoObras.routes');
app.use('/api', resumoObrasRouter);

// 8. Start
const USE_MOCK = process.env.USE_MOCK === 'true';
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  console.log(USE_MOCK
    ? '🟡 Modo MOCK ativo — usando dados fictícios'
    : '🟢 Modo BANCO REAL ativo — conectado ao SQL Server');
});