# Evidências de Execução Manual — Etapa 3

**Data da execução:** 14/12/2026  
**Aplicação:** `https://practicesoftwaretesting.com/`  
**Casos executados manualmente:** 5 de 8 (`CT-01`, `CT-02`, `CT-05`, `CT-07`, `CT-08`)  
**Resumo:** 3 Aprovados (`CT-01`, `CT-02`, `CT-05`) | 2 Reprovados (`CT-07`, `CT-08`)

---

## Evidência 1 — `CT-01` (Busca por termo válido e termo inexistente) — **APROVADO**
- **Busca `"Pliers"`:** Exibiu cabeçalho `"Searched for: Pliers"`, contador `"4 products found for 'Pliers'"` e 4 cartões completos (imagem, preço e classificação CO₂ `D`):
  1. `Combination Pliers` — `$14.15` (`assets/img/products/pliers01.avif`)
  2. `Pliers` — `$12.01` (`assets/img/products/pliers02.avif`)
  3. `Long Nose Pliers` — `$14.24` (`Out of stock`, `assets/img/products/pliers04.avif`)
  4. `Slip Joint Pliers` — `$9.17` (`assets/img/products/pliers05.avif`)
- **Busca `"ProdutoInexistenteXYZ999"`:** `GET /products/search` retornou HTTP `200`; exibiu `"Searched for: ProdutoInexistenteXYZ999"`, `"0 products found for 'ProdutoInexistenteXYZ999'"` e `"There are no products found."` com 0 cartões.

## Evidência 2 — `CT-02` (Regra `Out of stock` e filtros combinados) — **APROVADO**
- **Filtros `Pliers` + `ForgeFlex Tools`:** Listou exatamente 2 produtos correspondentes (`Combination Pliers` `$14.15` e `Pliers` `$12.01`).
- **Página de detalhes de `Long Nose Pliers` (`$14.24`):** Exibiu indicação `"Out of stock"`, campo de quantidade `disabled="true"` e botão `Add to cart` `disabled=""`, impedindo a adição ao carrinho.

## Evidência 3 — `CT-05` (Autenticação com credenciais inválidas) — **APROVADO**
- **Cenário A (`customer@practicesoftwaretesting.com` / `SenhaErrada@999`):** `POST /users/login` retornou HTTP `401` e a UI exibiu `"Invalid email or password"`.
- **Cenário B (`naoexiste.qa@example.com` / `Qa@Toolshop2026!`):** `POST /users/login` retornou HTTP `401` e a UI exibiu exatamente a mesma mensagem genérica `"Invalid email or password"`.
- **Estado de sessão:** Permaneceu em `/auth/login`, navbar manteve `"Sign in"` e `GET /users/me` retornou HTTP `401`.

## Evidência 4 — `CT-07` (Valor limite de quantidade `0`, `1`, `99`, `100` e Exploratório no Checkout) — **REPROVADO**
- **Detalhe de `Combination Pliers` (`$14.15`):**
  - `0` e `-1`: ajustados automaticamente para `1` e adicionados ao carrinho.
  - `100`: ajustado para `99` com alertas `"Product added to shopping cart."` e `"You can order at most 99 of this product."`.
- **Carrinho (`/checkout` — Etapa `1 CART`):**
  - Quantidade `99`: `PUT /carts/.../product/quantity` → HTTP `200`, subtotal e total atualizados para `$1,400.85`, badge `99`, toast `"Product quantity updated."`.
  - Quantidade `0`: `PUT /carts/.../product/quantity` → **HTTP `500`** (sem toast); a UI reverteu o input para `1` e subtotal da linha para `$14.15`, **mas o Total do carrinho permaneceu dessincronizado em `$1,400.85` e o badge em `99`**.
  - Quantidade `100`: `PUT /carts/.../product/quantity` → **HTTP `422`**, exibindo toast incorreto/enganoso **`"The selected product id is invalid."`**.
- **Console/Network em `1 CART → 2 SIGN IN`:**
  - `ERROR TypeError: Cannot read properties of null (reading 'cart_items')` (`chunk-XPTZBBTO.js:7`).
  - `ERROR [object Object]` (`chunk-XPTZBBTO.js:7`).

## Evidência 5 — `CT-08` (Não Funcional: Usabilidade, Acessibilidade, Mobile `390×844` e Tempo Passivo) — **REPROVADO**
- **Desempenho passivo:** Requisição `QUERY /products` (HTTP `200`) respondeu em **1445 ms** (`< 2000 ms`, aprovado neste critério).
- **Acessibilidade (`/auth/register` e `/checkout`):**
  - Apenas `Date of Birth *` possui `*` no `<label>`; `Password` não possui `*` nem `aria-required="true"`.
  - Botão de exibir/ocultar senha e botão de remover item (`×`) em `/checkout` não possuem `aria-label` nem `title`.
- **Responsividade Mobile (`390×844`):**
  - Home (`/`) e Cadastro (`/auth/register`): sem overflow horizontal, porém botões flutuantes fixos (`"Show live shop activity"` / `"Open chat"`) sobrepõem campos/textos durante a rolagem e `<select>` exibe seta duplicada.
  - Checkout (`/checkout` com 1 item): **overflow horizontal detectado** (tabela do carrinho com borda direita em `379.79px > 375.2px`, gerando barra de rolagem horizontal).
- **Captura de tela anexada:** [evidencia-execucao-manual-mobile-checkout.png](./evidencia-execucao-manual-mobile-checkout.png)
