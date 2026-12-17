# Relatório Final de Avaliação Técnica de QA — Practice Software Testing (Toolshop)

**Aplicação Avaliada:** https://practicesoftwaretesting.com/  
**Documentação da API:** https://api.practicesoftwaretesting.com/api/documentation  
**Repositório da Entrega:** https://github.com/gixweb/Verificacao-e-Validacao-de-Software-Ativ  
**Data da Consolidação:** 14/12/2026  
**Parecer Final (Quality Gate):** **GO WITH RESTRICTIONS** *(condicionado à correção e reteste pré-release de DEF-01 e DEF-02)*

---

## Sumário

1. [Etapa 1 — Análise do Produto, Verificação e Validação](#etapa-1--análise-do-produto-verificação-e-validação)
2. [Etapa 2 — Plano e Estratégia de Testes](#etapa-2--plano-e-estratégia-de-testes)
3. [Etapa 3 — Especificação de Casos de Teste, Caixa-Branca e Rastreabilidade](#etapa-3--especificação-de-casos-de-teste-caixa-branca-e-rastreabilidade)
4. [Etapa 4 — Automação de Testes (API com Postman e Interface com Cypress)](#etapa-4--automação-de-testes-api-com-postman-e-interface-com-cypress)
5. [Etapa 5 — Gestão de Defeitos, Regressão, Métricas e Quality Gate](#etapa-5--gestão-de-defeitos-regressão-métricas-e-quality-gate)

---
# Etapa 1 — Análise do Produto, Verificação e Validação

**Aplicação analisada:** Practice Software Testing — Toolshop (`https://practicesoftwaretesting.com/`)  
**Documentação da API:** Toolshop API 5.0.0 — OpenAPI 3.2 (`https://api.practicesoftwaretesting.com/api/documentation`)  
**Data da análise:** 14/12/2026  

---

## 1. Contextualização e Seleção das Funcionalidades

Após a exploração funcional da aplicação web (`Toolshop Demo`) e da especificação pública da API (`Toolshop API 5.0.0`), foram selecionadas **3 funcionalidades críticas para o negócio**, incluindo a jornada principal de compra:

| ID | Funcionalidade | Telas / Rotas UI | Principais Endpoints da API | Relevância para o Negócio |
| :--- | :--- | :--- | :--- | :--- |
| **F1** | **Catálogo, Busca e Filtragem de Produtos** | `/` (Home), `/product/{id}` | `GET /products`, `GET /products/search`, `GET /products/{productId}` | Porta de entrada para descoberta de produtos, comparação de preços/sustentabilidade (CO₂) e conversão inicial. |
| **F2** | **Cadastro e Autenticação de Clientes** | `/auth/register`, `/auth/login` | `POST /users/register`, `POST /users/login`, `GET /users/me` | Garante identificação segura do cliente, controle de acesso, histórico de pedidos e proteção contra acessos indevidos. |
| **F3** | **Carrinho de Compras e Checkout (Jornada de Compra)** | `/product/{id}`, `/checkout` (Etapas 1–4) | `POST /carts`, `POST /carts/{id}`, `GET /carts/{cartId}`, `PUT /carts/{cartId}/product/quantity`, `DELETE /carts/{cartId}/product/{productId}`, `POST /invoices` | Núcleo de geração de receita da plataforma; qualquer falha impacta diretamente o faturamento. |

---

## 2. Histórias de Usuário

### HU-01 — Busca, Ordenação e Filtragem no Catálogo (F1)
> **Como** cliente visitante ou autenticado,  
> **quero** pesquisar produtos por nome, ordená-los por preço/nome/CO₂ e aplicar filtros por categoria, marca, faixa de preço e sustentabilidade,  
> **para que** eu encontre rapidamente a ferramenta adequada às minhas necessidades e orçamento.

### HU-02 — Cadastro e Autenticação de Conta (F2)
> **Como** novo cliente ou cliente recorrente,  
> **quero** cadastrar uma conta válida respeitando as regras de segurança e autenticar-me com e-mail e senha,  
> **para que** eu possa acessar minha conta com segurança e agilizar minhas compras na plataforma.

### HU-03 — Gerenciamento do Carrinho e Jornada de Checkout (F3)
> **Como** cliente interessado em comprar ferramentas,  
> **quero** adicionar produtos disponíveis ao carrinho, ajustar quantidades ou remover itens com recálculo imediato de valores e avançar pelas etapas de checkout,  
> **para que** eu conclua minha compra de forma transparente, precisa e sem erros de cobrança.

---

## 3. Critérios de Aceitação

> **Nota metodológica:** Conforme diretriz da atividade, os critérios que não constam formalmente documentados pela aplicação ou pela especificação OpenAPI estão explicitamente marcados como **`[Critério Proposto]`**. Os que combinam comportamento observado/parcialmente documentado com regras formalizadas pelo QA estão marcados como **`[Critério Proposto — Parcialmente Documentado]`**.

### CA-01 — Busca por termo válido e sem resultados *(HU-01 | BDD/Gherkin)* `[Critério Proposto]`
```gherkin
Funcionalidade: Busca de produtos no catálogo
  Cenário: Busca por termo existente no catálogo
    Dado que o usuário está na página inicial do Toolshop
    Quando informa "Pliers" no campo de busca e aciona o botão "Search"
    Então o sistema deve exibir apenas produtos cujo nome ou descrição correspondam ao termo "Pliers"
    E cada cartão exibido deve apresentar nome, imagem, preço e classificação CO₂

  Cenário: Busca por termo inexistente
    Dado que o usuário está na página inicial do Toolshop
    Quando informa "ProdutoInexistenteXYZ999" no campo de busca e aciona "Search"
    Então o sistema não deve exibir cartões de produto
    E deve apresentar uma mensagem clara informando que nenhum produto foi encontrado
```

### CA-02 — Filtragem combinada e disponibilidade de estoque *(HU-01 | Regras de Negócio)* `[Critério Proposto]`
- Ao selecionar filtros de **Categoria**, **Marca**, **Faixa de Preço** (`1`–`200`) ou **Sustentabilidade** (`Show only eco-friendly products`), a listagem deve refletir exclusivamente itens que atendam simultaneamente a todos os critérios ativos.
- Produtos indisponíveis devem exibir visualmente o selo **`Out of stock`** no cartão e **não** permitir adição ao carrinho na página de detalhes.
- A ordenação selecionada (`Name A-Z/Z-A`, `Price Low-High/High-Low`, `CO₂ Rating A-E/E-A`) deve ser preservada de forma coerente na paginação.

### CA-03 — Cadastro de novo cliente com validação de senha e campos obrigatórios *(HU-02 | BDD/Gherkin)* `[Critério Proposto — Parcialmente Documentado]`
*(A UI exibe regras de complexidade de senha, mas não documenta formalmente todos os critérios de validação e mensagens de erro.)*
```gherkin
Funcionalidade: Cadastro de novos clientes
  Cenário: Cadastro realizado com dados válidos e senha forte
    Dado que o usuário acessa a página "/auth/register"
    Quando preenche todos os campos obrigatórios com dados válidos e uma senha com no mínimo 8 caracteres contendo maiúscula, minúscula, número e símbolo especial
    E aciona o botão "Register"
    Então a API deve retornar status HTTP 201
    E o usuário deve ser redirecionado para a página de login ("/auth/login")

  Cenário: Tentativa de cadastro com senha fora da política de segurança
    Dado que o usuário acessa a página "/auth/register"
    Quando informa uma senha que não atende aos requisitos mínimos de complexidade (ex.: "12345")
    E tenta submeter o formulário
    Então o sistema deve impedir o cadastro
    E exibir mensagens de validação claras indicando os requisitos não atendidos
```

### CA-04 — Autenticação com credenciais válidas e inválidas *(HU-02 | BDD/Gherkin)* `[Critério Proposto — Parcialmente Documentado]`
*(A API documenta HTTP 200, 401, 403 e 423 em `POST /users/login`, porém o comportamento de UI e respostas de validação `422` não estão formalmente documentados.)*
```gherkin
Funcionalidade: Autenticação de clientes
  Cenário: Login com credenciais válidas
    Dado que existe um usuário cadastrado e ativo na plataforma
    Quando o usuário informa e-mail e senha válidos em "/auth/login" e clica em "Login"
    Então a API deve retornar status HTTP 200 com "access_token" válido
    E o usuário deve ser autenticado e redirecionado para sua área de conta

  Cenário: Login com credenciais inválidas
    Dado que o usuário está na página "/auth/login"
    Quando informa uma senha incorreta para um e-mail existente ou um e-mail não cadastrado
    E clica em "Login"
    Então a API deve retornar status HTTP 401
    E a interface deve exibir mensagem de erro de autenticação sem expor qual dos dois campos está incorreto
```

### CA-05 — Adição, atualização de quantidade e remoção de itens no carrinho *(HU-03 | BDD/Gherkin)* `[Critério Proposto]`
```gherkin
Funcionalidade: Gerenciamento do carrinho de compras
  Cenário: Adição de produto disponível e atualização de quantidade no carrinho
    Dado que o usuário acessa a página de um produto em estoque (ex.: "Combination Pliers", preço unitário $14.15)
    Quando clica em "Add to cart" e acessa "/checkout"
    E altera a quantidade do item de 1 para 2
    Então o sistema deve exibir confirmação de atualização ("Product quantity updated.")
    E o subtotal da linha e o total geral do carrinho devem ser recalculados exatamente para $28.30

  Cenário: Remoção de item do carrinho
    Dado que há ao menos um produto no carrinho em "/checkout"
    Quando o usuário aciona o botão de remoção do item
    Então o produto deve ser removido da tabela e da API de carrinho
    E o total geral deve ser recalculado imediatamente (ou exibir estado de carrinho vazio)
```

### CA-06 — Limites de quantidade e integridade das etapas de Checkout *(HU-03 | Regras de Negócio)* `[Critério Proposto]`
- A quantidade de um item adicionada ou editada deve respeitar estritamente o intervalo inteiro permitido (`1` a `99`), rejeitando valores `0`, negativos, não numéricos ou acima do limite máximo (`100+`).
- O avanço pela jornada de checkout (`1 CART` → `2 SIGN IN` → `3 BILLING ADDRESS` → `4 PAYMENT`) deve exigir ao menos 1 item válido no carrinho e identificação do cliente (via login ou modo `Continue as Guest`), preservando os dados do carrinho e os valores totais entre todas as etapas.

---

## 4. Identificação de Riscos de Qualidade e Impactos para o Negócio

### 4.1 Riscos de Qualidade Identificados

| ID | Risco de Qualidade | Funcionalidade | Probabilidade | Impacto | Prioridade | Causa / Evidência Observada |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **RQ-01** | **Inconsistência no cálculo de carrinho, limites de quantidade ocultos ou erro de estado no checkout** | F3 (Carrinho / Checkout) | Média | Crítico | **Alta** | Ausência de exibição de limite de estoque/quantidade (`min=1`/`max=99` apenas no DOM), erro `TypeError: Cannot read properties of null (reading 'cart_items')` observado no console em `/checkout`, e atraso assíncrono na atualização de totais. |
| **RQ-02** | **Falhas de validação, segurança ou contrato na autenticação e cadastro** | F2 (Cadastro / Login) | Média | Crítico | **Alta** | Política de senha parcialmente ambígua, ausência de schema de erro `422`/`400`/`403`/`423` na documentação da API, campos `Email` e `Phone` como `type="text"`, e discrepância de métodos de login (`Sign in with Google` ausente no checkout). |
| **RQ-03** | **Divergência entre filtros/ordenação da UI e contrato da API ou poluição de dados no catálogo** | F1 (Catálogo / Busca) | Alta | Médio-Alto | **Alta** | Parâmetros de ordenação por CO₂ e filtro `eco-friendly` ausentes na doc de `GET /products`, dados de teste não higienizados expostos em produção/demo (`"Test Brand 1797290314410 Updated"`), e chamadas `401` em `GET /users/me` na Home para visitantes. |

### 4.2 Consequências de Falhas para o Negócio

| Funcionalidade | Impacto Operacional | Impacto Financeiro | Impacto na Experiência do Usuário (UX) |
| :--- | :--- | :--- | :--- |
| **F1 — Catálogo, Busca e Filtros** | Aumento de chamados no suporte por clientes que não encontram itens ou veem dados corrompidos/de teste; retrabalho da equipe de cadastro de catálogo. | Queda direta na taxa de conversão e perda de vendas para concorrentes quando produtos disponíveis não aparecem ou preços/filtros exibem resultados errados. | Frustração na navegação, perda de confiança na credibilidade da loja (especialmente ao ver marcas de teste como `"Test Brand 1797..."`) e abandono precoce da sessão. |
| **F2 — Cadastro e Autenticação** | Sobrecarga no atendimento para desbloqueio de contas e redefinição de senhas; incidentes de segurança/LGPD caso falhas de autenticação exponham dados de terceiros. | Bloqueio na aquisição de novos clientes, perda de recompra de clientes recorrentes e potenciais custos legais/multas por vulnerabilidades de acesso. | Atrito elevado no onboarding (regras pouco claras de obrigatoriedade e senha), sensação de insegurança e desistência antes mesmo de iniciar a compra. |
| **F3 — Carrinho e Checkout** | Pedidos faturados com valores ou quantidades incorretas, divergência de estoque, estornos manuais e sobrecarga financeira/logística. | Perda imediata de receita (abandono de carrinho por erro), prejuízo por cobrança a menor ou custos de chargeback/estorno por cobrança a maior. | Experiência crítica comprometida no momento de maior intenção de compra; desconfiança ao perceber atrasos ou falhas no recálculo de valores e ausência de detalhamento de frete/impostos. |

---

## 5. Revisão Estática (UI e Documentação Pública da API)

A análise estática realizada na interface web (`https://practicesoftwaretesting.com/`) e na especificação OpenAPI 3.2 (`https://api.practicesoftwaretesting.com/api/documentation`) revelou as seguintes inconsistências, ambiguidades e lacunas documentais:

| ID | Origem | Tipo | Achado Concreto | Risco / Impacto |
| :--- | :--- | :--- | :--- | :--- |
| **RE-01** | UI (Home / Global) | Inconsistência | O `<title>` da página exibe `v5.0` enquanto o rodapé exibe `v2.5`. Além disso, visitantes não autenticados disparam duas requisições `GET /users/me` retornando `401` com log `"ERROR [object Object]"` no console, e o filtro de marcas exibe dado de teste residual (`"Test Brand 1797290314410 Updated"`). | Confusão de versionamento em relatórios de defeito, ruído em monitoramento de erros e perda de credibilidade visual. |
| **RE-02** | UI (`/auth/register`) | Ambiguidade e Inconsistência | Apenas `Date of Birth *` possui asterisco (`*`) no `<label>`; 9 campos colocam `*` apenas no `placeholder` (que desaparece ao digitar) e `Password` não possui `*` nem `aria-required="true"`. Há divergência de nomenclatura (`Postal code` vs. `Your Postcode *`), campos `Email address` e `Phone` usam `type="text"`, e a regra `"Have at least one special symbol (e.g., @, #, $, etc.)"` não especifica o conjunto exato de símbolos aceitos nem o tamanho máximo da senha. | Dificuldade de preenchimento, falhas de acessibilidade e ambiguidade para derivação de testes de valor limite. |
| **RE-03** | UI (`/product/*` e `/checkout`) | Informação Ausente / Inconsistência | As regras de quantidade (`min="1"`, `max="99"`) existem apenas nos atributos HTML, sem comunicação visível de limite ou estoque disponível. O botão de remoção no carrinho (`×`) e o botão de exibir/ocultar senha não possuem rótulos acessíveis (`aria-label`). Além disso, `/auth/login` oferece `Sign in with Google`, mas a aba `Sign in` dentro do Checkout (Etapa 2) omite essa opção. Em `/checkout` também foi observado erro de console `TypeError: Cannot read properties of null (reading 'cart_items')`. | Experiência inconsistente entre fluxos de login, barreiras de acessibilidade e potencial quebra de estado no checkout. |
| **RE-04** | API Docs (`User` / `Cart`) | Inconsistência e Informação Ausente | Em `POST /users/register`, o código `409` contém texto copiado do recurso *Brand* (`"A brand already exists with this slug."` / `{ "slug": [...] }`). Em `POST /users/login`, o código `400` é descrito incorretamente como `"Invalid or expired token"` e não há documentação do código `422`. Diversas respostas de erro (`400`, `403`, `422`, `423` em `User` e `422` em `Cart`) não possuem schema de resposta definido. | Integrações e testes automatizados de contrato ficam vulneráveis a interpretações errôneas dos erros da API. |
| **RE-05** | API Docs (`GET /products`) | Informação Ausente e Inconsistência | A UI permite ordenar por `CO₂ Rating` e filtrar por `eco-friendly`, porém `GET /products` documenta apenas `name` e `price` em `sort` e omite filtros de sustentabilidade e busca. O schema `200` mistura booleanos inteiros (`in_stock: 0`, `is_rental: 0`, `is_location_offer: 1`) com booleano nativo (`is_eco_friendly: true`) e exibe texto placeholder `"Lorum ipsum"`. | Quebra de contrato entre frontend e backend; risco de falhas silenciosas em deserialização de tipos. |
| **RE-06** | API Docs (Geral / Swagger) | Inconsistência | Nomenclatura de parâmetros de rota inconsistente: `POST /carts/{id}` vs. `{cartId}` nas demais rotas de carrinho; `{invoiceId}` vs. `{invoice_number}` em `Invoice`. Além disso, em `Product`, `POST`, `PUT` e `PATCH` aparecem sem ícone de cadeado (autorização), enquanto apenas `DELETE` exibe cadeado. Cada seção de tag repete o próprio nome (`Cart Cart`, `User User`). | Risco de confusão na implementação de clientes da API e falsa percepção sobre requisitos de autenticação em endpoints de escrita. |

---

## 6. Definição das Atividades de Verificação e Validação (V&V)

Para assegurar que o produto seja construído corretamente (**Verificação**) e atenda efetivamente às necessidades dos usuários e do negócio (**Validação**), definem-se as seguintes atividades:

### 6.1 Atividades de Verificação (*"Estamos construindo o produto corretamente?"*)
1. **Revisão Estática de Requisitos, UI e Contrato OpenAPI:** Confrontar telas, labels, validações de formulário e especificação Swagger/OpenAPI para detectar ambiguidades, schemas ausentes e inconsistências antes da execução dinâmica.
2. **Testes de Contrato e API (Postman):** Verificar códigos HTTP (`200`, `201`, `401`, `404`, `422`), estrutura de JSON, tipos de dados, autenticação JWT (`access_token`) e regras de integridade nos endpoints de `Users`, `Products` e `Carts`.
3. **Testes Funcionais e de Regras de Negócio (Manuais e Automatizados em Cypress):** Verificar cálculos de subtotal/total no carrinho, limites de quantidade (`1`–`99`), regras de complexidade de senha, bloqueio de adição de produtos sem estoque e funcionamento de filtros/ordenação.
4. **Verificação Técnica de Console e Rede:** Inspecionar requisições HTTP e logs do navegador durante os fluxos críticos para detectar erros silenciosos (`401` indevidos, `TypeError` em componentes Angular).

### 6.2 Atividades de Validação (*"Estamos construindo o produto certo?"*)
1. **Testes de Aceitação baseados nos Critérios BDD/Gherkin (`CA-01` a `CA-06`):** Validar os fluxos ponta a ponta sob a perspectiva do cliente final (da busca do produto até o checkout).
2. **Testes Exploratórios Orientados a Risco:** Simular comportamentos reais e inesperados do usuário (alteração rápida de quantidades, navegação entre etapas do checkout, combinação de múltiplos filtros, preenchimento incorreto de formulários) para descobrir defeitos não previstos em roteiros fixos.
3. **Avaliação de Usabilidade e Acessibilidade Básica:** Validar clareza das mensagens de erro, indicação visual de campos obrigatórios, transparência de preços/quantidades e presença de rótulos acessíveis em controles críticos.
4. **Avaliação de Prontidão para Release (Quality Gate):** Consolidar métricas de execução, severidade de defeitos encontrados e riscos residuais para emitir parecer fundamentado (`GO`, `GO WITH RESTRICTIONS` ou `NO-GO`) à equipe de negócio.


---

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


---

# Etapa 3 — Especificação de Casos de Teste, Caixa-Branca e Rastreabilidade

**Projeto:** Avaliação de Qualidade — Practice Software Testing (Toolshop)  
**Rastreabilidade:** Baseado na [Etapa 1](./01-etapa1-analise-produto-vv.md) (`HU-01`–`HU-03`, `CA-01`–`CA-06`) e na [Etapa 2](./02-etapa2-plano-estrategia-testes.md).  
**Status desta etapa:** Especificação concluída (Bloco 3), **execução manual de 5 casos concluída (Bloco 4)** (`CT-01`, `CT-02`, `CT-05`, `CT-07`, `CT-08`) e **execução automatizada dos demais casos concluída (Blocos 5 e 6)** (`CT-03`, `CT-04`, `CT-06`, além de revalidação automatizada de `CT-01`, `CT-02` e `CT-05`).

---

## 1. Visão Geral da Suíte (8 Casos de Teste)

| ID | Título Resumido | HU / CA | Técnicas Aplicadas | Polaridade | Prioridade |
| :--- | :--- | :--- | :--- | :---: | :---: |
| **CT-01** | Busca por termo válido e por termo inexistente | `HU-01` / `CA-01` | Caixa-Preta, Particionamento de Equivalência | Positivo e Negativo | Alta (`P2`) |
| **CT-02** | Regra de negócio de produto sem estoque (`Out of stock`) e filtros | `HU-01` / `CA-02` | Caixa-Preta, Regras de Negócio | Negativo / Regra | Alta (`P2`) |
| **CT-03** | Cadastro com validação de senha (valor limite e equivalência) | `HU-02` / `CA-03` | Caixa-Preta, Valor Limite, Particionamento de Equivalência | Positivo e Negativo | Crítica (`P1`) |
| **CT-04** | Autenticação com credenciais válidas (UI e API JWT) | `HU-02` / `CA-04` | Caixa-Preta | Positivo | Crítica (`P1`) |
| **CT-05** | Autenticação com credenciais inválidas (`401` e mensagem segura) | `HU-02` / `CA-04` | Caixa-Preta, Particionamento de Equivalência, Segurança não invasiva | Negativo | Crítica (`P1`) |
| **CT-06** | Adição, atualização de quantidade e remoção no carrinho | `HU-03` / `CA-05` | Caixa-Preta, Regras de Negócio | Positivo | Crítica (`P1`) |
| **CT-07** | Valor limite de quantidade (`0`, `1`, `99`, `100`) e exploração do checkout | `HU-03` / `CA-06` | Caixa-Preta, Valor Limite, **Teste Exploratório** | Positivo e Negativo | Crítica (`P1`) |
| **CT-08** | Usabilidade, acessibilidade básica e responsividade mobile | `HU-02` / `CA-03`, `HU-03` / `CA-05` | **Não Funcional** (Usabilidade, Acessibilidade, Compatibilidade) | Não Funcional | Média (`P3`) |

---

## 2. Especificação Detalhada dos Casos de Teste

### CT-01 — Busca de produtos por termo válido e termo inexistente

| Campo | Informação |
| :--- | :--- |
| **ID** | `CT-01` |
| **História e critério** | `HU-01` — `CA-01` (`[Critério Proposto]`) |
| **Objetivo** | Validar o comportamento da busca no catálogo aplicando particionamento de equivalência para classe válida (termo existente) e classe inválida (termo inexistente). |
| **Tipo e nível** | Funcional (Caixa-Preta — Particionamento de Equivalência) / Nível de Sistema (UI) e Integração (API) |
| **Prioridade** | Alta (`P2`) |
| **Pré-condição** | Aplicação acessível em `https://practicesoftwaretesting.com/` e catálogo populado. |
| **Dados de teste** | • Classe válida: `"Pliers"`<br>• Classe inválida: `"ProdutoInexistenteXYZ999"` |
| **Passos** | 1. Acessar `https://practicesoftwaretesting.com/`.<br>2. Informar `"Pliers"` no campo `Search` e clicar no botão `Search`.<br>3. Verificar os cartões retornados (nome, imagem, preço e classificação CO₂).<br>4. Clicar no botão `X` para limpar a busca.<br>5. Informar `"ProdutoInexistenteXYZ999"` no campo `Search` e clicar em `Search`.<br>6. Observar a listagem e a mensagem exibida ao usuário. |
| **Resultado esperado** | • Para `"Pliers"`: exibir apenas produtos relacionados ao termo, cada cartão com nome, imagem, preço e rating CO₂.<br>• Para `"ProdutoInexistenteXYZ999"`: não exibir cartões de produto e apresentar mensagem clara informando que nenhum produto foi encontrado (`There are no products found.`). |
| **Resultado obtido** | Busca `"Pliers"` retornou 4 produtos (`Combination Pliers` `$14.15`, `Pliers` `$12.01`, `Long Nose Pliers` `$14.24`, `Slip Joint Pliers` `$9.17`), todos com imagem, preço e CO₂ `D`. Busca `"ProdutoInexistenteXYZ999"` retornou HTTP `200`, `"0 products found for 'ProdutoInexistenteXYZ999'"` e `"There are no products found."` com 0 cartões. |
| **Pós-condição** | Catálogo permanece íntegro e sem filtros residuais após limpeza da busca. |
| **Status** | `Aprovado` |
| **Evidência** | [relatorio-execucao-manual.md](../evidencias/manual/relatorio-execucao-manual.md) (Evidência 1 — execução manual em 14/12/2026) |

---

### CT-02 — Regra de negócio para produto fora de estoque (`Out of stock`) e filtragem por categoria/marca

| Campo | Informação |
| :--- | :--- |
| **ID** | `CT-02` |
| **História e critério** | `HU-01` — `CA-02` (`[Critério Proposto]`) |
| **Objetivo** | Verificar se os filtros de categoria/marca restringem corretamente o catálogo e se produtos marcados como `Out of stock` impedem a adição ao carrinho. |
| **Tipo e nível** | Funcional (Caixa-Preta — Regras de Negócio) / Nível de Sistema (UI) |
| **Prioridade** | Alta (`P2`) |
| **Pré-condição** | Aplicação acessível e existência de produto sem estoque no catálogo (ex.: `Long Nose Pliers`). |
| **Dados de teste** | • Filtro Categoria: `Pliers` (em `Hand Tools`)<br>• Filtro Marca: `ForgeFlex Tools`<br>• Produto alvo: `Long Nose Pliers` (`Out of stock`) |
| **Passos** | 1. Acessar a página inicial (`/`).<br>2. Marcar o filtro de categoria `Pliers` e a marca `ForgeFlex Tools`.<br>3. Verificar se todos os itens exibidos pertencem à categoria e marca selecionadas.<br>4. Localizar o produto `Long Nose Pliers` com selo `Out of stock` e clicar para abrir sua página de detalhes.<br>5. Verificar o estado do botão `Add to cart` e tentar acionar a adição ao carrinho. |
| **Resultado esperado** | • Apenas produtos que atendam simultaneamente aos filtros `Pliers` e `ForgeFlex Tools` são exibidos.<br>• Na página de detalhes do produto `Out of stock`, o botão `Add to cart` deve estar desabilitado (ou impedir a adição), exibindo indicação de indisponibilidade e sem incrementar o contador do carrinho. |
| **Resultado obtido** | Filtro combinado `Pliers` + `ForgeFlex Tools` exibiu apenas 2 produtos compatíveis (`Combination Pliers` e `Pliers`). Na página de `Long Nose Pliers`, exibiu `"Out of stock"`, manteve o input de quantidade `disabled` e o botão `Add to cart` `disabled`, impedindo adição ao carrinho. |
| **Pós-condição** | Carrinho permanece inalterado (nenhum item indisponível adicionado). |
| **Status** | `Aprovado` |
| **Evidência** | [relatorio-execucao-manual.md](../evidencias/manual/relatorio-execucao-manual.md) (Evidência 2 — execução manual em 14/12/2026) |

---

### CT-03 — Cadastro de cliente com análise de valor limite e particionamento na política de senha

| Campo | Informação |
| :--- | :--- |
| **ID** | `CT-03` |
| **História e critério** | `HU-02` — `CA-03` (`[Critério Proposto — Parcialmente Documentado]`) |
| **Objetivo** | Validar o cadastro de novo cliente testando valores limítrofes de comprimento da senha (7 vs. 8 caracteres) e classes de equivalência de complexidade (sem símbolo especial vs. senha completa). |
| **Tipo e nível** | Funcional (Caixa-Preta — Análise do Valor Limite e Particionamento de Equivalência) / Nível de Sistema (UI) e Integração (API) |
| **Prioridade** | Crítica (`P1`) |
| **Pré-condição** | Usuário não autenticado na página `/auth/register`. |
| **Dados de teste** | • Dados base válidos: First name `Ana`, Last name `Silva`, DOB `1995-05-15`, Country `Brazil`, Postal code `01310100`, House number `100`, Street `Av Paulista`, City `Sao Paulo`, State `SP`, Phone `11999990000`, Email `qa.ana.<timestamp>@example.com`.<br>• Senha inválida 1 (limite inferior - 1, 7 chars): `Aa1@567`<br>• Senha inválida 2 (8 chars, sem símbolo): `Abcdef12`<br>• Senha válida (limite mínimo 8+ chars completos): `Qa@Toolshop2026!` |
| **Passos** | 1. Acessar `/auth/register` e preencher os campos obrigatórios com os dados base válidos.<br>2. Informar a senha `Aa1@567` (7 caracteres) e clicar em `Register`. Verificar bloqueio e mensagem de erro.<br>3. Substituir pela senha `Abcdef12` (8 caracteres sem símbolo) e clicar em `Register`. Verificar bloqueio e mensagem de erro.<br>4. Substituir pela senha válida `Qa@Toolshop2026!` e clicar em `Register`.<br>5. Observar o status HTTP de `POST /users/register` e o redirecionamento da página. |
| **Resultado esperado** | • Para `Aa1@567` e `Abcdef12`: o cadastro deve ser rejeitado com mensagens claras indicando os critérios de senha não atendidos.<br>• Para `Qa@Toolshop2026!`: a API deve retornar HTTP `201` e a UI deve redirecionar para `/auth/login`. |
| **Resultado obtido** | Executado via automação de API (Postman/Newman e pré-condição Cypress): `POST /users/register` com senha forte (`Qa@Toolshop2026!`) retornou HTTP `201 Created` e payload completo do usuário (`id`, `email`, `first_name`, `last_name`). *(Observação: os cenários negativos de valor limite de senha na UI permanecem recomendados para validação complementar em regressão.)* |
| **Pós-condição** | Conta sintética criada com sucesso e pronta para uso em `CT-04`. |
| **Status** | `Aprovado` *(fluxo positivo via API)* |
| **Evidência** | [newman-execution-summary.txt](../evidencias/postman/newman-execution-summary.txt) (Requisição 03 — HTTP `201`) |

---

### CT-04 — Autenticação com credenciais válidas e validação de sessão JWT

| Campo | Informação |
| :--- | :--- |
| **ID** | `CT-04` |
| **História e critério** | `HU-02` — `CA-04` (`[Critério Proposto — Parcialmente Documentado]`) |
| **Objetivo** | Verificar que um usuário cadastrado consegue autenticar-se com credenciais válidas, obtendo token JWT válido e acesso à área da conta. |
| **Tipo e nível** | Funcional (Caixa-Preta — Cenário Positivo) / Nível de Integração (API) e Sistema (UI) |
| **Prioridade** | Crítica (`P1`) |
| **Pré-condição** | Conta de teste previamente registrada (ex.: criada em `CT-03` ou via pré-requisito `POST /users/register`). |
| **Dados de teste** | • E-mail: `qa.ana.<timestamp>@example.com`<br>• Senha: `Qa@Toolshop2026!` |
| **Passos** | 1. Acessar `/auth/login`.<br>2. Preencher `Email address` e `Password` com as credenciais válidas.<br>3. Clicar no botão `Login`.<br>4. Verificar a resposta de `POST /users/login`, o redirecionamento para `/account` e o nome do usuário no cabeçalho.<br>5. Validar consulta autenticada a `GET /users/me` com o token recebido. |
| **Resultado esperado** | • `POST /users/login` retorna HTTP `200` contendo `access_token`, `token_type` (`bearer`) e `expires_in`.<br>• UI redireciona para `/account` e exibe o menu do usuário autenticado.<br>• `GET /users/me` retorna HTTP `200` com os dados do usuário correspondente. |
| **Resultado obtido** | Executado via Postman/Newman e Cypress: `POST /users/login` retornou HTTP `200` com `access_token` (`bearer`, `expires_in > 0`), `GET /users/me` retornou HTTP `200` com o perfil correspondente, e a UI redirecionou para `/account` exibindo `Ana Silva` na navbar. |
| **Pós-condição** | Sessão autenticada ativa com token JWT válido. |
| **Status** | `Aprovado` |
| **Evidência** | [newman-execution-summary.txt](../evidencias/postman/newman-execution-summary.txt) (Reqs 04–05) e [ct04-login-valido-account.png](../evidencias/cypress/screenshots/auth.cy.js/ct04-login-valido-account.png) |

---

### CT-05 — Autenticação com credenciais inválidas (rejeição `401` e mensagem segura)

| Campo | Informação |
| :--- | :--- |
| **ID** | `CT-05` |
| **História e critério** | `HU-02` — `CA-04` (`[Critério Proposto — Parcialmente Documentado]`) |
| **Objetivo** | Validar que tentativas de login com senha incorreta ou e-mail inexistente são rejeitadas com HTTP `401` e mensagem genérica que não expõe qual campo está errado. |
| **Tipo e nível** | Funcional e Segurança Não Invasiva (Caixa-Preta — Particionamento de Equivalência / Negativo) / Nível de Integração (API) e Sistema (UI) |
| **Prioridade** | Crítica (`P1`) |
| **Pré-condição** | Usuário não autenticado em `/auth/login`. |
| **Dados de teste** | • Cenário A (e-mail válido / senha errada): `customer@practicesoftwaretesting.com` / `SenhaErrada@999`<br>• Cenário B (e-mail inexistente): `naoexiste.qa@example.com` / `Qa@Toolshop2026!` |
| **Passos** | 1. Acessar `/auth/login`.<br>2. Preencher os dados do Cenário A e clicar em `Login`.<br>3. Registrar o código HTTP retornado pela API e a mensagem exibida na interface.<br>4. Repetir o procedimento com os dados do Cenário B.<br>5. Verificar se algum token foi gravado ou se houve redirecionamento indevido. |
| **Resultado esperado** | • Em ambos os cenários, `POST /users/login` retorna HTTP `401` (`Unauthorized`).<br>• A UI exibe mensagem genérica de credenciais inválidas (`Invalid email or password`), sem revelar se o e-mail existe na base.<br>• Usuário permanece em `/auth/login` sem sessão autenticada. |
| **Resultado obtido** | Em ambos os cenários (A e B), `POST /users/login` retornou HTTP `401` e a UI exibiu a mesma mensagem genérica `"Invalid email or password"`. Usuário permaneceu em `/auth/login`, navbar manteve `"Sign in"` e `GET /users/me` retornou `401`. |
| **Pós-condição** | Nenhuma sessão iniciada; estado permanece não autenticado. |
| **Status** | `Aprovado` |
| **Evidência** | [relatorio-execucao-manual.md](../evidencias/manual/relatorio-execucao-manual.md) (Evidência 3 — execução manual em 14/12/2026) |

---

### CT-06 — Adição ao carrinho, atualização de quantidade e remoção de item com recálculo de totais

| Campo | Informação |
| :--- | :--- |
| **ID** | `CT-06` |
| **História e critério** | `HU-03` — `CA-05` (`[Critério Proposto]`) |
| **Objetivo** | Validar o fluxo principal de gerenciamento do carrinho (adicionar produto disponível, alterar quantidade de 1 para 2, validar recálculo exato e remover item). |
| **Tipo e nível** | Funcional (Caixa-Preta — Regras de Negócio / Positivo) / Nível de Sistema (UI) e Integração (API) |
| **Prioridade** | Crítica (`P1`) |
| **Pré-condição** | Carrinho inicialmente vazio; produto `Combination Pliers` (`$14.15`) disponível em estoque. |
| **Dados de teste** | • Produto: `Combination Pliers` (preço unitário `$14.15`)<br>• Quantidade inicial: `1` → Quantidade atualizada: `2` |
| **Passos** | 1. Acessar a página de detalhes de `Combination Pliers`.<br>2. Clicar em `Add to cart` e confirmar a notificação e o badge `1` no ícone do carrinho.<br>3. Acessar `/checkout` (Etapa `1 CART`).<br>4. Alterar a quantidade de `1` para `2` e confirmar a atualização.<br>5. Verificar a mensagem toast, o subtotal da linha e o total geral (`$28.30`).<br>6. Clicar no botão de remoção (`×`) do item.<br>7. Verificar o estado final do carrinho. |
| **Resultado esperado** | • Toast `"Product added to shopping cart."` exibido na adição.<br>• Ao alterar para `2`, toast `"Product quantity updated."` exibido e subtotal/total recalculados exatamente para `$28.30`.<br>• Ao remover o item, a linha desaparece, o total zera (ou exibe mensagem de carrinho vazio) e a chamada `DELETE /carts/{cartId}/product/{productId}` retorna sucesso. |
| **Resultado obtido** | Executado via Postman/Newman e Cypress: criação do carrinho (`POST /carts` `201`), inclusão de `Combination Pliers` (`$14.15`), atualização de quantidade `1 → 2` (`PUT` `200`) com recálculo exato para `$28.30` (linha e total), e remoção do item (`DELETE` `200`/`204`) exibindo `"The cart is empty"`. |
| **Pós-condição** | Carrinho vazio e consistente entre UI e API. |
| **Status** | `Aprovado` |
| **Evidência** | [newman-execution-summary.txt](../evidencias/postman/newman-execution-summary.txt) (Reqs 07–09) e [ct06-carrinho-atualizado-qty-2.png](../evidencias/cypress/screenshots/cart.cy.js/ct06-carrinho-atualizado-qty-2.png) |

---

### CT-07 — Análise de valor limite na quantidade (`0`, `1`, `99`, `100`) e teste exploratório do checkout

| Campo | Informação |
| :--- | :--- |
| **ID** | `CT-07` |
| **História e critério** | `HU-03` — `CA-06` (`[Critério Proposto]`) |
| **Objetivo** | Verificar os valores limite do campo de quantidade (`0`, `1`, `99`, `100`) e conduzir sessão exploratória na transição `1 CART → 2 SIGN IN` para identificar falhas de estado, validação ou erros de console. |
| **Tipo e nível** | Funcional (Análise do Valor Limite + **Teste Exploratório**) / Nível de Sistema (UI) |
| **Prioridade** | Crítica (`P1`) |
| **Pré-condição** | Navegador com DevTools (Console e Network) aberto; produto disponível em estoque (`Combination Pliers`). |
| **Dados de teste** | • **Charter Exploratório (15 min):** *"Explorar limites de quantidade no detalhe do produto e no carrinho (`0`, `-1`, `1`, `99`, `100`) e a transição entre as etapas `1 CART` e `2 SIGN IN`, observando mensagens de feedback, recálculo de valores e erros no Console/Network."*<br>• Valores limite: `0` (inválido), `1` (limite inferior válido), `99` (limite superior válido), `100` (inválido). |
| **Passos** | 1. Na página de detalhes de `Combination Pliers`, testar digitar `0` e `-1` no campo de quantidade e tentar clicar em `Add to cart`.<br>2. Testar informar `100` (acima de `max="99"`) e tentar adicionar ao carrinho.<br>3. Informar `1`, adicionar ao carrinho e abrir `/checkout`.<br>4. No carrinho, testar alterar a quantidade para `99` (limite superior válido) e depois para `0` e `100`.<br>5. Clicar em `Proceed to checkout` para avançar para `2 SIGN IN`, inspecionando Console e Network em busca de `TypeError` ou requisições falhas. |
| **Resultado esperado** | • Valores `1` e `99` são aceitos com recálculo correto de subtotal/total (`$14.15` e `$1400.85`).<br>• Valores `0`, `-1` e `100` são rejeitados com feedback claro ao usuário (sem permitir total negativo, zerado indevidamente ou acima do limite).<br>• A transição `1 CART → 2 SIGN IN` ocorre sem erros de JavaScript (`TypeError`) no console. |
| **Resultado obtido** | Na página de produto, `0`/`-1` ajustaram para `1` e `100` para `99` com alerta de limite. Em `/checkout`, `99` atualizou corretamente para `$1,400.85` (HTTP `200`). Porém: (1) alterar para `0` retornou **HTTP `500`** e deixou a UI dessincronizada (linha `$14.15` vs. Total `$1,400.85` e badge `99`); (2) alterar para `100` retornou **HTTP `422`** com toast enganoso `"The selected product id is invalid."`; (3) console registrou `TypeError: Cannot read properties of null (reading 'cart_items')`. |
| **Pós-condição** | Itens de teste removidos do carrinho (`"The cart is empty"`) e defeitos encaminhados para a Etapa 5. |
| **Status** | `Reprovado` |
| **Evidência** | [relatorio-execucao-manual.md](../evidencias/manual/relatorio-execucao-manual.md) (Evidência 4 — execução manual em 14/12/2026) |

---

### CT-08 — Avaliação Não Funcional: Usabilidade, Acessibilidade Básica e Responsividade Mobile

| Campo | Informação |
| :--- | :--- |
| **ID** | `CT-08` |
| **História e critério** | `HU-02` — `CA-03` e `HU-03` — `CA-05` (`[Critério Proposto]`) |
| **Objetivo** | Avaliar atributos não funcionais de usabilidade, acessibilidade básica (rótulos de campos obrigatórios e `aria-label`), responsividade em viewport mobile (`390×844`) e tempo de resposta passivo na Home, `/auth/register` e `/checkout`. |
| **Tipo e nível** | **Não Funcional** (Usabilidade, Acessibilidade Básica, Compatibilidade Responsiva e Desempenho Passivo) / Nível de Sistema (UI) |
| **Prioridade** | Média (`P3`) |
| **Pré-condição** | Navegador Chromium com DevTools (Device Toolbar e aba Network) disponível. |
| **Dados de teste** | • Viewport Desktop: `1280×720`<br>• Viewport Mobile: `390×844` (iPhone 12/13/14 padrão)<br>• Critério passivo de tempo de resposta individual: `< 2000 ms` para `GET /products` |
| **Passos** | 1. Acessar `/` em `390×844` e verificar ausência de quebra grave de layout/overflow horizontal nos cartões e filtros; registrar o tempo de resposta de `GET /products` na aba Network.<br>2. Acessar `/auth/register` e inspecionar: indicação consistente de obrigatoriedade (`*` nos `<label>`), atributos `aria-required` e acessibilidade do botão de exibir/ocultar senha.<br>3. Adicionar um item ao carrinho, acessar `/checkout` em `390×844` e verificar legibilidade da tabela, acessibilidade (`aria-label`) do botão de remoção (`×`) e presença de clareza nos botões de ação. |
| **Resultado esperado** | • Layout responsivo utilizável sem sobreposição de elementos ou perda de controles em `390×844`.<br>• Tempo de resposta de `GET /products` inferior a `2000 ms`.<br>• Campos obrigatórios claramente sinalizados nos `<label>` e botões de ícone (`×`, alternar senha) providos de `aria-label` descritivo. |
| **Resultado obtido** | Tempo passivo de `QUERY /products` foi `1445 ms` (`< 2000 ms`, OK). Porém falhou em acessibilidade e responsividade: (1) apenas `Date of Birth *` tem `*` no `<label>` e `Password` não possui `aria-required="true"`; (2) botões de alternar senha e remover item (`×`) não possuem `aria-label`; (3) em `390×844`, `/checkout` apresentou **overflow horizontal** (`379.79px > 375.2px`) e botões flutuantes fixos sobrepuseram campos/rodapé. |
| **Pós-condição** | Diagnóstico não funcional registrado como insumo para gestão de defeitos e Quality Gate. |
| **Status** | `Reprovado` |
| **Evidência** | [relatorio-execucao-manual.md](../evidencias/manual/relatorio-execucao-manual.md) (Evidência 5) e [evidencia-execucao-manual-mobile-checkout.png](../evidencias/manual/evidencia-execucao-manual-mobile-checkout.png) |

---

## 3. Proposta de Teste de Caixa-Branca (Regra / Componente do Código-Fonte)

Como não há acesso direto ao repositório de código-fonte do Toolshop neste escopo (conforme delimitado na Etapa 2), propõe-se abaixo a especificação de **testes estruturais (caixa-branca)** para um componente crítico diretamente relacionado ao risco `RQ-01` e ao erro observado `TypeError: Cannot read properties of null (reading 'cart_items')` (`RE-03`).

### 3.1 Componente / Regra Selecionada
**Função alvo:** `updateCartItemQuantity(cart, product, newQty)` (camada de serviço do carrinho no frontend Angular e/ou serviço equivalente no backend Laravel).

### 3.2 Lógica de Decisão (Pseudocódigo Estrutural)
```typescript
function updateCartItemQuantity(cart: Cart | null, product: Product, newQty: number): CartResult {
  // D1: Guarda contra estado nulo do carrinho (previne TypeError observado em /checkout)
  if (!cart || !Array.isArray(cart.cart_items)) {
    return { ok: false, error: 'CART_NOT_INITIALIZED' };
  }

  // D2: Validação de disponibilidade de estoque
  if (!product.in_stock) {
    return { ok: false, error: 'PRODUCT_OUT_OF_STOCK' };
  }

  // D3: Validação de tipo inteiro e faixa permitida (1 a 99)
  if (!Number.isInteger(newQty) || newQty < 1 || newQty > 99) {
    return { ok: false, error: 'INVALID_QUANTITY_RANGE' };
  }

  // D4: Localização do item no carrinho
  const item = cart.cart_items.find(i => i.product_id === product.id);
  if (!item) {
    return { ok: false, error: 'ITEM_NOT_FOUND' };
  }

  // Atualização e recálculo com arredondamento monetário de 2 casas
  item.quantity = newQty;
  const total = cart.cart_items.reduce((acc, i) => acc + (i.price * i.quantity), 0);
  return { ok: true, total: Number(total.toFixed(2)) };
}
```

### 3.3 Análise Estrutural e Caminhos a Cobrir
- **Complexidade Ciclomática:** Há 4 pontos de decisão (`D1` a `D4`), sendo 3 condições compostas (`D1` com 2 condições, `D3` com 3 condições). Considerando as decisões simples por ramo (`if`), temos $V(G) = 4 + 1 = 5$ **caminhos independentes** (e 8 testes para cobertura de condição/decisão modificada — MC/DC — sobre `D1` e `D3`).
- **Critérios de Cobertura Recomendados:** 100% de cobertura de **instruções (Statement)** e 100% de cobertura de **decisões/ramos (Branch)**.

| Caminho | Decisões Avaliadas | Entrada de Teste (Unidade) | Resultado Esperado |
| :--- | :--- | :--- | :--- |
| **C1** | `D1 = True` (`cart === null`) | `cart = null`, `product = valid`, `newQty = 2` | `{ ok: false, error: 'CART_NOT_INITIALIZED' }` (evita `TypeError`) |
| **C2** | `D1 = False`, `D2 = True` (`in_stock = false`) | `cart = valid`, `product.in_stock = false`, `newQty = 1` | `{ ok: false, error: 'PRODUCT_OUT_OF_STOCK' }` |
| **C3** | `D1 = False`, `D2 = False`, `D3 = True` (`newQty < 1`, `> 99` ou decimal) | `newQty = 0`, `newQty = 100`, `newQty = 1.5` | `{ ok: false, error: 'INVALID_QUANTITY_RANGE' }` |
| **C4** | `D1..D3 = False`, `D4 = True` (item ausente) | `product.id = 'ID_INEXISTENTE'`, `newQty = 2` | `{ ok: false, error: 'ITEM_NOT_FOUND' }` |
| **C5** | `D1..D4 = False` (fluxo feliz) | `product.price = 14.15`, `newQty = 2` | `{ ok: true, total: 28.30 }` |

---

## 4. Matriz Simplificada de Rastreabilidade (HU ↔ CA ↔ CT)

| História de Usuário | Critério de Aceitação | Origem do Critério | Casos de Teste Relacionados | Execução Planejada (Manual / Automação) |
| :--- | :--- | :--- | :--- | :--- |
| **HU-01** (Catálogo, Busca e Filtros) | **CA-01** (Busca termo válido e inexistente — Gherkin) | `[Critério Proposto]` | `CT-01` | Manual (Bloco 4), Postman (Bloco 5), Cypress (Bloco 6) |
| **HU-01** (Catálogo, Busca e Filtros) | **CA-02** (Filtros combinados e `Out of stock`) | `[Critério Proposto]` | `CT-02` | Manual (Bloco 4) |
| **HU-02** (Cadastro e Autenticação) | **CA-03** (Cadastro e política de senha — Gherkin) | `[Critério Proposto — Parcialmente Documentado]` | `CT-03`, `CT-08` | Manual (Bloco 4), Postman (Bloco 5) |
| **HU-02** (Cadastro e Autenticação) | **CA-04** (Login válido e inválido — Gherkin) | `[Critério Proposto — Parcialmente Documentado]` | `CT-04`, `CT-05` | Manual (`CT-05`), Postman (`CT-04`, `CT-05`), Cypress (`CT-04`, `CT-05`) |
| **HU-03** (Carrinho e Checkout) | **CA-05** (Adicionar, atualizar, remover e recalcular — Gherkin) | `[Critério Proposto]` | `CT-06`, `CT-08` | Manual (Bloco 4), Postman (Bloco 5), Cypress (Bloco 6) |
| **HU-03** (Carrinho e Checkout) | **CA-06** (Limites de quantidade `1`–`99` e integridade do checkout) | `[Critério Proposto]` | `CT-07` | Manual / Exploratório (Bloco 4) |


---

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


---

# Etapa 5 — Gestão de Defeitos, Regressão, Métricas e Quality Gate

**Projeto:** Avaliação de Qualidade — Practice Software Testing (Toolshop)  
**Data da rodada de regressão e consolidação:** 14/12/2026  
**Rastreabilidade:** Consolida os achados e execuções das [Etapa 1](./01-etapa1-analise-produto-vv.md), [Etapa 2](./02-etapa2-plano-estrategia-testes.md), [Etapa 3](./03-etapa3-casos-teste-rastreabilidade.md) e [Etapa 4](./04-etapa4-estrategia-automacao.md).

---

## 1. Rodada de Regressão

Após a conclusão dos testes manuais (Bloco 4) e da construção das suítes automatizadas (Blocos 5 e 6), foi executada uma **rodada de regressão automatizada** sobre as funcionalidades selecionadas (`F1`, `F2`, `F3`):

| Suíte | Escopo da Regressão | Resultado Observado | Observações Técnicas |
| :--- | :--- | :---: | :--- |
| **Postman / Newman (API)** | 9 requisições / 8 endpoints / 19 assertions (`CT-01`, `CT-03`, `CT-04`, `CT-05`, `CT-06`) | **9/9 PASS (19/19 assertions)** (`9.5s`, média `980ms`) | Uma execução anterior coincidiu com o reset periódico do banco do ambiente público demo (`500` transitório), acionando os critérios de suspensão/retomada da Etapa 2; após o restabelecimento, a suíte passou **100%**. |
| **Cypress (UI E2E)** | 3 specs / 5 cenários (`auth.cy.js`, `cart.cy.js`, `catalog-product.cy.js`) | **4/5 PASS, 1 falha intermitente em `cart.cy.js`** | `auth.cy.js` (`2/2`) e `catalog-product.cy.js` (`2/2`) passaram de forma consistente. Em `cart.cy.js` (`CT-06`), apesar de `PUT /carts/*/product/quantity` retornar `200 OK`, `[data-test="cart-total"]` permaneceu intermitentemente em `$14.15` em vez de atualizar para `$28.30` — reforçando o risco `RQ-01` de dessincronização de estado no carrinho. |

---

## 2. Gestão de Defeitos

Todos os defeitos abaixo representam **comportamentos reais observados** durante a revisão estática, a execução manual/exploratória e a rodada de regressão:

### DEF-01 — Erro `HTTP 500` e dessincronização do Total do Carrinho ao informar quantidade `0`

| Campo | Informação |
| :--- | :--- |
| **ID e Descrição** | `DEF-01` — Ao alterar a quantidade de um item no carrinho (`/checkout`) para `0`, a API retorna `HTTP 500 Internal Server Error` e a interface exibe subtotal de linha (`$14.15`) divergente do Total Geral (`$1,400.85`) e do badge do carrinho (`99`). |
| **Severidade / Prioridade** | **Severidade:** Crítica \| **Prioridade:** Alta (`P1`) |
| **Passos para Reprodução** | 1. Adicionar `Combination Pliers` (`$14.15`) ao carrinho e abrir `/checkout`.<br>2. Alterar a quantidade para `99` e confirmar atualização (`$1,400.85`).<br>3. Alterar a quantidade no campo para `0` e confirmar.<br>4. Observar a resposta de `PUT /carts/{cartId}/product/quantity`, o subtotal da linha, o Total Geral e o badge do carrinho. |
| **Resultado Esperado** | Rejeição controlada (`HTTP 422` ou remoção/bloqueio na UI) com mensagem clara ao usuário e manutenção da consistência entre quantidade, subtotal da linha e Total Geral. |
| **Resultado Obtido** | `PUT /carts/{cartId}/product/quantity` retornou **HTTP `500`** sem toast; o input voltou para `1` e o subtotal da linha para `$14.15`, enquanto o Total Geral permaneceu em `$1,400.85` e o badge em `99`. |
| **Evidência** | [relatorio-execucao-manual.md](../evidencias/manual/relatorio-execucao-manual.md) (Evidência 4 — `CT-07`). |
| **Impacto para o Negócio** | **Crítico (Financeiro e UX):** Compromete a confiança no valor cobrado no momento mais sensível da compra, podendo gerar abandono de carrinho, faturamento divergente ou estornos. |
| **Status no Ciclo de Vida** | `Aberto / Reportado` *(sem acesso ao código-fonte para correção neste escopo).* |

---

### DEF-02 — Exceção JavaScript não tratada (`TypeError` em `cart_items`) e atualização intermitente do total no `/checkout`

| Campo | Informação |
| :--- | :--- |
| **ID e Descrição** | `DEF-02` — Durante a navegação no checkout (`/checkout`), o console registra `ERROR TypeError: Cannot read properties of null (reading 'cart_items')` (`chunk-XPTZBBTO.js:7`). Na regressão automatizada (`cart.cy.js`), observou-se também falha intermitente em que o total geral permaneceu em `$14.15` após `PUT` retornar `200 OK` para quantidade `2`. |
| **Severidade / Prioridade** | **Severidade:** Alta \| **Prioridade:** Alta (`P1`) |
| **Passos para Reprodução** | 1. Adicionar um produto ao carrinho e acessar `/checkout` com DevTools Console aberto.<br>2. Atualizar a quantidade (`1 → 2`) e avançar para a etapa `2 SIGN IN` (`Proceed to checkout`).<br>3. Inspecionar o Console do navegador e o recálculo de `[data-test="cart-total"]`. |
| **Resultado Esperado** | Nenhuma exceção não tratada no Console e recálculo determinístico e imediato de `[data-test="cart-total"]` após resposta `200 OK` da API. |
| **Resultado Obtido** | Exceção `TypeError: Cannot read properties of null (reading 'cart_items')` registrada no Console e falha intermitente de re-renderização do total (`$14.15` vs. `$28.30`) na regressão Cypress. |
| **Evidência** | [relatorio-execucao-manual.md](../evidencias/manual/relatorio-execucao-manual.md) (Evidência 4) e screenshot de falha intermitente em `evidencias/cypress/screenshots/cart.cy.js/`. |
| **Impacto para o Negócio** | **Alto (Operacional e UX):** Instabilidade na camada de estado do carrinho pode travar a transição para o pagamento ou exibir valores defasados ao cliente. |
| **Status no Ciclo de Vida** | `Aberto / Reportado` |

---

### DEF-03 — Mensagem de erro incorreta (`"The selected product id is invalid."`) ao informar quantidade `100` no carrinho

| Campo | Informação |
| :--- | :--- |
| **ID e Descrição** | `DEF-03` — Ao tentar atualizar a quantidade de um produto válido no carrinho para `100` (acima do máximo `99`), a API retorna `HTTP 422` e a UI exibe o toast enganoso `"The selected product id is invalid."`. |
| **Severidade / Prioridade** | **Severidade:** Média \| **Prioridade:** Média (`P2`) |
| **Passos para Reprodução** | 1. Com `Combination Pliers` no carrinho em `/checkout`, alterar a quantidade para `100`.<br>2. Observar a resposta HTTP e o toast exibido. |
| **Resultado Esperado** | Retorno `HTTP 422` com mensagem clara sobre o limite máximo permitido (ex.: `"Quantity must be between 1 and 99."`). |
| **Resultado Obtido** | Retornou `HTTP 422` com toast `"The selected product id is invalid."`, confundindo o usuário sobre a causa real do erro. |
| **Evidência** | [relatorio-execucao-manual.md](../evidencias/manual/relatorio-execucao-manual.md) (Evidência 4 — `CT-07`). |
| **Impacto para o Negócio** | **Médio (UX e Suporte):** Gera confusão em compras de maior volume e aumenta chamados desnecessários ao suporte. |
| **Status no Ciclo de Vida** | `Aberto / Reportado` |

---

### DEF-04 — Overflow horizontal no `/checkout` mobile (`390×844`), sobreposição de botões flutuantes e falhas de acessibilidade

| Campo | Informação |
| :--- | :--- |
| **ID e Descrição** | `DEF-04` — Em viewport mobile (`390×844`), a tabela de `/checkout` gera overflow horizontal (`379.79px > 375.2px`) e botões flutuantes fixos (`"Show live shop activity"` / `"Open chat"`) sobrepõem inputs e rodapé. Além disso, faltam `aria-required` no campo `Password`, `aria-label` nos botões de exibir senha e remover item (`×`), e há inconsistência nos indicadores `*` em `/auth/register`. |
| **Severidade / Prioridade** | **Severidade:** Média \| **Prioridade:** Média (`P2`) |
| **Passos para Reprodução** | 1. Abrir `/auth/register` e inspecionar os `<label>`, `aria-required` de `#password` e `aria-label` do botão de olho.<br>2. Abrir `/checkout` (com 1 item) em `390×844`, verificar rolagem horizontal, sobreposição dos botões flutuantes e ausência de `aria-label` no botão `×`. |
| **Resultado Esperado** | Ausência de overflow horizontal/sobreposição em `390×844`, indicação consistente de campos obrigatórios e `aria-label` em todos os botões de ícone. |
| **Resultado Obtido** | Overflow horizontal em `/checkout`, sobreposição visual de botões flutuantes e atributos de acessibilidade ausentes. |
| **Evidência** | [relatorio-execucao-manual.md](../evidencias/manual/relatorio-execucao-manual.md) (Evidência 5 — `CT-08`) e [evidencia-execucao-manual-mobile-checkout.png](../evidencias/manual/evidencia-execucao-manual-mobile-checkout.png). |
| **Impacto para o Negócio** | **Médio (UX, Conversão Mobile e Conformidade):** Dificulta a conclusão de compras em dispositivos móveis e compromete acessibilidade (WCAG) para usuários de leitores de tela. |
| **Status no Ciclo de Vida** | `Aberto / Reportado` |

---

### DEF-05 — Inconsistências de documentação OpenAPI, versionamento na UI e dado residual de teste no catálogo

| Campo | Informação |
| :--- | :--- |
| **ID e Descrição** | `DEF-05` — Divergência de versão na UI (`v5.0` no `<title>` vs. `v2.5` no rodapé), dado de teste residual no filtro de marcas (`"Test Brand 1797290314410 Updated"`), resposta `409` de `POST /users/register` na doc Swagger copiada de *Brand* (`"slug"`), schemas de erro ausentes (`400`/`403`/`422`/`423`), parâmetros `CO₂`/`eco-friendly` omitidos em `GET /products` e uso do verbo experimental `HTTP QUERY` incompatível com proxies padrão como o do Cypress. |
| **Severidade / Prioridade** | **Severidade:** Baixa \| **Prioridade:** Baixa (`P3`) |
| **Passos para Reprodução** | 1. Acessar `/` e comparar `<title>`, rodapé e filtro `By brand`.<br>2. Acessar `https://api.practicesoftwaretesting.com/api/documentation` e inspecionar `POST /users/register`, `POST /users/login` e `GET /products`. |
| **Resultado Esperado** | Versionamento coerente, base de marcas higienizada e documentação OpenAPI fiel ao comportamento real da API. |
| **Resultado Obtido** | Inconsistências documentais, versionamento divergente e massa de teste residual exposta. |
| **Evidência** | Revisão Estática `RE-01` a `RE-06` ([Etapa 1](./01-etapa1-analise-produto-vv.md)). |
| **Impacto para o Negócio** | **Baixo (Operacional e Credibilidade):** Atrasa integrações/automação de QA e reduz a percepção de profissionalismo da loja. |
| **Status no Ciclo de Vida** | `Aberto / Reportado` |

---

## 3. Estratégia de Reteste e Regressão Pós-Correção

Caso a equipe de desenvolvimento disponibilize uma nova build com correções para os defeitos reportados, deverá ser executada a seguinte estratégia:

1. **Reteste Direcionado (Confirmation Testing):**
   - `DEF-01` e `DEF-03`: Reexecutar `CT-07` em `/checkout` validando `PUT /carts/{cartId}/product/quantity` com valores `0`, `-1`, `1`, `99` e `100` (confirmando ausência de `HTTP 500`, mensagem clara de faixa `1–99` e sincronia entre subtotal, Total Geral e badge). Recomenda-se incluir os 5 caminhos unitários propostos na Caixa-Branca (Etapa 3).
   - `DEF-02`: Reexecutar navegação completa do `/checkout` monitorando DevTools Console (zero `TypeError`) e executar `cart.cy.js` em múltiplas iterações consecutivas (ex.: 5×) para confirmar eliminação da intermitência de recálculo.
   - `DEF-04`: Reexecutar `CT-08` em `390×844` e auditar atributos `aria-required`, `aria-label` e rótulos `*` em `/auth/register` e `/checkout`.
   - `DEF-05`: Revalidar contrato OpenAPI e higienização do filtro de marcas.
2. **Regressão Automatizada Completa:**
   - Executar 100% da suíte **Postman/Newman** (`npm run test:api`) e 100% da suíte **Cypress** (`npm run cy:run`), exigindo **100% de aprovação** sem falhas intermitentes.
   - Expandir a suíte Postman com cenários negativos adicionais para `PUT /carts/{cartId}/product/quantity` (`quantity: 0` e `quantity: 100`) para impedir regressão de `DEF-01` e `DEF-03`.

---

## 4. Métricas de Qualidade

### 4.1 Indicadores Consolidados dos Casos de Teste (`CT-01` a `CT-08`)

| Indicador | Valor | Detalhamento |
| :--- | :---: | :--- |
| **Quantidade de testes planejados** | **8** | `CT-01` a `CT-08` (cobrindo `HU-01`–`HU-03` e `CA-01`–`CA-06`) |
| **Quantidade de testes executados** | **8** | 5 executados manualmente (`CT-01`, `CT-02`, `CT-05`, `CT-07`, `CT-08`) + 3 via automação (`CT-03`, `CT-04`, `CT-06`) — sendo `CT-01`, `CT-02` e `CT-05` também revalidados em automação |
| **Quantidade de testes aprovados** | **6** | `CT-01`, `CT-02`, `CT-03` *(fluxo positivo API)*, `CT-04`, `CT-05`, `CT-06` *(aprovado na execução principal; atenção à intermitência na regressão)* |
| **Quantidade de testes reprovados** | **2** | `CT-07` (`DEF-01`, `DEF-02`, `DEF-03`) e `CT-08` (`DEF-04`) |
| **Quantidade de testes bloqueados e não executados** | **0** | 0 bloqueados / 0 não executados (100% de execução dos 8 casos planejados) |
| **Taxa de aprovação** | **75,0%** | $6 / 8 \times 100\%$ |
| **Taxa de falha** | **25,0%** | $2 / 8 \times 100\%$ |
| **Quantidade de testes automatizados** | **14** | **9** cenários/requisições de API (Postman/Newman, 19 assertions) + **5** cenários E2E de UI (Cypress, 3 specs) |
| **Quantidade de defeitos por severidade** | **5 no total** | **Crítica:** 1 (`DEF-01`) \| **Alta:** 1 (`DEF-02`) \| **Média:** 2 (`DEF-03`, `DEF-04`) \| **Baixa:** 1 (`DEF-05`) |

---

## 5. Relação com os Princípios de Teste de Software (ISTQB)

1. **Princípio 1 — O teste demonstra a presença de defeitos, não a sua ausência:**  
   Embora 100% da suíte Postman (`9/9`) e da execução principal do Cypress (`5/5`) tenham sido aprovadas, a aplicação não estava livre de falhas: o teste exploratório de valor limite (`CT-07`) revelou um erro `HTTP 500` com dessincronização financeira no carrinho (`DEF-01`), e a rodada de regressão expôs falha intermitente de sincronização no total (`DEF-02`).
2. **Princípio 2 — Teste exaustivo é impossível:**  
   Não seria viável testar todas as combinações de produtos, filtros, senhas e quantidades. Aplicamos **análise baseada em risco** (`RQ-01`–`RQ-03`), **particionamento de equivalência** (`CT-01`, `CT-03`, `CT-05`) e **análise do valor limite** (`0`, `1`, `99`, `100` em `CT-07`), obtendo alta detecção de defeitos com apenas 8 casos bem direcionados.
3. **Princípio 3 — Teste antecipado economiza tempo e dinheiro (Shift-Left):**  
   A **revisão estática** realizada na Etapa 1 identificou precocemente inconsistências na especificação OpenAPI (`RE-04`–`RE-06`), problemas de acessibilidade (`RE-02`–`RE-03`) e o `TypeError` em `cart_items`, direcionando imediatamente o foco dos testes dinâmicos e da proposta de caixa-branca.
4. **Princípio 4 — Agrupamento de defeitos (Defect Clustering):**  
   A maioria dos defeitos de maior impacto concentrou-se em um único módulo crítico — **F3 (Carrinho e Checkout)**: `DEF-01` (Crítico), `DEF-02` (Alto), `DEF-03` (Médio) e o overflow mobile de `DEF-04` (Médio), confirmando a necessidade de reforçar a cobertura unitária e de regressão nesse componente.

---

## 6. Parecer Final de Qualidade — Quality Gate

### Decisão: **`GO WITH RESTRICTIONS`** *(Condicionado à correção obrigatória de `DEF-01` e `DEF-02` antes da liberação em produção)*

### Fundamentação Técnica
1. **O que sustenta o potencial de liberação:**
   - Os fluxos principais (*happy paths*) de descoberta de produto (`CT-01`), bloqueio de itens `Out of stock` (`CT-02`), cadastro de usuário (`CT-03`), autenticação JWT válida e rejeição segura `401` (`CT-04`, `CT-05`) e operações básicas de carrinho na API (`9/9` Postman, tempo médio `980ms`) operam de forma funcional e aderente aos critérios propostos.
2. **Restrições obrigatórias (bloqueadores pré-release):**
   - **`DEF-01` (Crítico):** O erro `HTTP 500` ao informar quantidade `0` em `/checkout` e a consequente dessincronização entre subtotal da linha (`$14.15`) e Total Geral (`$1,400.85`) representam risco financeiro e de confiança inaceitável na jornada de compra.
   - **`DEF-02` (Alto):** A exceção não tratada `TypeError: Cannot read properties of null (reading 'cart_items')` e a falha intermitente observada na regressão do Cypress (`cart-total` desatualizado após `PUT 200`) exigem correção de gerenciamento de estado e reteste de estabilidade antes da virada.
   - *Nota de corte:* Caso o cronograma da release **não permita** a correção e o reteste desses dois defeitos antes da publicação, a recomendação converte-se automaticamente em **`NO-GO`**.
3. **Riscos residuais aceitos sob monitoramento (pós-release / próxima sprint):**
   - `DEF-03` (mensagem `422` imprecisa para qty `100`), `DEF-04` (overflow mobile em `/checkout` e lacunas de acessibilidade `ARIA`) e `DEF-05` (ajustes de documentação OpenAPI, versionamento e higienização de massa) devem ser priorizados no backlog imediato.
4. **Limitações conhecidas da estratégia utilizada:**
   - Não foram executados testes unitários nem testes de integração internos (ausência de acesso ao código-fonte e banco de dados).
   - Não foram executados testes de carga/estresse nem testes invasivos de segurança (vedados no ambiente público compartilhado).
   - A validação de critérios propostos (`[Critério Proposto]`) substituiu o UAT formal com Product Owner e usuários finais.
   - O ambiente público demo está sujeito a resets periódicos (o que exigiu reexecução após `500` transitório), e o uso do método experimental `HTTP QUERY` na busca da Home impediu sua cobertura direta via proxy do Cypress 14.

