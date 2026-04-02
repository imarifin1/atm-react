import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';

import LoginForm from './Login';
import authReducer from '../slices/authSlice';
import API from '../api';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}));

jest.mock('../api', () => ({
  __esModule: true,
  default: {
    post: jest.fn()
  }
}));

function createTestStore() {
  return configureStore({
    reducer: {
      auth: authReducer
    }
  });
}

function renderLogin() {
  return render(
    <Provider store={createTestStore()}>
      <LoginForm />
    </Provider>
  );
}

beforeEach(() => {
  localStorage.clear();
  jest.clearAllMocks();
});

test('render login form', () => {
  renderLogin();

  expect(screen.getByText(/Loginnn/i)).toBeInTheDocument();
  expect(screen.getByPlaceholderText(/Account Number/i)).toBeInTheDocument();
  expect(screen.getByPlaceholderText(/PIN/i)).toBeInTheDocument();
});

test('shows validation errors when form is invalid', async () => {
  renderLogin();

  fireEvent.click(screen.getByRole('button', { name: /login/i }));

  expect(await screen.findByText(/Account number required/i)).toBeInTheDocument();
  expect(await screen.findByText(/PIN required/i)).toBeInTheDocument();

  fireEvent.change(screen.getByPlaceholderText(/Account Number/i), {
    target: { value: '123456' }
  });
  fireEvent.change(screen.getByPlaceholderText(/PIN/i), {
    target: { value: '123' }
  });

  fireEvent.click(screen.getByRole('button', { name: /login/i }));

  expect(await screen.findByText(/PIN must be 4 digits/i)).toBeInTheDocument();
});

test('submits login, updates auth, and navigates to dashboard', async () => {
  API.post.mockResolvedValueOnce({
    data: {
      accountNumber: '123456',
      balance: 100000,
      transactions: [],
      token: 'fake-token'
    }
  });

  renderLogin();

  fireEvent.change(screen.getByPlaceholderText(/Account Number/i), {
    target: { value: '123456' }
  });
  fireEvent.change(screen.getByPlaceholderText(/PIN/i), {
    target: { value: '1111' }
  });

  fireEvent.click(screen.getByRole('button', { name: /login/i }));

  await waitFor(() => {
    expect(API.post).toHaveBeenCalledWith('/login', {
      accountNumber: '123456',
      pin: '1111'
    });
  });

  await waitFor(() => {
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });

  const auth = JSON.parse(localStorage.getItem('auth'));
  expect(auth.isAuthenticated).toBe(true);
  expect(auth.accountNumber).toBe('123456');
  expect(auth.token).toBe('fake-token');
});

test('shows alert when login fails', async () => {
  API.post.mockRejectedValueOnce(new Error('Invalid credentials'));
  const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});

  renderLogin();

  fireEvent.change(screen.getByPlaceholderText(/Account Number/i), {
    target: { value: '123456' }
  });
  fireEvent.change(screen.getByPlaceholderText(/PIN/i), {
    target: { value: '1111' }
  });

  fireEvent.click(screen.getByRole('button', { name: /login/i }));

  await waitFor(() => {
    expect(alertSpy).toHaveBeenCalledWith('Invalid credentials');
  });

  expect(mockNavigate).not.toHaveBeenCalled();
  expect(localStorage.getItem('auth')).toBeNull();

  alertSpy.mockRestore();
});
