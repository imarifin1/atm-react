const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

let accounts = [{
  accountNumber: '123456',
  pin: '1111',
  token: null,
  balance: 100000,
  transactions: []
}];

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: 'No token' });
  }

  const token = authHeader.split(' ')[1];
  const account = accounts.find((acc) => acc.token === token);
  if (!account) {
    return res.status(401).json({ message: 'Invalid token' });
  }

  req.account = account;
  next();
}

app.post('/login', (req, res) => {
  const { accountNumber, pin } = req.body;

  const account = accounts.find((acc) => acc.accountNumber === accountNumber && acc.pin === pin);

  if (!account) return res.status(401).json({ message: 'Invalid account or PIN' });

  const token = Math.random().toString(36).substring(2);
  account.token = token;

  res.json({
    accountNumber,
    balance: account.balance,
    transactions: account.transactions,
    token
  });
});

app.get(`/balance/:accountNumber`, (req, res) => {
  const account = accounts.find((acc) => acc.accountNumber === req.params.accountNumber);

  if (!account) return res.status(404).json({ message: 'Not found' });

  res.json({ balance: account.balance });
});

app.post('/deposit', (req, res) => {
  const { accountNumber, amount } = req.body;

  const account = accounts.find((acc) => acc.accountNumber === accountNumber);

  account.balance += amount;
  account.transactions.push({
    type: 'DEPOSIT',
    amount,
    date: new Date().toLocaleString()
  })

  res.json({
    balance: account.balance,
    transactions: account.transactions
  });
});

app.post('/withdraw', (req, res) => {
  const { accountNumber, amount } = req.body;

  const account = accounts.find((acc) => acc.accountNumber === accountNumber);
  if (amount > account.balance) {
    return res.status(400).json({ message: 'Insufficient funds' });
  }

  account.balance -= amount;
  account.transactions.push({
    type: 'WITHDRAW',
    amount,
    date: new Date().toLocaleString()
  })

  res.json({
    balance: account.balance,
    transactions: account.transactions
  });
});

app.listen(5000, () => {
  console.log('Server running on http://localhost:5000');
});
