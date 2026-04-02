const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const SECRET_KEY = 'atm_secret_key';

const DEFAULT_ACCOUNTS = [
  {
    accountNumber: '123456',
    pin: '1111',
    token: null,
    balance: 100000,
    transactions: []
  }
];

function cloneAccounts(accounts = DEFAULT_ACCOUNTS) {
  return accounts.map((account) => ({
    ...account,
    transactions: [...(account.transactions || [])]
  }));
}

function createAtmApp(initialAccounts = DEFAULT_ACCOUNTS) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  let accounts = cloneAccounts(initialAccounts);
  let io = { emit: () => {} };

  function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: 'No token' });
    }

    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, SECRET_KEY);
      const account = accounts.find((acc) => acc.accountNumber === decoded.accountNumber);

      if (!account) {
        return res.status(401).json({ message: 'User not found' });
      }

      req.account = account;
      next();
    } catch (err) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  }

  app.post('/login', (req, res) => {
    const { accountNumber, pin } = req.body;
    const account = accounts.find((acc) => acc.accountNumber === accountNumber && acc.pin === pin);

    if (!account) {
      return res.status(401).json({ message: 'Invalid account or PIN' });
    }

    const token = jwt.sign({ accountNumber: account.accountNumber }, SECRET_KEY, { expiresIn: '1h' });

    return res.json({
      accountNumber,
      balance: account.balance,
      transactions: account.transactions,
      token
    });
  });

  app.get('/balance/:accountNumber', authenticate, (req, res) => {
    const account = accounts.find((acc) => acc.accountNumber === req.params.accountNumber);

    if (!account) {
      return res.status(404).json({ message: 'Not found' });
    }

    return res.json({ balance: account.balance });
  });

  app.post('/deposit', authenticate, (req, res) => {
    const { accountNumber, amount } = req.body;
    const account = accounts.find((acc) => acc.accountNumber === accountNumber);

    if (!account) {
      return res.status(404).json({ message: 'Not found' });
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }

    const transaction = {
      type: 'DEPOSIT',
      amount,
      date: new Date().toLocaleString()
    };

    account.balance += amount;
    account.transactions.push(transaction);

    io.emit('transactionNotification', {
      type: 'DEPOSIT',
      amount,
      balance: account.balance,
      message: `Deposit berhasil: Rp ${amount.toLocaleString()}`,
      date: transaction.date
    });

    return res.json({
      balance: account.balance,
      transactions: account.transactions
    });
  });

  app.post('/withdraw', authenticate, (req, res) => {
    const { accountNumber, amount } = req.body;
    const account = accounts.find((acc) => acc.accountNumber === accountNumber);

    if (!account) {
      return res.status(404).json({ message: 'Not found' });
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }

    if (amount > account.balance) {
      return res.status(400).json({ message: 'Insufficient funds' });
    }

    const transaction = {
      type: 'WITHDRAW',
      amount,
      date: new Date().toLocaleString()
    };

    account.balance -= amount;
    account.transactions.push(transaction);

    io.emit('transactionNotification', {
      type: 'WITHDRAW',
      amount,
      balance: account.balance,
      message: `Withdraw berhasil: Rp ${amount.toLocaleString()}`,
      date: transaction.date
    });

    return res.json({
      balance: account.balance,
      transactions: account.transactions
    });
  });

  function setIo(socketServer) {
    io = socketServer || { emit: () => {} };
  }

  function resetAccounts(nextAccounts = DEFAULT_ACCOUNTS) {
    accounts = cloneAccounts(nextAccounts);
  }

  function getAccounts() {
    return accounts;
  }

  return {
    app,
    setIo,
    resetAccounts,
    getAccounts
  };
}

module.exports = {
  createAtmApp,
  cloneAccounts,
  DEFAULT_ACCOUNTS,
  SECRET_KEY
};