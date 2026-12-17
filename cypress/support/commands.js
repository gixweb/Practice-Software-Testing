const API_URL = 'https://api.practicesoftwaretesting.com';

/**
 * Cria um usuário sintético único via API para manter os testes de UI independentes e repetíveis.
 */
Cypress.Commands.add('createTestUser', (overrides = {}) => {
  const uniqueEmail = `qa.cypress.${Date.now()}.${Math.floor(Math.random() * 1000)}@example.com`;
  const user = {
    first_name: 'Ana',
    last_name: 'Silva',
    address: {
      street: 'Av Paulista 100',
      city: 'Sao Paulo',
      state: 'SP',
      country: 'BR',
      postal_code: '01310100',
    },
    phone: '11999990000',
    dob: '1995-05-15',
    password: 'Qa@Toolshop2026!',
    email: uniqueEmail,
    ...overrides,
  };

  return cy
    .request({
      method: 'POST',
      url: `${API_URL}/users/register`,
      body: user,
    })
    .then((response) => {
      expect(response.status).to.eq(201);
      return user;
    });
});
