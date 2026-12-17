const API_URL = 'https://api.practicesoftwaretesting.com';

describe('F3 — Carrinho de Compras e Recálculo de Totais (CT-06)', () => {
  it('[Positivo | CT-06] Deve adicionar produto ao carrinho, atualizar quantidade (1 -> 2), recalcular total e remover item', () => {
    cy.intercept('PUT', '**/carts/*/product/quantity').as('updateQty');
    cy.intercept('DELETE', '**/carts/*/product/*').as('removeItem');

    // Obtém dinamicamente o produto "Combination Pliers" em estoque via API para evitar fragilidade por ID fixo
    cy.request(`${API_URL}/products/search?q=Combination%20Pliers`).then((res) => {
      expect(res.status).to.eq(200);
      const product = res.body.data.find((p) => p.name === 'Combination Pliers' && p.in_stock) || res.body.data[0];
      expect(product, 'Produto Combination Pliers deve existir').to.not.be.undefined;

      const unitPrice = Number(product.price);
      const expectedDoubleTotal = (unitPrice * 2).toFixed(2);

      // Acessa a página de detalhes do produto
      cy.visit(`/product/${product.id}`);
      cy.get('[data-test="product-name"]').should('contain.text', product.name);
      cy.get('[data-test="unit-price"]').should('contain.text', unitPrice.toFixed(2));

      // Adiciona ao carrinho
      cy.get('[data-test="add-to-cart"]').should('not.be.disabled').click();
      cy.get('[data-test="cart-quantity"]').should('be.visible').and('contain.text', '1');

      // Acessa /checkout (1 CART)
      cy.get('[data-test="nav-cart"]').click();
      cy.url().should('include', '/checkout');
      cy.get('[data-test="product-title"]').should('contain.text', product.name);
      cy.get('[data-test="cart-total"]').should('contain.text', `$${unitPrice.toFixed(2)}`);

      // Atualiza quantidade de 1 para 2 e valida recálculo exato
      cy.get('[data-test="product-quantity"]').clear().type('2{enter}');
      cy.wait('@updateQty').its('response.statusCode').should('eq', 200);
      cy.get('[data-test="line-price"]').should('contain.text', `$${expectedDoubleTotal}`);
      cy.get('[data-test="cart-total"]').should('contain.text', `$${expectedDoubleTotal}`);
      cy.screenshot('ct06-carrinho-atualizado-qty-2');

      // Remove o item e valida estado de carrinho vazio
      cy.get('a.btn-danger, button.btn-danger').first().click();
      cy.wait('@removeItem').its('response.statusCode').should('be.oneOf', [200, 204]);
      cy.contains('The cart is empty').should('be.visible');
    });
  });
});
