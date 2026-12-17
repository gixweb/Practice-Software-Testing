# Avaliação Técnica de QA — Practice Software Testing (Toolshop)

**Repositório Oficial da Entrega:** https://github.com/gixweb/Verificacao-e-Validacao-de-Software-Ativ

Repositório completo da avaliação de qualidade da plataforma de e-commerce **Practice Software Testing — Toolshop** (`https://practicesoftwaretesting.com/` e `https://api.practicesoftwaretesting.com/api/documentation`), cobrindo desde a análise do produto e revisão estática até a automação de API (Postman/Newman), automação E2E de interface (Cypress), gestão de defeitos, métricas e parecer final de **Quality Gate**.

---

## Estrutura do Repositório

```text
qa-practicesoftwaretesting/
├── docs/
│   ├── RELATORIO-FINAL-QA.md                       # Documento consolidado completo (Etapas 1 a 5)
│   ├── 01-etapa1-analise-produto-vv.md             # Etapa 1: Análise do Produto, HUs, CAs, Riscos, Revisão Estática e V&V
│   ├── 02-etapa2-plano-estrategia-testes.md        # Etapa 2: Plano de Testes, 4 Níveis e Tipos Funcionais/Não Funcionais
│   ├── 03-etapa3-casos-teste-rastreabilidade.md    # Etapa 3: 8 Casos de Teste, Caixa-Branca e Matriz de Rastreabilidade
│   ├── 04-etapa4-estrategia-automacao.md           # Etapa 4: Seleção para Automação, Postman e Cypress
│   └── 05-etapa5-defeitos-metricas-quality-gate.md # Etapa 5: Regressão, Defeitos, Métricas, Princípios e Quality Gate
├── postman/
│   ├── toolshop-api.postman_collection.json        # Collection exportada do Postman (9 reqs / 8 endpoints / 19 assertions)
│   └── toolshop-prod.postman_environment.json      # Environment exportado do Postman
├── cypress/
│   ├── e2e/
│   │   ├── auth.cy.js                              # F2: Login inválido (401) e Login válido (200 + JWT)
│   │   ├── cart.cy.js                              # F3: Carrinho (adicionar, atualizar qty 1→2, recalcular e remover)
│   │   └── catalog-product.cy.js                   # F1: Detalhe de produto em estoque e bloqueio Out of stock
│   └── support/
│       ├── commands.js                             # Comando customizado cy.createTestUser()
│       └── e2e.js                                  # Configuração global de suporte
├── evidencias/
│   ├── manual/                                     # Relatório e captura de tela da execução manual
│   ├── postman/                                    # Relatórios CLI e JSON do Newman (Collection Runner)
│   └── cypress/                                    # Resumo de execução e capturas de tela (.png)
├── cypress.config.js                               # Configuração do Cypress
├── package.json                                    # Dependências e scripts de execução
└── README.md                                       # Instruções de uso e visão geral
```

---

## Pré-requisitos

- **Node.js** `v18+` (testado em `v24.21.0`) e **npm**
- **Postman Desktop** *(opcional, para execução visual via Collection Runner)*

---

## Como Executar os Testes Automatizados

### 1. Instalar dependências
Na raiz do projeto:
```bash
npm install
```

### 2. Executar Automação de API (Postman / Newman)
**Via CLI (Newman):**
```bash
npm run test:api
```
Os resultados serão exibidos no terminal e exportados em `evidencias/postman/newman-report.json`.

**Via Postman Desktop (Collection Runner):**
1. Abra o Postman e clique em **Import**.
2. Importe os dois arquivos da pasta `postman/`:
   - `toolshop-api.postman_collection.json`
   - `toolshop-prod.postman_environment.json`
3. Selecione o Environment **`Toolshop API — Production`** no canto superior direito.
4. Clique nos três pontos da Collection **`Toolshop API — QA Automation Suite`** → **Run collection** → **Run**.

### 3. Executar Automação de Interface (Cypress)
**Em modo headless (terminal):**
```bash
npm run cy:run
```
**Em modo interativo (interface gráfica do Cypress):**
```bash
npm run cy:open
```
As capturas de tela de evidência são gravadas automaticamente em `evidencias/cypress/screenshots/`.

---

## Resumo dos Resultados e Quality Gate

- **Casos de Teste Planejados / Executados:** `8 / 8` (`6` aprovados — `75,0%` | `2` reprovados — `25,0%` | `0` bloqueados)
- **Testes Automatizados:** `14` (`9` cenários/requisições Postman com `19` assertions + `5` cenários E2E Cypress)
- **Defeitos Reais Registrados:** `5` (`1` Crítico, `1` Alto, `2` Médios, `1` Baixo)
- **Parecer Final (Quality Gate):** **`GO WITH RESTRICTIONS`** — condicionado obrigatoriamente à correção e reteste pré-release de **`DEF-01` (Crítico)** e **`DEF-02` (Alto)** na jornada de carrinho/checkout (caso contrário, converte-se em `NO-GO`).

Consulte o documento completo em [`docs/RELATORIO-FINAL-QA.md`](./docs/RELATORIO-FINAL-QA.md).
