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
