import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import App from './App';
import authReducer from './slices/authSlice';

jest.mock('./pages/Login', () => () => <h2>Loginnn</h2>);
jest.mock('./pages/Dashboard', () => () => <h2>ATM Dashboard</h2>);

function createStore(authOverride = {}) {
  return configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        isAuthenticated: false,
        accountNumber: null,
        token: null,
        balance: 0,
        transactions: [],
        ...authOverride
      }
    }
  });
}

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
});

test('renders login page when user is not authenticated', async () => {
  render(
    <Provider store={createStore()}>
      <App />
    </Provider>
  );

  expect(await screen.findByRole('heading', { name: /loginnn/i })).toBeInTheDocument();
});

test('redirects authenticated user from / to dashboard', async () => {
  render(
    <Provider store={createStore({ isAuthenticated: true })}>
      <App />
    </Provider>
  );

  expect(await screen.findByRole('heading', { name: /ATM Dashboard/i })).toBeInTheDocument();
});

test('redirects unauthenticated user from /dashboard to login', async () => {
  window.history.pushState({}, '', '/dashboard');

  render(
    <Provider store={createStore()}>
      <App />
    </Provider>
  );

  expect(await screen.findByRole('heading', { name: /loginnn/i })).toBeInTheDocument();
});
