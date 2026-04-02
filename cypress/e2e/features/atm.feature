Feature: ATM login and transactions
  As an account holder
  I want to login and perform transactions
  So that I can manage my account balance

  Background:
    Given I open the ATM login page

  Scenario: Successful account login
    When I login with account number "123456" and pin "1111"
    Then I should be redirected to the dashboard
    And I should see my current balance

  Scenario: Deposit and withdraw update balance and history
    Given I am logged in as the default account
    When I deposit amount 5000
    Then my balance should be 105000
    And I should see a DEPOSIT transaction in history
    When I withdraw amount 2000
    Then my balance should be 103000
    And I should see a WITHDRAW transaction in history
