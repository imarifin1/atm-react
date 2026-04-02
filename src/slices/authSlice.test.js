import authReducer, {
  loginSuccess,
  logout,
  setBalance,
  setTransactions
} from './authSlice';

describe('authSlice', () => {
  const initialState = {
    isAuthenticated: false,
    accountNumber: null,
    token: null,
    balance: 0,
    transactions: []
  };

  test('should handle loginSuccess', () => {
    const action = loginSuccess({
      accountNumber: '123456',
      balance: 100000,
      token: 'abc'
    });

    const state = authReducer(initialState, action);

    expect(state.isAuthenticated).toBe(true);
    expect(state.accountNumber).toBe('123456');
    expect(state.balance).toBe(100000);
  });

  test('should handle logout', () => {
    const loginState = {
      ...initialState,
      isAuthenticated: true,
      accountNumber: '123456',
      balance: 100000
    };

    const state = authReducer(loginState, logout());

    expect(state.isAuthenticated).toBe(false);
    expect(state.balance).toBe(0);
  });

  test('should update balance', () => {
    const state = authReducer(initialState, setBalance(200000));

    expect(state.balance).toBe(200000);
  });

  test('should set transactions', () => {
    const transactions = [{ type: 'DEPOSIT', amount: 1000 }];

    const state = authReducer(initialState, setTransactions(transactions));

    expect(state.transactions.length).toBe(1);
  });
});
