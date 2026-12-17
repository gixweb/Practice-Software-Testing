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
