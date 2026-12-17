const API_URL = 'https://api.practicesoftwaretesting.com';

describe('F1 — Detalhes do Produto e Regra de Estoque (CT-01 e CT-02)', () => {
  it('[Positivo | CT-01] Deve exibir detalhes completos e habilitar compra para produto em estoque', () => {
    cy.request(`${API_URL}/products/search?q=Combination%20Pliers`).then((res) => {
      expect(res.status).to.eq(200);
      const product = res.body.data.find((p) => p.in_stock) || res.body.data[0];
      expect(product, 'Produto em estoque deve existir').to.not.be.undefined;

      cy.visit(`/product/${product.id}`);

      cy.get('[data-test="product-name"]').should('be.visible').and('contain.text', product.name);
      cy.get('[data-test="unit-price"]').should('be.visible').and('contain.text', Number(product.price).toFixed(2));
      cy.get('[data-test="co2-rating-badge"]').should('exist');
      cy.get('[data-test="quantity"]').should('be.visible').and('not.be.disabled').and('have.value', '1');
      cy.get('[data-test="add-to-cart"]').should('be.visible').and('not.be.disabled');

      cy.screenshot('ct01-detalhe-produto-em-estoque');
    });
  });

  it('[Negativo | CT-02] Deve bloquear adição ao carrinho para produto sem estoque (Out of stock)', () => {
    cy.request(`${API_URL}/products/search?q=Long%20Nose%20Pliers`).then((res) => {
      expect(res.status).to.eq(200);
      const outOfStockProduct = res.body.data.find((p) => !p.in_stock) || res.body.data[0];
      expect(outOfStockProduct, 'Produto sem estoque deve existir').to.not.be.undefined;

      cy.visit(`/product/${outOfStockProduct.id}`);

      cy.get('[data-test="product-name"]').should('be.visible').and('contain.text', outOfStockProduct.name);
      cy.get('[data-test="out-of-stock"]').should('be.visible').and('contain.text', 'Out of stock');
      cy.get('[data-test="quantity"]').should('be.disabled');
      cy.get('[data-test="add-to-cart"]').should('be.disabled');

      cy.screenshot('ct02-produto-out-of-stock-bloqueado');
    });
  });
});
