# DigiFlow API - Guia de Desenvolvimento

## 🚀 Inicializar a Aplicação

```bash
# Instalação de dependências
npm install

# Gerar Prisma Client
npx prisma generate

# Modo desenvolvimento (com hot reload via nodemon)
npm run dev

# Modo produção
npm start
```

## 📋 Arquitetura

### Estrutura de Pastas

```
src/
├── controllers/     # Handlers de requisições HTTP
├── routes/          # Definição de rotas (Express)
├── services/        # Lógica de negócio
├── types/           # Interfaces e tipos TypeScript
└── lib/             # Utilitários e configurações (ex: Prisma)
```

### Stack Tecnológico

- **Framework**: Express.js v5.2.1
- **ORM**: Prisma 7.8.0 com adapter MSSQL
- **Banco**: SQL Server
- **Transpiler**: tsx (TypeScript execution)
- **Linguagem**: TypeScript + JavaScript (legado)
- **Middleware**: CORS, Helmet, Rate Limiting

## 🔄 Fluxo de Requisição

```
Cliente HTTP
    ↓
CORS + Helmet + Rate Limit
    ↓
Routes (faturamentoConsorciada.routes.ts)
    ↓
Controllers (faturamentoConsorciada.controller.ts)
    ↓
Services (faturamentoConsorciada.service.ts)
    ↓
Prisma Client ($queryRawUnsafe com SQL Server)
    ↓
Response JSON
```

## 📝 Criar um Novo Endpoint

### 1. Criar a Route

`src/routes/exemplo.routes.ts`:
```typescript
import { Router } from 'express';
import { getExemplos } from '../controllers/exemplo.controller';

const router = Router();
router.get('/', getExemplos);
export default router;
```

### 2. Criar o Controller

`src/controllers/exemplo.controller.ts`:
```typescript
import { Request, Response, NextFunction } from 'express';
import { listarExemplos } from '../services/exemplo.service';

export async function getExemplos(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const dados = await listarExemplos();
    res.json({ success: true, data: dados });
  } catch (err) {
    next(err);
  }
}
```

### 3. Criar o Service

`src/services/exemplo.service.ts`:
```typescript
import { prisma } from '../lib/prisma';

export async function listarExemplos() {
  const resultado = await prisma.exemplo.findMany();
  return resultado;
}
```

### 4. Adicionar à App (index.ts)

```typescript
import exemploRoutes from './src/routes/exemplo.routes';
app.use('/api/exemplo', exemploRoutes);
```

## 🌍 Endpoints Disponíveis

### Health Check
- **GET** `/api/status` → `{"status":"online","message":"API operacional"}`

### Faturamento Consorciada (Novo)
- **GET** `/api/faturamento-consorciada` → Lista faturamentos com filtros opcionais
  - Query params: `centroDeCustoId`, `empresaId`, `dataInicio`, `dataFim`

### Legado (em JavaScript)
- **GET** `/api/clientes`
- **GET** `/api/produtos`
- **GET** `/api/linhas`

## 🔐 Variáveis de Ambiente

Consulte `.env.example` para a lista completa:

```env
PORT=3000                                    # Porta do servidor
NODE_ENV=development                         # Ambiente
DATABASE_URL=Server=...;Database=...         # Conexão SQL Server
USE_MOCK=true                                # Ativar modo MOCK (true/false)
```

## 🧪 Modo MOCK vs Real

- **USE_MOCK=true**: Usa dados de `prisma/mock/mockData.js` (sem conectar ao BD)
- **USE_MOCK=false**: Conecta ao SQL Server via `DATABASE_URL`

## ⚠️ Notas Importantes

1. **TypeScript + JavaScript**: O projeto suporta ambos. Novos arquivos devem usar TypeScript.
2. **tsx vs node**: Sempre use `tsx` (via npm scripts) para suporte a TypeScript em runtime
3. **Prisma Client**: Regenerar após alterar `prisma/schema.prisma`: `npx prisma generate`
4. **CORS**: Origins configurados em `index.ts` (linha ~13)

## 🐛 Troubleshooting

**Erro: Cannot find module**
→ Execute `npx prisma generate`

**Erro: DATABASE_URL not defined**
→ Verificar `.env` ou `NODE_ENV`

**Servidor não inicia em modo dev**
→ Verificar porta 3000 em uso: `netstat -an | find ":3000"`

## 📚 Referências

- [Prisma Docs](https://www.prisma.io/docs)
- [Express.js Guide](https://expressjs.com/)
- [tsx Docs](https://tsx.is/)
- [MSSQL Adapter](https://www.prisma.io/docs/orm/overview/databases/sql-server#using-a-dedicated-connection-pool)
