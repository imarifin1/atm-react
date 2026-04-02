/* global Cypress, cy */
Cypress.Commands.add('loginAsDefaultUser', () => {
  cy.request('POST', 'http://localhost:5000/login', {
    accountNumber: '123456',
    pin: '1111'
  }).then((response) => {
    const auth = {
      ...response.body,
      isAuthenticated: true
    };

    cy.window().then((win) => {
      win.localStorage.setItem('auth', JSON.stringify(auth));
    });
  });

  cy.visit('/dashboard');
  cy.url().should('include', '/dashboard');
});
