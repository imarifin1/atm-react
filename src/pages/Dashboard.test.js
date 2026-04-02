import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import DashboardForm from './Dashboard.jsx';
import authReducer from '../slices/authSlice';
import { setTransactions } from '../slices/authSlice';
import API from '../api';

const mockNavigate = jest.fn();
const mockSocketHandlers = {};
const mockSocketOn = jest.fn((event, callback) => {
  mockSocketHandlers[event] = callback;
});
const mockSocketOff = jest.fn((event) => {
  delete mockSocketHandlers[event];
});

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

jest.mock('../socket', () => ({
  __esModule: true,
  default: {
    on: (...args) => mockSocketOn(...args),
    off: (...args) => mockSocketOff(...args)
  }
}));

function createTestStore(preloadedAuth = {}) {
  return configureStore({
    reducer: {
      auth: authReducer
    },
    preloadedState: {
      auth: {
        isAuthenticated: true,
        accountNumber: '123456',
        token: 'fake-token',
        balance: 100000,
        transactions: [],
        ...preloadedAuth
      }
    }
  });
}

function renderDashboard(preloadedAuth) {
  return render(
    <Provider store={createTestStore(preloadedAuth)}>
      <DashboardForm />
    </Provider>
  );
}

function renderDashboardWithStore(preloadedAuth) {
  const store = createTestStore(preloadedAuth);
  const view = render(
    <Provider store={store}>
      <DashboardForm />
    </Provider>
  );

  return { store, ...view };
}

beforeEach(() => {
  localStorage.clear();
  jest.clearAllMocks();
  Object.keys(mockSocketHandlers).forEach((event) => delete mockSocketHandlers[event]);
});

afterEach(() => {
  jest.useRealTimers();
});

test('render dashboard form', () => {
  renderDashboard();

  expect(screen.getByText(/ATM Dashboard/i)).toBeInTheDocument();
  expect(screen.getByText(/Deposit/i)).toBeInTheDocument();
});

test('logout button clears auth and redirects to login page', () => {
  localStorage.setItem('auth', JSON.stringify({
    isAuthenticated: true,
    accountNumber: '123456',
    token: 'fake-token',
    balance: 100000,
    transactions: []
  }));

  renderDashboard();

  fireEvent.click(screen.getByRole('button', { name: /logout/i }));

  expect(localStorage.getItem('auth')).toBeNull();
  expect(mockNavigate).toHaveBeenCalledWith('/', { replace: true });
});

test('deposit button sends amount and account number, then clears input', async () => {
  API.post.mockResolvedValueOnce({
    data: {
      balance: 150000,
      transactions: [{ type: 'DEPOSIT', amount: 50000, date: '2026-04-01' }]
    }
  });

  renderDashboard({
    accountNumber: '123456'
  });

  const amountInput = screen.getByPlaceholderText(/Enter Amount/i);
  fireEvent.change(amountInput, { target: { value: '50000' } });
  fireEvent.click(screen.getByRole('button', { name: /deposit/i }));

  await waitFor(() => {
    expect(API.post).toHaveBeenCalledWith('/deposit', {
      accountNumber: '123456',
      amount: 50000
    });
  });

  await waitFor(() => {
    expect(amountInput.value).toBe('');
  });

  expect(screen.getByText(/Balance: Rp 150,000/i)).toBeInTheDocument();
  expect(screen.getByText(/DEPOSIT - Rp 50,000 - 2026-04-01/i)).toBeInTheDocument();
});

test('show Invalid deposit amount if amount under 0', async () => {
  const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
  API.post.mockResolvedValueOnce({ data: {} });

  renderDashboard({ accountNumber: '123456' });
  const amountInput = screen.getByPlaceholderText(/Enter Amount/i);
  fireEvent.change(amountInput, { target: { value: '-1000' } });
  fireEvent.click(screen.getByRole('button', { name: /deposit/i }));

  await waitFor(() => {
    expect(API.post).not.toHaveBeenCalled();
  });

  expect(alertSpy).toHaveBeenCalledWith('Invalid deposit amount');

  alertSpy.mockRestore();
});

test('withdraw sends amount and accountNumber, then clear amount', async () => {
  API.post.mockResolvedValueOnce({
    data: {
      balance: 80000,
      transactions: [{ type: 'WITHDRAW', amount: 20000, date: '2026-04-01 12:00' }]
    }
  });

  renderDashboard({ accountNumber: '123456' });

  const inputAmount = screen.getByPlaceholderText(/Enter Amount/i);
  fireEvent.change(inputAmount, { target: { value: '20000' } });
  fireEvent.click(screen.getByRole('button', { name: /withdraw/i }));

  await waitFor(() => {
    expect(API.post).toHaveBeenCalledWith('/withdraw', {
      accountNumber: '123456',
      amount: 20000
    });
  });

  await waitFor(() => {
    expect(inputAmount.value).toBe('');
  });

  expect(screen.getByText(/Balance: Rp 80,000/i)).toBeInTheDocument();
  expect(screen.getByText(/WITHDRAW - Rp 20,000 - 2026-04-01 12:00/i)).toBeInTheDocument();
});


test('show Invalid withdraw amount if amount under 0', async () => {
  const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
  API.post.mockResolvedValueOnce({ data: {} });

  renderDashboard({ accountNumber: '123456' });
  const amountInput = screen.getByPlaceholderText(/Enter Amount/i);
  fireEvent.change(amountInput, { target: { value: '-1000' } });
  fireEvent.click(screen.getByRole('button', { name: /withdraw/i }));

  await waitFor(() => {
    expect(API.post).not.toHaveBeenCalled();
  });

  expect(alertSpy).toHaveBeenCalledWith('Invalid withdraw amount');

  alertSpy.mockRestore();
});

test('renders transaction list when transactions exist', () => {
  renderDashboard({
    transactions: [{ type: 'WITHDRAW', amount: 25000, date: '2026-03-31 10:00' }]
  });

  expect(screen.getByText(/WITHDRAW - Rp 25,000 - 2026-03-31 10:00/i)).toBeInTheDocument();
});

test('shows notification when socket emits transactionNotification', async () => {
  renderDashboard();

  await waitFor(() => {
    expect(mockSocketOn).toHaveBeenCalled();
  });

  const notificationHandler = mockSocketOn.mock.calls.find(([event]) => event === 'transactionNotification')[1];
  act(() => {
    notificationHandler({ message: 'Deposit berhasil: Rp 20,000' });
  });

  await waitFor(() => {
    expect(screen.getByText(/Deposit berhasil: Rp 20,000/i)).toBeInTheDocument();
  });
});

test('notification auto dismisses after 3 seconds', async () => {
  jest.useFakeTimers();

  renderDashboard();

  await waitFor(() => {
    expect(mockSocketOn).toHaveBeenCalled();
  });

  const notificationHandler = mockSocketOn.mock.calls.find(([event]) => event === 'transactionNotification')[1];

  act(() => {
    notificationHandler({ message: 'Deposit berhasil: Rp 10,000' });
  });

  expect(screen.getByText(/Deposit berhasil: Rp 10,000/i)).toBeInTheDocument();

  act(() => {
    jest.advanceTimersByTime(3000);
  });

  await waitFor(() => {
    expect(screen.queryByText(/Deposit berhasil: Rp 10,000/i)).not.toBeInTheDocument();
  });
});

test('socket notification does not mutate balance or transactions', async () => {
  renderDashboard({
    balance: 100000,
    transactions: [{ type: 'DEPOSIT', amount: 5000, date: 'old-date' }]
  });

  await waitFor(() => {
    expect(mockSocketOn).toHaveBeenCalled();
  });

  const notificationHandler = mockSocketOn.mock.calls.find(([event]) => event === 'transactionNotification')[1];
  act(() => {
    notificationHandler({ message: 'Withdraw berhasil: Rp 2,000' });
  });

  expect(screen.getByText(/Balance: Rp 100,000/i)).toBeInTheDocument();
  expect(screen.getByText(/DEPOSIT - Rp 5,000 - old-date/i)).toBeInTheDocument();
  expect(screen.queryByText(/WITHDRAW - Rp 2,000/i)).not.toBeInTheDocument();
  expect(screen.getByText(/Withdraw berhasil: Rp 2,000/i)).toBeInTheDocument();
});

test('animates leave when one transaction is removed but list still exists', async () => {
  const { store } = renderDashboardWithStore({
    transactions: [
      { type: 'DEPOSIT', amount: 10000, date: '2026-04-01' },
      { type: 'WITHDRAW', amount: 2000, date: '2026-04-02' }
    ]
  });

  expect(screen.getByText(/DEPOSIT - Rp 10,000 - 2026-04-01/i)).toBeInTheDocument();
  expect(screen.getByText(/WITHDRAW - Rp 2,000 - 2026-04-02/i)).toBeInTheDocument();

  act(() => {
    store.dispatch(setTransactions([
      { type: 'WITHDRAW', amount: 2000, date: '2026-04-02' }
    ]));
  });

  await waitFor(() => {
    expect(screen.queryByText(/DEPOSIT - Rp 10,000 - 2026-04-01/i)).not.toBeInTheDocument();
  });

  expect(screen.getByText(/WITHDRAW - Rp 2,000 - 2026-04-02/i)).toBeInTheDocument();
});
