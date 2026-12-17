import './commands';

// Ignora exceções não tratadas conhecidas da aplicação demo (ex.: TypeError em cart_items observado na Etapa 1/3)
// para que as assertions de negócio determinem o resultado do cenário funcional.
Cypress.on('uncaught:exception', (err) => {
  if (err.message && err.message.includes("reading 'cart_items'")) {
    return false;
  }
});
