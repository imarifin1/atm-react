import { createSlice } from "@reduxjs/toolkit";

const savedAuth = JSON.parse(localStorage.getItem('auth'));

const initialState = savedAuth || {
  isAuthenticated: false,
  accountNumber: null,
  token: null,
  balance: 0,
  transactions: []
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      state.isAuthenticated = true;
      state.accountNumber = action.payload.accountNumber;
      state.token = action.payload.token;
      state.balance = action.payload.balance;
      state.transactions = action.payload.transactions;

      localStorage.setItem('auth', JSON.stringify(state));
    },
    logout: (state) => {
      state = initialState;

      localStorage.removeItem('auth');
    },
    setBalance: (state, action) => {
      state.balance = action.payload;

      localStorage.setItem('auth', JSON.stringify(state));
    },
    setTransactions: (state, action) => {
      state.transactions = action.payload;

      localStorage.setItem('auth', JSON.stringify(state));
    }
  }
});

export const { loginSuccess, logout, setBalance, setTransactions } = authSlice.actions;

export default authSlice.reducer;
