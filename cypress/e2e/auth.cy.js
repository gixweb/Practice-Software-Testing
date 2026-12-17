describe('F2 — Autenticação de Clientes (CT-04 e CT-05)', () => {
  it('[Negativo | CT-05] Deve rejeitar login com credenciais inválidas (HTTP 401) e manter usuário em /auth/login', () => {
    cy.intercept('POST', '**/users/login').as('loginInvalid');

    cy.visit('/auth/login');
    cy.get('[data-test="email"]').should('be.visible').type('naoexiste.qa@example.com');
    cy.get('[data-test="password"]').type('SenhaErrada@999');
    cy.get('[data-test="login-submit"]').click();

    cy.wait('@loginInvalid').its('response.statusCode').should('eq', 401);

    cy.url().should('include', '/auth/login');
    cy.get('[data-test="login-error"]')
      .should('be.visible')
      .and('contain.text', 'Invalid email or password');

    cy.screenshot('ct05-login-invalido-401');
  });

  it('[Positivo | CT-04] Deve autenticar cliente cadastrado com credenciais válidas e redirecionar para /account', () => {
    cy.createTestUser().then((user) => {
      cy.intercept('POST', '**/users/login').as('loginValid');

      cy.visit('/auth/login');
      cy.get('[data-test="email"]').should('be.visible').type(user.email);
      cy.get('[data-test="password"]').type(user.password);
      cy.get('[data-test="login-submit"]').click();

      cy.wait('@loginValid').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        expect(interception.response.body).to.have.property('access_token').and.not.be.empty;
      });

      cy.url().should('include', '/account');
      cy.get('[data-test="nav-menu"]').should('be.visible').and('contain.text', `${user.first_name} ${user.last_name}`);

      cy.screenshot('ct04-login-valido-account');
    });
  });
});
