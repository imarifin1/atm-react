/* global cy */
import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';

Given('I open the ATM login page', () => {
  cy.visit('/');
});

Given('I am logged in as the default account', () => {
  cy.loginAsDefaultUser();
});

When('I login with account number {string} and pin {string}', (accountNumber, pin) => {
  cy.get('[data-cy="account-number-input"]').clear().type(accountNumber);
  cy.get('[data-cy="pin-input"]').clear().type(pin);
  cy.get('[data-cy="login-button"]').click();
});

When('I deposit amount {int}', (amount) => {
  cy.get('[data-cy="amount-input"]').clear().type(String(amount));
  cy.get('[data-cy="deposit-button"]').click();
});

When('I withdraw amount {int}', (amount) => {
  cy.get('[data-cy="amount-input"]').clear().type(String(amount));
  cy.get('[data-cy="withdraw-button"]').click();
});

Then('I should be redirected to the dashboard', () => {
  cy.url().should('include', '/dashboard');
});

Then('I should see my current balance', () => {
  cy.get('[data-cy="balance-display"]').should('contain.text', 'Balance: Rp');
});

Then('my balance should be {int}', (balance) => {
  const formatted = `Rp ${balance.toLocaleString()}`;
  cy.get('[data-cy="balance-display"]').should('contain.text', formatted);
});

Then('I should see a DEPOSIT transaction in history', () => {
  cy.get('[data-cy="transaction-item"]').should('contain.text', 'DEPOSIT');
});

Then('I should see a WITHDRAW transaction in history', () => {
  cy.get('[data-cy="transaction-item"]').should('contain.text', 'WITHDRAW');
});
