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
