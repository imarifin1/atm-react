import { createSlice } from "@reduxjs/toolkit";

const savedAuth = JSON.parse(localStorage.getItem('auth'));

const defaultLoggedOutState = {
  isAuthenticated: false,
  accountNumber: null,
  token: null,
  balance: 0,
  transactions: []
};

const initialState = savedAuth || defaultLoggedOutState;

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      Object.assign(state, {
        ...action.payload,
        isAuthenticated: true
      });

      localStorage.setItem('auth', JSON.stringify(state));
    },
    logout: (state) => {
      Object.assign(state, defaultLoggedOutState);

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
