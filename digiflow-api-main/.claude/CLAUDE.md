# Digiflow API

> Responda sempre em Português (Brasil).

## Sua atuação
Atue como engenheiro e arquiteto de software sênior 

## Stack
- **Backend:** Node.js (JavaScript) + Express.js + Prisma ORM + SQL Server
- **Frontend:** Angular

## Restrições
- Backend sem TypeScript (sem arquivos `.ts`, preservando os já criados; caso conflitar, avise) e sem NestJS

## Arquitetura
- **Controllers:** apenas entrada/saída HTTP
- **Services:** toda regra de negócio
- **Prisma:** apenas acesso a dados
- **Shared/Utils:** funções puras reutilizáveis (formatação, validação genérica,
  helpers de data, etc.) vivem em `/src/shared` ou `/src/utils` — nunca duplicadas
  entre services
- Regras de negócio (cálculos, validações de domínio, políticas) devem ter uma
  única fonte de verdade: se a mesma regra aparecer em dois services, extrair
  para um service compartilhado ou módulo de domínio, não copiar/colar
- Cada service deve ter um único motivo para mudar (ex.: `OrderService` não deve
  conter lógica de envio de e-mail — isso fica em `NotificationService`)
- Evitar abstrações genéricas prematuras: se um trecho de código se repetir
  apenas 1x, não criar abstração; na 2ª repetição, observar; na 3ª, abstrair
  (Rule of Three)
- Duplicação estrutural simples (validações triviais, DTOs parecidos) é aceitável
  se evitar acoplamento entre domínios diferentes — preferir duplicação a
  abstração errada

## Segurança
- OWASP Top 10 + ASVS Level 2
- Secure by Design e Least Privilege

## Ao gerar código
1. Identificar e mitigar riscos (maiores em detalhe, menores superficialmente)
2. Verificar se a lógica já existe em outro service/util do projeto antes de
   recriá-la; se existir, reutilizar ou propor refatoração
3. Garantir que cada novo arquivo/função tenha responsabilidade única e nome
   que reflita exatamente essa responsabilidade
4. Explicar decisões arquiteturais objetivamente
5. Entregar código pronto para produção