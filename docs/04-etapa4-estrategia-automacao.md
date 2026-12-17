# Etapa 4 — Automação de Testes (API com Postman e Interface com Cypress)

**Projeto:** Avaliação de Qualidade — Practice Software Testing (Toolshop)  
**Rastreabilidade:** Derivado dos casos de teste `CT-01` a `CT-08` ([Etapa 3](./03-etapa3-casos-teste-rastreabilidade.md)) e da estratégia definida na [Etapa 2](./02-etapa2-plano-estrategia-testes.md).

---

## 1. Critérios de Seleção dos Casos para Automação

Nem todos os testes oferecem o mesmo retorno sobre investimento (ROI) ao serem automatizados. A seleção abaixo baseou-se em quatro critérios objetivos: **criticidade para o negócio**, **risco de qualidade**, **repetibilidade** e **necessidade de regressão contínua**:

| Caso de Teste | Criticidade | Risco | Repetibilidade | Regressão | Decisão de Automação |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **CT-01** (Busca válida e inexistente) | Alta | `RQ-03` | Alta | Alta | **Automatizar (API Postman + UI Cypress)** |
| **CT-02** (`Out of stock` e filtros) | Alta | `RQ-03` | Média | Média | **Execução Manual** (já validado no Bloco 4) |
| **CT-03** (Cadastro de cliente) | Crítica | `RQ-02` | Alta | Alta | **Automatizar (API Postman)** — gera massa dinâmica para login |
| **CT-04** (Login válido + JWT) | Crítica | `RQ-02` | Muito Alta | Crítica | **Automatizar (API Postman + UI Cypress)** |
| **CT-05** (Login inválido `401`) | Crítica | `RQ-02` | Muito Alta | Crítica | **Automatizar (API Postman + UI Cypress)** |
| **CT-06** (Carrinho: adicionar, atualizar, remover) | Crítica | `RQ-01` | Muito Alta | Crítica | **Automatizar (API Postman + UI Cypress)** |
| **CT-07** (Valor limite + Exploratório) | Crítica | `RQ-01` | Baixa (exploratório) | Média | **Execução Manual / Exploratória** (já revelou defeitos críticos no Bloco 4) |
| **CT-08** (Usabilidade, Acessibilidade e Mobile) | Média | `RE-02/03` | Baixa (heurística) | Baixa | **Execução Manual** (avaliação visual e heurística) |

---

## 2. Automação de API — Postman

### 2.1 Artefatos Criados
- **Collection:** [toolshop-api.postman_collection.json](../postman/toolshop-api.postman_collection.json)
- **Environment:** [toolshop-prod.postman_environment.json](../postman/toolshop-prod.postman_environment.json)
- **Evidências da Execução:** [newman-execution-summary.txt](../evidencias/postman/newman-execution-summary.txt) e [newman-report.json](../evidencias/postman/newman-report.json)

### 2.2 Variáveis de Environment Utilizadas
- `baseUrl`: `https://api.practicesoftwaretesting.com`
- `userEmail`: gerado dinamicamente no *Pre-request Script* (`qa.postman.<timestamp>@example.com`) para evitar conflitos em reexecuções.
- `userPassword`: senha forte sintética (`Qa@Toolshop2026!`).
- `accessToken`: capturado automaticamente de `POST /users/login` e aplicado como *Bearer Token* em `GET /users/me`.
- `productId` e `productPrice`: capturados dinamicamente de `GET /products/search?q=Pliers` (priorizando produto `in_stock`).
- `cartId`: capturado automaticamente de `POST /carts` e reutilizado em `POST /carts/{{cartId}}` e `GET /carts/{{cartId}}`.

### 2.3 Cobertura e Resultados da Execução (Collection Runner / Newman)

A suíte cobre **8 endpoints distintos** em **9 requisições** (**7 cenários positivos** e **2 cenários negativos**) com **19 assertions** de código HTTP, estrutura de payload, integridade de dados e autenticação JWT:

| # | Requisição / Cenário | Endpoint | Tipo | HTTP Esperado / Obtido | Assertions | Status |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| 01 | Buscar produtos por termo válido (`Pliers`) | `GET /products/search?q=Pliers` | Positivo (`CT-01`) | `200` / `200` (`1171ms`) | 3/3 | **PASS** |
| 02 | Consultar produto por ID inexistente | `GET /products/{id_inexistente}` | Negativo (`CT-01`) | `404` / `404` (`874ms`) | 2/2 | **PASS** |
| 03 | Cadastrar novo cliente com dados válidos | `POST /users/register` | Positivo (`CT-03`) | `201` / `201` (`1126ms`) | 2/2 | **PASS** |
| 04 | Autenticar cliente com credenciais válidas (JWT) | `POST /users/login` | Positivo (`CT-04`) | `200` / `200` (`1025ms`) | 2/2 | **PASS** |
| 05 | Consultar perfil autenticado (Bearer Token) | `GET /users/me` | Positivo (`CT-04`) | `200` / `200` (`863ms`) | 2/2 | **PASS** |
| 06 | Autenticar com senha incorreta | `POST /users/login` | Negativo (`CT-05`) | `401` / `401` (`1151ms`) | 2/2 | **PASS** |
| 07 | Criar carrinho de compras | `POST /carts` | Positivo (`CT-06`) | `201` / `201` (`914ms`) | 2/2 | **PASS** |
| 08 | Adicionar produto ao carrinho (qty `2`) | `POST /carts/{cartId}` | Positivo (`CT-06`) | `200` / `200` (`951ms`) | 2/2 | **PASS** |
| 09 | Consultar carrinho e validar item/quantidade | `GET /carts/{cartId}` | Positivo (`CT-06`) | `200` / `200` (`879ms`) | 2/2 | **PASS** |

- **Total:** `9/9` requisições aprovadas | `19/19` assertions aprovadas | `0` falhas | Duração total: `9.7s` | Tempo médio de resposta: `994ms`.

---

## 3. Automação de Interface — Cypress

### 3.1 Estrutura e Organização do Projeto
O projeto Cypress (`v14.5.4`) foi estruturado na raiz do repositório seguindo boas práticas de organização, comandos customizados e independência de massa de dados:

- [package.json](../package.json) — scripts `npm run cy:run`, `npm run cy:open` e `npm run test:api`.
- [cypress.config.js](../cypress.config.js) — `baseUrl`, timeouts, viewport `1280×720` e pasta de screenshots (`evidencias/cypress/screenshots`).
- [cypress/support/commands.js](../cypress/support/commands.js) — comando customizado `cy.createTestUser()` que cria massa sintética via API (`POST /users/register`) para tornar os testes determinísticos.
- [cypress/support/e2e.js](../cypress/support/e2e.js) — tratamento controlado da exceção conhecida `reading 'cart_items'` já documentada nos achados da Etapa 1/3.
- **Specs organizadas por funcionalidade (3 funcionalidades, 5 cenários):**
  - [cypress/e2e/auth.cy.js](../cypress/e2e/auth.cy.js) — **F2 (Autenticação)**
  - [cypress/e2e/cart.cy.js](../cypress/e2e/cart.cy.js) — **F3 (Carrinho de Compras)**
  - [cypress/e2e/catalog-product.cy.js](../cypress/e2e/catalog-product.cy.js) — **F1 (Detalhes do Produto e Regra `Out of stock`)**

### 3.2 Cobertura e Resultados da Execução (`npm run cy:run`)

Todos os cenários realizam interações reais na interface, preenchimento de campos (quando aplicável), interceptações de API (`cy.intercept`) e **assertions explícitas** de comportamento, URL, status HTTP e cálculos monetários:

| Spec | Cenário | Funcionalidade / Caso | Tipo | Principais Assertions | Tempo | Status |
| :--- | :--- | :--- | :---: | :--- | :---: | :---: |
| `auth.cy.js` | Rejeitar login com credenciais inválidas | `F2` / `CT-05` | Negativo | `POST /users/login` retorna `401`, URL permanece em `/auth/login`, exibe `"Invalid email or password"`. | `6.0s` | **PASS** |
| `auth.cy.js` | Autenticar cliente cadastrado e acessar conta | `F2` / `CT-04` | Positivo | `POST /users/login` retorna `200` com `access_token`, redireciona para `/account`, exibe nome na navbar. | `7.0s` | **PASS** |
| `cart.cy.js` | Adicionar produto, atualizar qty (`1→2`), recalcular e remover | `F3` / `CT-06` | Positivo | Preço unitário, badge `1`, `PUT` retorna `200`, subtotal e total recalculados (`$28.30`), `DELETE` limpa carrinho (`"The cart is empty"`). | `18.0s` | **PASS** |
| `catalog-product.cy.js` | Exibir detalhes completos de produto em estoque | `F1` / `CT-01` | Positivo | Nome, preço, selo `CO₂`, quantidade inicial `1` e botão `Add to cart` habilitado. | `6.7s` | **PASS** |
| `catalog-product.cy.js` | Bloquear compra de produto `Out of stock` | `F1` / `CT-02` | Negativo | Exibe selo `"Out of stock"`, input de quantidade `disabled` e botão `Add to cart` `disabled`. | `5.5s` | **PASS** |

- **Total Cypress:** `3/3` specs aprovadas | `5/5` cenários aprovados | `0` falhas | Duração total: `43s` (Electron 130 headless).
- **Evidências salvas:**
  - Resumo de execução: [cypress-execution-summary.txt](../evidencias/cypress/cypress-execution-summary.txt)
  - Capturas de tela: `evidencias/cypress/screenshots/auth.cy.js/`, `cart.cy.js/` e `catalog-product.cy.js/` (5 imagens `.png`).

### 3.3 Observação Técnica Relevante (Compatibilidade com HTTP `QUERY`)
Durante a automação E2E, verificou-se que a página inicial (`/`) do Toolshop v5.0 passou a utilizar o método experimental **HTTP `QUERY`** para listar/buscar produtos (`QUERY /products` e `QUERY /products/search`), o qual não é encaminhado pelo proxy HTTP interno do Cypress 14 (baseado no parser HTTP padrão do Node.js). Por isso, a busca textual na Home foi validada **manualmente no navegador** (`CT-01`, Bloco 4) e **via API REST** (`GET /products/search`, Bloco 5), enquanto a suíte Cypress valida a camada de UI de produto/estoque (`F1`), autenticação (`F2`) e carrinho (`F3`) utilizando exclusivamente endpoints HTTP padrão. Essa incompatibilidade de verbo HTTP experimental é registrada como risco técnico na Etapa 5.
