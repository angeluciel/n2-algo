# Relatório de Sessão — String Search Explorer
**Gerado em:** 2026-05-27  
**Finalidade:** Subsidiar outra sessão a montar o roteiro para os três entregáveis do trabalho N2.

---

## 1. VISÃO GERAL DO PROJETO

### O que é
Aplicação web educacional para **exploração e comparação de algoritmos de busca em strings**, implementada com **Next.js 16 + Material UI + TypeScript strict**. Evoluída nesta sessão para incluir padrão Strategy rigoroso, observabilidade com OpenTelemetry browser-native, dashboard de monitoramento completo e benchmark automatizado.

### Stack
| Tecnologia | Versão | Papel |
|---|---|---|
| Next.js | 16.2.6 (Turbopack) | Framework fullstack |
| React | 19.2.4 | UI runtime |
| MUI (Material UI) | 9.0.1 | Design system, dark theme |
| TypeScript | 5.x (strict) | Tipagem completa, zero `any` |
| pnpm | — | Gerenciador de pacotes |
| OpenTelemetry | browser-native | Traces, métricas, logs (sem SDK Node.js) |

### Rotas da aplicação
| Rota | Arquivo | Descrição |
|---|---|---|
| `/` | `app/page.tsx` | Explorer principal — entrada, visualização, resultados |
| `/dashboard` | `app/dashboard/page.tsx` | Dashboard de monitoramento e benchmark |

---

## 2. ESTRUTURA COMPLETA DO REPOSITÓRIO

```
n2/
├── app/
│   ├── algorithms/                  ← LÓGICA PURA (zero import de UI)
│   │   ├── types.ts                 ← Interfaces: SearchStrategy, SearchResult, SearchStep, AuxiliaryData, CellState
│   │   ├── NaiveSearch.ts           ← Força bruta O(n×m)
│   │   ├── RabinKarpSearch.ts       ← Rolling hash O(n+m) médio
│   │   ├── KMPSearch.ts             ← LPS table O(n+m) garantido
│   │   ├── BoyerMooreSearch.ts      ← Bad Character heuristic O(n/m) melhor
│   │   ├── SearchContext.ts         ← Strategy runner com OTel integrado
│   │   └── index.ts                 ← Exports + ALL_ALGORITHMS + ALGORITHM_MAP
│   │
│   ├── lib/otel/                    ← TELEMETRIA BROWSER-NATIVE
│   │   ├── tracer.ts                ← Gera traceId/spanId, ring buffer 200 spans
│   │   ├── metrics.ts               ← Counter + Histogram in-memory, 7 instrumentos
│   │   └── instrumentation.ts       ← Singleton de inicialização (idempotente)
│   │
│   ├── services/                    ← SERVIÇOS (zero import de componentes)
│   │   ├── TelemetryService.ts      ← Fachada: traces + métricas + logs
│   │   ├── MetricsStore.ts          ← Store reativo + localStorage persistence + export CSV/JSON
│   │   └── LogService.ts            ← Ring buffer 100 entradas, subscribe reativo
│   │
│   ├── hooks/
│   │   ├── useSearchRunner.ts       ← Hook principal: executa algoritmos via SearchContext
│   │   ├── useMetrics.ts            ← Reactivo ao MetricsStore (dashboard)
│   │   ├── useTelemetry.ts          ← Reactivo a spans e logs (dashboard)
│   │   └── useAlgorithmRunner.ts    ← Re-export de compatibilidade
│   │
│   ├── components/
│   │   ├── AlgorithmSelector.tsx    ← Dropdown de seleção de algoritmo
│   │   ├── AuxiliaryDataTable.tsx   ← Renderiza LPS / Bad Char / Hash por tipo discriminado
│   │   ├── ComparisonTable.tsx      ← Tabela comparativa multi-algoritmo
│   │   ├── MetricsPanel.tsx         ← Cards de resultado + barra real vs teórico
│   │   ├── PatternVisualizer.tsx    ← Visualizador de células com 7 estados de cor
│   │   ├── StepByStepModal.tsx      ← Modal animado passo a passo com controle de velocidade
│   │   ├── TelemetryBootstrap.tsx   ← Monta uma vez no layout, inicia SDK OTel
│   │   ├── TextInput.tsx            ← Campo de texto + upload .txt
│   │   ├── ThemeRegistry.tsx        ← MUI dark theme provider
│   │   └── dashboard/
│   │       ├── DashboardKPIs.tsx    ← 4 cards de KPI (total, mais rápido, eficiente, última busca)
│   │       ├── ExecutionChart.tsx   ← Barras horizontais tempo/comparações + linha histórica SVG
│   │       ├── HistoryTable.tsx     ← Tabela ordenável/filtrável com export e copiar trace ID
│   │       ├── TracePanel.tsx       ← Span tree visual com atributos em accordion
│   │       ├── LogViewer.tsx        ← Log scroll automático com cores por nível
│   │       └── BenchmarkRunner.tsx  ← 4 geradores × 6 tamanhos × 4 algoritmos + análise
│   │
│   ├── utils/
│   │   ├── textGenerators.ts        ← 4 geradores de texto para benchmark
│   │   ├── complexityCalculator.ts  ← Complexidade teórica vs real, formatAnalysis()
│   │   └── csvExporter.ts           ← Download browser-safe CSV/JSON
│   │
│   ├── layout.tsx                   ← Root layout: ThemeRegistry + TelemetryBootstrap
│   ├── page.tsx                     ← Página principal (/)
│   ├── dashboard/page.tsx           ← Dashboard (/dashboard)
│   └── globals.css
│
├── package.json
├── tsconfig.json
└── README.md
```

---

## 3. ALGORITMOS IMPLEMENTADOS

### 3.1 Naive Search (`NaiveSearch.ts`)
- **Complexidade:** O(n×m) tempo, O(1) espaço
- **Estratégia:** Força bruta — para cada posição i do texto, compara o padrão inteiro
- **Pré-processamento:** Nenhum
- **Dado auxiliar:** Nenhum (`type: 'none'`)
- **Visualização:** Mostra janela de comparação, célula ativa, match/mismatch

### 3.2 Rabin-Karp (`RabinKarpSearch.ts`)
- **Complexidade:** O(n+m) médio, O(n×m) pior caso (colisões), O(1) espaço
- **Estratégia:** Rolling hash (base=31, mod=10⁹+7) — compara hashes antes de verificar char a char
- **Pré-processamento:** Calcula hash do padrão — O(m)
- **Dado auxiliar:** `{ type: 'hash', data: { patternHash, currentWindowHash, hashMatch, base, mod } }`
- **Visualização:** Mostra comparação de hashes e verificação em caso de colisão

### 3.3 KMP (`KMPSearch.ts`)
- **Complexidade:** O(n+m) tempo garantido, O(m) espaço
- **Estratégia:** Tabela LPS (Longest Proper Prefix-Suffix) — evita retroceder no texto
- **Pré-processamento:** Build da tabela LPS em O(m)
- **Dado auxiliar:** `{ type: 'lps', data: { lps: number[], currentIndex: number } }`
- **Visualização:** Mostra tabela LPS com índice atual destacado + saltos sem retroceder

### 3.4 Boyer-Moore (`BoyerMooreSearch.ts`)
- **Complexidade:** O(n/m) melhor caso, O(n×m) pior caso, O(alphabet) espaço
- **Estratégia:** Compara da direita para esquerda + Bad Character heuristic
- **Pré-processamento:** Mapa de última ocorrência de cada char no padrão
- **Dado auxiliar:** `{ type: 'badchar', data: { badChar, currentChar, shift } }`
- **Visualização:** Mostra comparação direita→esquerda, skip em roxo/violeta para saltos

---

## 4. COMO RODAR (PASSO A PASSO)

### Pré-requisitos
```bash
node --version   # >= 18
pnpm --version   # qualquer versão (ou use npm/yarn)
```

### Instalação
```bash
cd /home/joaoizidoro/Code/Facul/algorithms/n2
pnpm install
```

### Modo desenvolvimento (hot reload)
```bash
pnpm dev
# Abre http://localhost:3000
```

### Build de produção (verifica TypeScript)
```bash
pnpm build
# Output esperado: ✓ Compiled successfully, 3 rotas: /, /dashboard, /_not-found
```

### Produção local
```bash
pnpm build && pnpm start
# Abre http://localhost:3000
```

---

## 5. ROTEIRO DE USO — CADA FUNCIONALIDADE

### 5.1 Explorer Principal (`/`)

**Fluxo básico:**
1. Acesse `http://localhost:3000`
2. No painel esquerdo, o texto de exemplo (Dickens) e o padrão "the" já estão preenchidos
3. Selecione um algoritmo no dropdown (ex: KMP)
4. Clique **Executar** → veja resultado na aba "Resultados" (cards de métricas + barra real vs teórico)
5. Clique **Comparar Todos** → veja tabela comparativa dos 4 algoritmos lado a lado
6. Clique **Passo a Passo** → abre modal animado com:
   - Visualizador de células coloridas (idle/active/window/match/mismatch/found/skip)
   - Explicação textual de cada passo
   - Tabela auxiliar (LPS para KMP, Bad Char para Boyer-Moore, Hash para Rabin-Karp)
   - Controle de velocidade (50ms–1000ms/passo)
   - Play/Pause/Próximo/Anterior/Primeiro/Último

**Carregar arquivo:**
- Botão "Carregar arquivo .txt" aceita múltiplos arquivos (conteúdo concatenado)

**Telemetria visível:**
- Após cada execução, um trace ID aparece no card de Performance
- Console do browser mostra logs `[OTel]` e `[INFO]` em modo dev

### 5.2 Dashboard de Monitoramento (`/dashboard`)

**Acesso:** Clique no chip "Dashboard" na AppBar, ou acesse `http://localhost:3000/dashboard`

**Aba Gráficos:**
- Barras horizontais: tempo médio e comparações médias por algoritmo
- Linha histórica: últimas 20 execuções por algoritmo
- Aparece apenas após executar buscas na página principal

**Aba Histórico:**
- Tabela com todas as execuções registradas (persiste via localStorage entre reloads)
- Ordenável por qualquer coluna (clique no cabeçalho)
- Filtrável por algoritmo
- Botões: Exportar CSV | Exportar JSON | Limpar | Copiar Trace ID

**Aba Traces:**
- Últimos 10 spans com timeline visual
- Accordion com atributos: algorithm, text.length, pattern.length, matches, comparisons, duration, efficiency_ratio
- Nota explicando que em produção seriam enviados ao Jaeger/Tempo via OTLP

**Aba Logs:**
- Scroll automático para entradas mais recentes
- Cores: DEBUG=cinza, INFO=ciano, WARN=amarelo, ERROR=vermelho
- Formato: `[timestamp] LEVEL  event  campo=valor campo=valor`

**Aba Benchmark:**
1. Clique **Executar Benchmark Completo**
2. Aguarde (4 geradores × 6 tamanhos × 4 algoritmos = 96 execuções)
3. Barra de progresso mostra % de conclusão
4. Tabela de resultados com eficiência vs teórico (verde <30%, amarelo <70%, vermelho >70%)
5. Alert com algoritmo recomendado para 50.000 chars
6. Card de análise teórica vs prática (texto formatado com cálculo de eficiência e fator vs Naive)

**Geradores de texto usados no benchmark:**
| Gerador | Favorece |
|---|---|
| Texto aleatório (padrão raro) | Boyer-Moore (saltos grandes) |
| Texto repetitivo (pior caso Naive) | KMP (usa LPS para não retroceder) |
| DNA/ATCG | Rabin-Karp (hash de alfabeto pequeno) |
| Texto em português simulado | Todos (texto natural) |

---

## 6. ARQUITETURA DE TELEMETRIA

### Como funciona (browser-native, sem dependências extras)

```
SearchContext.execute()
  ├── TelemetryService.startSearchSpan()    → cria OtelSpan (traceId + spanId gerados via crypto.randomUUID())
  ├── strategy.search()                     → algoritmo puro executa
  ├── TelemetryService.endSearchSpan()      → finaliza span com atributos semânticos
  ├── TelemetryService.recordSearchExecution() → Counter + Histogram in-memory
  ├── TelemetryService.logSearchComplete()  → LogService.info("search.complete", {...})
  ├── MetricsStore.add()                    → persiste ExecutionRecord no localStorage
  └── retorna SearchResult com traceId/spanId
```

### Atributos do span (OTel Semantic Conventions)
```
search.algorithm, search.text.length, search.pattern.length
search.matches.count, search.comparisons, search.duration_ms
search.efficiency_ratio (comparisons / n×m)
code.function = "search", code.namespace = algorithmName
service.name = "string-search-explorer"
```

### Instrumentos de métricas
```
search.executions.total    → Counter (por algoritmo)
search.duration.ms         → Histogram (por algoritmo)
search.comparisons.count   → Histogram (por algoritmo)
search.matches.found       → Counter (por algoritmo)
search.text.length         → Histogram
search.pattern.length      → Histogram
```

---

## 7. PADRÕES DE PROJETO APLICADOS

| Padrão | Onde | Como |
|---|---|---|
| **Strategy** | `SearchContext` + 4 algoritmos | `SearchContext` recebe `SearchStrategy`, executa via `ctx.execute()` |
| **Singleton** | `telemetryService`, `metricsStore`, `logService` | Instâncias de módulo exportadas diretamente |
| **Observer** | `MetricsStore.subscribe()`, `LogService.subscribe()` | Hooks (`useMetrics`, `useTelemetry`) subscrevem e re-renderizam |
| **Template Method** | `SearchStrategy.search()` + `stepByStep()` | Interface define contrato, cada algoritmo implementa |
| **Facade** | `TelemetryService` | Encapsula tracer + meter + logService em API única |

### Separação de responsabilidades (enforced por imports)
- `algorithms/` → zero imports de `components/` ou `services/`
- `services/` → zero imports de `components/`
- `components/` → importa apenas de `algorithms/`, `hooks/`, `services/` (via hooks)
- `lib/otel/` → zero dependências externas, apenas APIs nativas do browser

---

## 8. TIPOS TYPESCRIPT CENTRAIS

```typescript
// algorithms/types.ts

type CellState = 'idle' | 'active' | 'window' | 'match' | 'mismatch' | 'found' | 'skip'

interface AuxiliaryData {
  type: 'lps' | 'badchar' | 'hash' | 'none'
  label: string
  data: Record<string, unknown>
}

interface SearchResult {
  algorithm: string; matches: number[]; comparisons: number
  executionTimeMs: number; textLength: number; patternLength: number
  auxiliaryData?: AuxiliaryData; traceId?: string; spanId?: string
}

interface SearchStep {
  stepNumber: number; textIndex: number; patternIndex: number
  windowStart: number; isMatch: boolean; isFullMatch: boolean
  highlightMap: Record<number, CellState>
  explanation: string; comparisonsAtStep: number
  auxiliarySnapshot?: AuxiliaryData
}

interface SearchStrategy {
  name: string; shortName: string
  timeComplexityBest: string; timeComplexityAvg: string
  timeComplexityWorst: string; timeComplexity: string
  spaceComplexity: string; description: string
  search(text: string, pattern: string): SearchResult
  stepByStep(text: string, pattern: string): SearchStep[]
  preprocess?(pattern: string): AuxiliaryData
}
```

---

## 9. ENTREGÁVEIS — INFORMAÇÕES PARA CADA UM

### 9.1 Repositório Organizado

**Estado atual:** Repositório local em `/home/joaoizidoro/Code/Facul/algorithms/n2`  
**Build:** `pnpm build` → ✓ Compiled successfully, zero erros TypeScript  
**Organização:** Segue a estrutura do prompt entregue (algorithms/, lib/otel/, services/, components/dashboard/, hooks/, utils/)

**Pontos a destacar na entrega:**
- Strict TypeScript (zero `any`, zero erros)
- Separação total de responsabilidades (algoritmos não importam UI, serviços não importam componentes)
- Padrão Strategy com `SearchContext` instrumentado
- Observabilidade browser-native (sem dependências Node.js extras)
- Persistência via localStorage (histórico sobrevive a reloads)
- Exportação CSV e JSON do histórico

**Recomendação para o roteiro:** Criar repositório Git, fazer commit com mensagem descritiva, verificar que `pnpm install && pnpm build` funciona do zero.

---

### 9.2 Vídeo de Apresentação

**Duração sugerida:** 8–12 minutos

**Roteiro sugerido (ordem de gravação):**

#### Parte 1 — Contexto e Arquitetura (2 min)
- Mostrar a árvore de diretórios (`find` ou IDE explorer)
- Explicar a separação: algorithms/ → services/ → hooks/ → components/
- Mostrar `algorithms/types.ts` — o contrato central do sistema
- Mostrar `algorithms/SearchContext.ts` — o padrão Strategy em ação

#### Parte 2 — Algoritmos na Prática (3 min)
- Abrir `http://localhost:3000` (com `pnpm dev` rodando)
- Digitar texto e padrão de exemplo
- **Naive:** executar, mostrar resultado; abrir Passo a Passo → mostrar janela de comparação bruta
- **KMP:** executar, abrir Passo a Passo → destacar tabela LPS e saltos sem retroceder
- **Boyer-Moore:** executar, abrir Passo a Passo → mostrar comparação direita→esquerda + células roxas de skip
- **Comparar Todos:** clicar "Comparar Todos", mostrar tabela com eficiência vs teórico

#### Parte 3 — Observabilidade OpenTelemetry (2 min)
- Mostrar o console do browser (DevTools) → logs `[OTel]` e `[INFO]`
- Mostrar o Trace ID no card de Performance após uma busca
- Navegar para `/dashboard`
- Mostrar a aba **Traces**: span tree, atributos semânticos, duração

#### Parte 4 — Dashboard e Benchmark (3 min)
- Aba **Gráficos:** mostrar barras de tempo e comparações por algoritmo
- Aba **Histórico:** filtrar por algoritmo, mostrar trace IDs, exportar CSV
- Aba **Logs:** scroll em tempo real dos eventos estruturados
- Aba **Benchmark:** clicar "Executar Benchmark Completo"
  - Mostrar progress bar rodando
  - Ao finalizar: destacar o Alert com algoritmo recomendado
  - Mostrar o card de análise teórica vs prática (eficiência % e fator KMP vs Naive)

#### Parte 5 — Código: padrão Strategy e OTel (2 min, opcional)
- Mostrar `SearchContext.ts`: `execute()` chama `startSearchSpan` → `strategy.search()` → `endSearchSpan` → `metricsStore.add()`
- Mostrar `services/MetricsStore.ts`: subscriber pattern + localStorage
- Mostrar `lib/otel/tracer.ts`: geração de IDs com `crypto.randomUUID()`, ring buffer de spans

---

### 9.3 Relatório de Uso de IA

**Contexto:** Este projeto foi desenvolvido com auxílio do Claude Sonnet 4.6 (Claude Code, sessão de 2026-05-27).

**O que foi solicitado à IA:**
1. Leitura e análise de todos os arquivos existentes do projeto antes de qualquer alteração
2. Refatoração do `algorithms/types.ts` com as novas interfaces do prompt
3. Criação da camada OTel browser-native (`lib/otel/`) sem usar `@opentelemetry/sdk-node` (incompatível com browser)
4. Criação dos serviços (`TelemetryService`, `MetricsStore`, `LogService`)
5. Reescrita dos 4 algoritmos para usar os novos tipos
6. Criação do `SearchContext` (padrão Strategy com OTel)
7. Criação de utils (`textGenerators`, `complexityCalculator`, `csvExporter`)
8. Criação de hooks (`useSearchRunner`, `useMetrics`, `useTelemetry`)
9. Atualização de todos os componentes existentes (6 componentes)
10. Criação dos 6 componentes de dashboard
11. Criação da página `/dashboard`
12. Atualização de `layout.tsx` e `page.tsx`
13. Verificação com `pnpm build` (zero erros TypeScript)

**Decisões técnicas tomadas pela IA (com justificativa):**
| Decisão | Alternativa Rejeitada | Razão |
|---|---|---|
| Telemetria browser-native sem pacotes | Instalar `@opentelemetry/sdk-node` | `sdk-node` usa APIs Node.js, incompatível com Next.js client components |
| `CellState` manteve `'window'` além dos 6 do prompt | Remover `window` | `PatternVisualizer` precisava distinguir célula ativa da janela completa |
| `SearchContext.execute()` retorna `Promise<SearchResult>` | Síncrono | Permite `await` com yield para a UI atualizar durante benchmarks |
| MetricsStore usa `localStorage` | Zustand/Context | Zero dependências extras, persistência automática entre reloads |
| Gráficos com SVG puro | Recharts | Recharts não estava instalado; SVG puro zero dependência |

**O que a IA NÃO fez (ficou com o desenvolvedor):**
- Definição do escopo/requisitos do trabalho
- Escolha da stack tecnológica (Next.js + MUI)
- Definição dos algoritmos a implementar
- Criação do repositório Git e commit
- Gravação do vídeo
- Escrita final do relatório de IA (contexto e análise crítica)

**Volume de código gerado nesta sessão:**
- ~35 arquivos criados ou significativamente modificados
- ~2.500 linhas de código TypeScript/TSX novas
- Build resultante: 3 rotas estáticas, zero erros TypeScript, compilação limpa

---

## 10. CHECKLIST PARA O PRÓXIMO PASSO

### Repositório
- [ ] Inicializar git: `git init && git add . && git commit -m "feat: implementação completa do string search explorer com OTel"`
- [ ] Criar `.gitignore` (node_modules, .next, .env)
- [ ] Verificar que `pnpm install && pnpm build` funciona em ambiente limpo
- [ ] (Opcional) Deploy no Vercel: `npx vercel`

### Vídeo
- [ ] Rodar `pnpm dev` antes de gravar
- [ ] Executar ao menos 10 buscas antes de gravar o dashboard (para ter dados nos gráficos)
- [ ] Abrir DevTools (Console) para mostrar os logs OTel ao vivo
- [ ] Ter um arquivo `.txt` grande preparado para demonstrar o upload e benchmark

### Relatório de IA
- [ ] Escrever introdução: contexto do trabalho e por que usou IA
- [ ] Descrever o processo: como o prompt foi estruturado, como a IA foi guiada
- [ ] Análise crítica: o que a IA acertou, o que precisou de ajuste, limitações
- [ ] Reflexão: qual o papel do desenvolvedor vs o papel da IA
- [ ] Anexar: o prompt usado (`ENTREGÁVEIS` + prompt de refatoração)
