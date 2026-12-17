# Etapa 2 — Plano e Estratégia de Testes

**Projeto:** Avaliação de Qualidade — Practice Software Testing (Toolshop)  
**Versão analisada:** Frontend Angular 20.0.5 (`v5.0` no título / `v2.5` no rodapé) | API `Toolshop API 5.0.0` (OpenAPI 3.2)  
**Rastreabilidade:** Derivado das funcionalidades `F1`, `F2` e `F3`, histórias `HU-01` a `HU-03`, critérios `CA-01` a `CA-06` e riscos `RQ-01` a `RQ-03` definidos na [Etapa 1](./01-etapa1-analise-produto-vv.md).

---

## 1. Objetivo e Escopo dos Testes

### 1.1 Objetivo
Avaliar tecnicamente a qualidade das funcionalidades críticas selecionadas da plataforma **Toolshop**, identificar defeitos funcionais, de contrato e de usabilidade, construir uma base sustentável de testes automatizados (API e UI) para regressão e fornecer evidências objetivas para a decisão de liberação (**Quality Gate**).

### 1.2 Funcionalidades Dentro e Fora do Escopo

| Categoria | Itens | Justificativa |
| :--- | :--- | :--- |
| **Dentro do Escopo (In-Scope)** | • **F1 — Catálogo, Busca e Filtragem:** pesquisa por texto, ordenação (nome, preço, CO₂), filtros (categoria, marca, preço, eco-friendly), paginação, página de detalhes e sinalização `Out of stock`.<br>• **F2 — Cadastro e Autenticação:** registro de novo cliente (`/auth/register`), política de senha, login (`/auth/login`), emissão/validação de JWT (`POST /users/login`, `GET /users/me`).<br>• **F3 — Carrinho e Checkout:** adição de produto, atualização de quantidade (`1`–`99`), remoção de item, recálculo de subtotal/total e navegação pelas etapas de checkout (`/checkout`).<br>• **Testes de API (Postman)** e **Testes E2E de UI (Cypress)** sobre os fluxos prioritários acima. | Concentram o maior valor de negócio, risco financeiro e repetibilidade para regressão automatizada. |
| **Fora do Escopo (Out-of-Scope)** | • Módulo de aluguéis (`Rentals`), formulário de contato (`Contact`), comparação de produtos (`Compare`) e lista de favoritos (`Favourites`).<br>• Painel administrativo (CRUD de marcas, categorias, produtos e faturas por admin).<br>• Integração real com gateways de pagamento externos e login federado OAuth (`Sign in with Google`).<br>• **Testes de carga, estresse, pico e testes invasivos de segurança (pentest, SQLi, XSS ofensivo, brute-force).** | Fora das 3 funcionalidades priorizadas ou expressamente vedados por política de uso responsável em ambiente público compartilhado. |

---

## 2. Ambiente, Ferramentas e Massa de Dados

### 2.1 Ambiente de Testes
- **Aplicação Web (UI):** `https://practicesoftwaretesting.com/`
- **API REST (Backend):** `https://api.practicesoftwaretesting.com`
- **Documentação Swagger/OpenAPI:** `https://api.practicesoftwaretesting.com/api/documentation`
- **Sistema Operacional / Navegador:** Windows com navegador Chromium/Chrome atualizado e DevTools (Console e Network) para inspeção técnica.
- **Restrição do ambiente:** Por se tratar de um ambiente público e compartilhado (sujeito a reset periódico e a dados criados por outros usuários, como a marca residual `"Test Brand 1797290314410 Updated"`), todos os testes devem ser **não destrutivos** e **autossuficientes**.

### 2.2 Ferramentas
| Finalidade | Ferramenta | Uso no Projeto |
| :--- | :--- | :--- |
| Testes manuais e exploratórios | Navegador Chromium + DevTools | Execução dos cenários manuais, captura de evidências, análise de console e requisições HTTP. |
| Automação de API | **Postman** (Collection + Environment) e **Newman** (CLI) | Execução automatizada de cenários positivos/negativos de API com variáveis, autenticação e assertions. |
| Automação de Interface (UI) | **Cypress** | Suíte E2E automatizada cobrindo fluxos críticos de UI com interações reais e assertions. |
| Documentação e Versionamento | Markdown + Git / GitHub | Consolidação dos artefatos, rastreabilidade, controle de versão e entrega final. |

### 2.3 Estratégia de Massa de Dados
- **Usuários sintéticos:** E-mails gerados dinamicamente com timestamp/sufixo único (ex.: `qa.teste.<timestamp>@example.com`) para evitar colisões (`422`/`409`) em execuções repetidas de cadastro e login.
- **Senhas de teste:** Combinações válidas aderentes à política (ex.: `Qa@Toolshop2026!`) e inválidas controladas para particionamento de equivalência e valor limite (ex.: `12345`, `Abcdef1` sem símbolo).
- **Produtos de referência:** Consulta dinâmica via API (`GET /products`) ou seleção de itens conhecidos em estoque (ex.: `Combination Pliers`, `$14.15`) e fora de estoque (ex.: `Long Nose Pliers`, `Out of stock`) para evitar fragilidade por IDs fixos após eventuais resets do ambiente.
- **Dados de carrinho/checkout:** Quantidades dentro do limite (`1`, `2`, `99`) e fora do limite (`0`, `-1`, `100`). Nenhum dado pessoal real (PII) será utilizado.

---

## 3. Papéis e Responsabilidades

| Papel | Responsabilidades na Estratégia | Atuação nesta Atividade |
| :--- | :--- | :--- |
| **Analista de QA** | Análise do produto, revisão estática, elaboração do plano e casos de teste, execução manual/exploratória, automação (Postman e Cypress), registro de defeitos, métricas e emissão do parecer de Quality Gate. | **Executado integralmente** nesta entrega. |
| **Desenvolvimento (Dev)** | Implementação de testes unitários e de integração em código-fonte, correção dos defeitos reportados e alinhamento da documentação OpenAPI com o backend. | **Externo / Sem acesso** ao código-fonte neste escopo. |
| **Product Owner / Negócio (PO)** | Validação formal dos critérios propostos (`[Critério Proposto]`), priorização de riscos de negócio e decisão final de aceite de release. | **Stakeholder de referência** (critérios formalizados como propostos pelo QA). |
| **Infraestrutura / DevOps** | Manutenção de ambientes isolados (QA/Staging), pipelines CI/CD e autorização de testes de carga/segurança em ambiente dedicado. | **Externo / Sem acesso** (ambiente público gerido por terceiros). |

---

## 4. Riscos e Prioridades

### 4.1 Priorização Baseada em Risco (Risk-Based Testing)

| Prioridade | Risco Associado | Funcionalidades / Cenários Cobertos | Intensidade de Teste |
| :---: | :--- | :--- | :--- |
| **P1 — Crítica** | `RQ-01` (Carrinho/Checkout) e `RQ-02` (Cadastro/Login) | Adição/atualização/remoção no carrinho, cálculo de totais, limites de quantidade, cadastro com senha válida/inválida, login válido/inválido e token JWT. | Testes manuais, exploratórios, automação de API (Postman) e automação de UI (Cypress). |
| **P2 — Alta** | `RQ-03` (Catálogo/Busca/Filtros) | Busca por termo existente/inexistente, filtros de categoria/marca/eco-friendly, ordenação e bloqueio de compra para `Out of stock`. | Testes manuais, automação de API (`GET /products`) e automação de UI (Cypress). |
| **P3 — Média** | Achados `RE-01` a `RE-06` (Usabilidade, Acessibilidade e Contrato) | Verificação de mensagens de erro, acessibilidade básica (labels/ARIA), responsividade e conformidade de respostas de erro na API. | Revisão estática, testes não funcionais leves e verificação contínua no DevTools. |

### 4.2 Riscos do Projeto de Testes e Mitigação
- **Reset ou poluição do ambiente público:** Mitigado com geração dinâmica de e-mails, busca dinâmica de IDs de produtos na automação e independência entre casos de teste.
- **Ausência de requisitos formais completos:** Mitigado pela marcação explícita de critérios propostos (`[Critério Proposto]`) e validação cruzada entre UI e documentação Swagger.
- **Intermitência de rede ou renderização assíncrona (Angular):** Mitigado no Cypress com esperas baseadas em estado/interceptação de rede (sem `cy.wait` fixos desnecessários).

---

## 5. Níveis de Teste e Matriz de Executabilidade

A estratégia cobre os **quatro níveis de teste**, diferenciando claramente o que pode ser **efetivamente executado** no ambiente público daquilo que **depende de acesso adicional** (código-fonte, infraestrutura ou stakeholders):

| Nível | Aplicação ao Produto (Toolshop) | Executável neste Escopo? | Dependência para Execução Completa |
| :--- | :--- | :---: | :--- |
| **Unidade** | Validação isolada de funções puras e componentes: cálculo de subtotal/total do carrinho, validação de regex/complexidade de senha, validação de intervalo de quantidade (`1`–`99`), formatação de parâmetros de filtro/ordenação e tratamento de estado nulo (`cart_items`). | **Não** *(apenas especificado)* | Acesso ao **código-fonte** (Angular e backend Laravel/API) e execução de suítes unitárias (ex.: Karma/Jest e PHPUnit). |
| **Integração** | Verificação da comunicação entre serviços e camadas: contratos REST entre frontend e API (`/users/register`, `/users/login`, `/products`, `/carts`), propagação de token JWT no header `Authorization`, persistência de itens no carrinho entre chamadas e autopreenchimento de endereço por país/CEP. | **Parcial (API e UI↔API)** | A integração via **contratos HTTP públicos** é executável com Postman e DevTools; testes de integração de camadas internas (API ↔ Banco de Dados / filas / gateway) dependem de acesso ao **código-fonte e infraestrutura**. |
| **Sistema** | Validação dos fluxos completos ponta a ponta no sistema publicado: busca → detalhe do produto → adição ao carrinho → alteração de quantidade → avanço no checkout; cadastro → login → acesso à conta. | **Sim (Manual + Cypress)** | Executável integralmente na URL pública (exceto fluxos restritos como pagamento real ou OAuth externo). |
| **Aceitação** | Verificação do atendimento às histórias de usuário (`HU-01` a `HU-03`) e critérios BDD/Gherkin (`CA-01` a `CA-06`), avaliando aderência ao negócio e prontidão para release. | **Parcial (Validação Técnica pelo QA)** | A validação técnica dos critérios propostos é executável pelo QA; o **UAT formal (User Acceptance Testing)** com aceite oficial depende de **stakeholders (PO e usuários reais)**. |

---

## 6. Tipos de Teste (Funcionais e Não Funcionais)

| Tipo de Teste | Abordagem Aplicada ao Toolshop | Executável no Ambiente Público? | Restrições / Observações |
| :--- | :--- | :---: | :--- |
| **Funcional** | Testes caixa-preta (particionamento de equivalência, valor limite, regras de negócio) e exploratórios em UI e API. | **Sim** | Foco principal da suíte manual, Postman e Cypress. |
| **Usabilidade** | Avaliação de clareza de mensagens de erro, feedback visual (toasts), consistência de labels obrigatórios (`*`), contraste/foco e atributos de acessibilidade (`aria-label`, `aria-required`). | **Sim (Heurística)** | Testes formais com painel de usuários dependem de stakeholders. |
| **Desempenho** | Observação passiva de tempos de resposta de endpoints chave (`GET /products`, `POST /users/login`, `POST /carts`) e fluidez de renderização/atualização do carrinho via DevTools e Postman (ex.: tempo < 2000 ms por requisição individual). | **Parcial (Passivo)** | **Proibido executar testes de carga, estresse ou volume** no ambiente público. |
| **Segurança** | Verificações **não invasivas**: bloqueio de acesso sem token (`401` em `GET /users/me`), rejeição de credenciais inválidas sem vazamento de informação, validação da política de senha e verificação de HTTPS/headers básicos. | **Parcial (Não invasivo)** | **Proibido executar testes invasivos** (SQL Injection, XSS ofensivo, força bruta, fuzzing agressivo). |
| **Compatibilidade** | Validação de layout responsivo e funcionalidade crítica em resoluções Desktop (ex.: `1280×720`) e Mobile (ex.: `390×844`) no navegador Chromium. | **Sim (Parcial)** | Matriz multi-navegador completa (Safari/Firefox/dispositivos físicos) depende de infraestrutura de grid (ex.: BrowserStack). |

---

## 7. Critérios de Entrada, Saída e Suspensão

### 7.1 Critérios de Entrada (Entry Criteria)
1. Aplicação web (`https://practicesoftwaretesting.com/`) e API (`https://api.practicesoftwaretesting.com`) acessíveis e respondendo normalmente.
2. Histórias de usuário (`HU-01` a `HU-03`) e critérios de aceitação (`CA-01` a `CA-06`) definidos e revisados.
3. Casos de teste especificados e rastreados aos critérios de aceitação.
4. Ferramentas configuradas e operacionais (navegador, Postman/Newman e Cypress).

### 7.2 Critérios de Saída (Exit Criteria)
1. 100% dos 8 casos de teste especificados com rastreabilidade completa.
2. Execução manual concluída de no mínimo 3 casos de teste prioritários com evidências registradas.
3. Collection Postman executada com sucesso no Collection Runner/Newman (≥ 3 endpoints, 4 cenários: 2 positivos e 2 negativos) e evidências anexadas.
4. Suíte Cypress executada (≥ 2 funcionalidades, ≥ 3 cenários positivos e negativos com assertions reais) e evidências anexadas.
5. Rodada de regressão realizada, defeitos reais documentados com severidade/prioridade, métricas consolidadas e parecer final (**Quality Gate**) emitido.

### 7.3 Critérios de Suspensão e Retomada
- **Suspensão:** Indisponibilidade prolongada (`5xx` / timeout) da aplicação pública ou bloqueio generalizado de login/carrinho que impeça a execução dos fluxos críticos.
- **Retomada:** Restabelecimento comprovado da disponibilidade da UI e da API (`GET /products` retornando `200`).

---

## 8. Estratégia de Execução Manual e Automatizada

| Camada / Modalidade | O que será executado | Por quê (Critério de Decisão) |
| :--- | :--- | :--- |
| **Execução Manual e Exploratória** | Casos de teste de exploração de catálogo/usabilidade, validação de valor limite em UI, verificação de comportamento de `Out of stock`, inspeção de console/network e avaliação não funcional (usabilidade/compatibilidade). | Permite percepção humana de layout, acessibilidade, mensagens confusas e descoberta de defeitos inesperados (como erros de console e atrasos visuais). |
| **Automação de API (Postman)** | Cenários de alto risco e alta repetibilidade na camada de serviço: listagem/busca de produtos (`GET /products`), autenticação válida e inválida (`POST /users/login`), criação/consulta de carrinho (`POST /carts`, `GET /carts/{cartId}`) e acesso autenticado (`GET /users/me`). | Execução rápida, estável e independente da UI; ideal para validar contratos HTTP, autenticação JWT e regressão contínua de backend. |
| **Automação de UI (Cypress)** | Jornadas críticas do usuário final: busca e filtragem no catálogo (positivo e sem resultados), autenticação (login inválido/válido) e adição/atualização de quantidade no carrinho com validação de recálculo de total. | Garante que a integração real entre interface Angular e API funcione ponta a ponta nos fluxos que impactam diretamente a receita. |
| **Regressão** | Reexecução integral das suítes automatizadas (Postman + Cypress) + verificação manual dos fluxos afetados após a coleta de achados. | Confirma estabilidade dos resultados e detecta comportamentos intermitentes antes da emissão do Quality Gate. |
