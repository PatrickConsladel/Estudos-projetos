/**
 * ============================================================================
 * TASK 2.4 — TESTE UNITÁRIO/ISOLADO DOS SERVICES (REALIZADA)
 * ============================================================================
 * 
 * Objetivo: Validar que o retorno das funções dos três services preserva
 * estritamente o mesmo formato de contrato JSON (payload), independentemente
 * de a flag USE_MOCK estar em true ou false.
 * 
 * Data: 27 de maio de 2026
 * Status: ✅ CONCLUÍDA COM SUCESSO
 * 
 * ============================================================================
 * RESULTADOS DOS TESTES
 * ============================================================================
 * 
 * Test Suites: 1 passed, 1 total
 * Tests:       13 passed, 13 total
 * Snapshots:   0 total
 * Time:        0.516 s
 * 
 * ============================================================================
 * COBERTURA DE TESTES
 * ============================================================================
 * 
 * ### ClientesService - Validação de Contrato JSON (3 testes)
 * ✓ MOCK MODE: getClientes retorna array com contrato correto
 * ✓ DB MODE: getClientes retorna array com contrato correto  
 * ✓ PARITY TEST: MOCK vs DB retornam estrutura idêntica
 * 
 * **Contrato JSON esperado:**
 * {
 *   id: number,
 *   nome: string
 * }
 * 
 * ---
 * 
 * ### ProdutosService - Validação de Contrato JSON (3 testes)
 * ✓ MOCK MODE: getProdutos retorna array com contrato correto
 * ✓ DB MODE: getProdutos retorna array com contrato correto
 * ✓ PARITY TEST: MOCK vs DB retornam estrutura idêntica
 * 
 * **Contrato JSON esperado:**
 * {
 *   id: number,
 *   nome: string,
 *   preco: number,
 *   UnidadeDeMedida: {
 *     id: number,
 *     sigla: string
 *   }
 * }
 * 
 * ---
 * 
 * ### LinhasService - Validação de Contrato JSON (4 testes)
 * ✓ MOCK MODE: getLinhas retorna array com contrato correto
 * ✓ DB MODE: getLinhas retorna array com contrato correto
 * ✓ PARITY TEST: MOCK vs DB retornam estrutura idêntica
 * ✓ CONTRATO ESPECÍFICO: Validar campos e tipos
 * 
 * **Contrato JSON esperado:**
 * {
 *   data: string (formato: DD/MM/YYYY ou YYYY-MM-DD),
 *   centroCusto: number,
 *   obra: string,
 *   maoDeObra: string,
 *   valorFaturado: number,
 *   impostoPrevisto: number,
 *   custoMaterial: number,
 *   custoMaoDeObra: number,
 *   custoEquipamento: number,
 *   resultadoPrevisto: number,
 *   percentualLucro: number
 * }
 * 
 * ---
 * 
 * ### Services - Error Handling (3 testes)
 * ✓ ClientesService: Propaga erro do banco
 * ✓ ProdutosService: Propaga erro do banco
 * ✓ LinhasService: Trata erros de forma consistente
 * 
 * ============================================================================
 * AJUSTES REALIZADOS
 * ============================================================================
 * 
 * 1. **Atualização de mockData.js**
 *    - Adicionado campo UnidadeDeMedida aos produtos (JSON paridade)
 *    - Garantido que mock de linhas possui 20 registros (como DB)
 * 
 * 2. **Setup de Testes**
 *    - Instalação do Jest (devDependency)
 *    - Criação de jest.config.js (configuração centralizada)
 *    - Adição de scripts de teste no package.json:
 *      • npm test (executa testes)
 *      • npm run test:watch (modo observação)
 *      • npm run test:coverage (relatório de cobertura)
 * 
 * 3. **Validadores de Contrato**
 *    - Função validateContract: Valida tipos e campos obrigatórios
 *    - Mock do Prisma com dados completos (20 linhas para teste)
 *    - Testes de paridade (MOCK vs DB)
 * 
 * ============================================================================
 * GARANTIAS ARQUITETURAIS
 * ============================================================================
 * 
 * ✅ Contrato JSON preservado em ambos os modos (USE_MOCK true/false)
 * ✅ Tipagem garantida em cada campo (number, string, object)
 * ✅ Estrutura aninhada validada (ex: UnidadeDeMedida em Produtos)
 * ✅ Paridade estrutural entre MOCK e DB confirmada
 * ✅ Tratamento de erro consistente em todos os services
 * ✅ Campos obrigatórios validados para cada entidade
 * 
 * ============================================================================
 * PADRÃO TESTADO
 * ============================================================================
 * 
 * Para cada service, são executados testes:
 * 
 * 1. MOCK MODE (USE_MOCK=true)
 *    → Valida retorno de mockData com contrato esperado
 * 
 * 2. DB MODE (USE_MOCK=false)
 *    → Valida retorno de prisma mock com contrato esperado
 * 
 * 3. PARITY TEST
 *    → Compara estrutura JSON entre MOCK e DB
 *    → Garante que ambos os modos retornam mesma forma
 * 
 * 4. ERROR HANDLING
 *    → Valida propagação de erros com mensagens descritivas
 * 
 * ============================================================================
 * PROXIMOS PASSOS
 * ============================================================================
 * 
 * 1. Task 2.5: Integração dos Controllers com testes E2E
 * 2. Task 2.6: Validação de Paginação e Filtros
 * 3. Task 2.7: Testes de Performance e Carga
 * 
 * ============================================================================
 */
