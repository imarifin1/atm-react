const { assert } = require('chai');
const jwt = require('jsonwebtoken');
const request = require('supertest');

const { createAtmApp, cloneAccounts, SECRET_KEY } = require('./app');

describe('ATM API', () => {
  const { app, setIo, resetAccounts, getAccounts } = createAtmApp();

  beforeEach(() => {
    resetAccounts();
  });

  async function login() {
    const res = await request(app)
      .post('/login')
      .send({ accountNumber: '123456', pin: '1111' });

    return res.body.token;
  }

  it('returns token and balance for valid login', async () => {
    const res = await request(app)
      .post('/login')
      .send({ accountNumber: '123456', pin: '1111' });

    assert.equal(res.status, 200);
    assert.property(res.body, 'token');
    assert.equal(res.body.balance, 100000);
    assert.isArray(res.body.transactions);
    assert.lengthOf(res.body.transactions, 0);
  });

  it('rejects invalid login', async () => {
    const res = await request(app)
      .post('/login')
      .send({ accountNumber: '123456', pin: '9999' });

    assert.equal(res.status, 401);
    assert.equal(res.body.message, 'Invalid account or PIN');
  });

  it('requires auth for balance endpoint', async () => {
    const res = await request(app).get('/balance/123456');

    assert.equal(res.status, 401);
    assert.equal(res.body.message, 'No token');
  });

  it('rejects token for account that no longer exists', async () => {
    const token = jwt.sign({ accountNumber: '999999' }, SECRET_KEY, { expiresIn: '1h' });
    const res = await request(app)
      .get('/balance/123456')
      .set('Authorization', `Bearer ${token}`);

    assert.equal(res.status, 401);
    assert.equal(res.body.message, 'User not found');
  });

  it('rejects token when jwt verification throws', async () => {
    const originalVerify = jwt.verify;
    jwt.verify = () => {
      throw new Error('mock verify failure');
    };

    try {
      const res = await request(app)
        .get('/balance/123456')
        .set('Authorization', 'Bearer mocked-token');

      assert.equal(res.status, 401);
      assert.equal(res.body.message, 'Invalid or expired token');
    } finally {
      jwt.verify = originalVerify;
    }
  });

  it('returns account balance when token is valid', async () => {
    const token = await login();
    const res = await request(app)
      .get('/balance/123456')
      .set('Authorization', `Bearer ${token}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.balance, 100000);
  });

  it('check balance rejects with 404 if account not found', async () => {
    const token = await login();
    const res = await request(app)
      .get('/balance/1234567')
      .set('Authorization', `Bearer ${token}`);

    assert.equal(res.status, 404);
    assert.equal(res.body.message, 'Not found');
  });

  it('deposits amount and records transaction', async () => {
    const token = await login();

    const res = await request(app)
      .post('/deposit')
      .set('Authorization', `Bearer ${token}`)
      .send({ accountNumber: '123456', amount: 5000 });

    assert.equal(res.status, 200);
    assert.equal(res.body.balance, 105000);
    assert.lengthOf(res.body.transactions, 1);
    assert.equal(res.body.transactions[0].type, 'DEPOSIT');
  });

  it('deposit rejects with 404 if account not found', async () => {
    const token = await login();

    const res = await request(app)
      .post('/deposit')
      .set('Authorization', `Bearer ${token}`)
      .send({ accountNumber: '1234567', amount: 5000 });
    
    assert.equal(res.status, 404);
    assert.equal(res.body.message, 'Not found');
  });

  it('setIo fallback works when socket server is undefined', async () => {
    setIo();
    const token = await login();

    const res = await request(app)
      .post('/deposit')
      .set('Authorization', `Bearer ${token}`)
      .send({ accountNumber: '123456', amount: 1000 });

    assert.equal(res.status, 200);
    assert.equal(res.body.balance, 101000);
  });

  it('emits transaction notification on deposit', async () => {
    const emitted = [];
    setIo({
      emit: (event, payload) => emitted.push({ event, payload })
    });

    const token = await login();

    const res = await request(app)
      .post('/deposit')
      .set('Authorization', `Bearer ${token}`)
      .send({ accountNumber: '123456', amount: 1000 });

    assert.equal(res.status, 200);
    assert.lengthOf(emitted, 1);
    assert.equal(emitted[0].event, 'transactionNotification');
    assert.equal(emitted[0].payload.type, 'DEPOSIT');
    assert.include(emitted[0].payload.message, 'Deposit berhasil');
  });

  it('emits transaction notification on withdraw', async () => {
    const emitted = [];
    setIo({
      emit: (event, payload) => emitted.push({ event, payload })
    });

    const token = await login();

    const res = await request(app)
      .post('/withdraw')
      .set('Authorization', `Bearer ${token}`)
      .send({ accountNumber: '123456', amount: 1000 });

    assert.equal(res.status, 200);
    assert.lengthOf(emitted, 1);
    assert.equal(emitted[0].event, 'transactionNotification');
    assert.equal(emitted[0].payload.type, 'WITHDRAW');
    assert.include(emitted[0].payload.message, 'Withdraw berhasil');
  });

  it('return updated withdraw balance', async () => {
    const token = await login();

    const res = await request(app)
      .post('/withdraw')
      .set('Authorization', `Bearer ${token}`)
      .send({ accountNumber: '123456', amount: 10000 });

    assert.equal(res.status, 200);
    assert.equal(res.body.balance, 90000);
  });

  it('rejects withdraw when funds are insufficient', async () => {
    const token = await login();

    const res = await request(app)
      .post('/withdraw')
      .set('Authorization', `Bearer ${token}`)
      .send({ accountNumber: '123456', amount: 200000 });

    assert.equal(res.status, 400);
    assert.equal(res.body.message, 'Insufficient funds');
  });

  it('rejects withdraw when account not found', async () => {
    const token = await login();

    const res = await request(app)
      .post('/withdraw')
      .set('Authorization', `Bearer ${token}`)
      .send({ accountNumber: '1234567', amount: 200000 });

    assert.equal(res.status, 404);
    assert.equal(res.body.message, 'Not found');
  });

  it('rejects withdraw when amount is under 0', async () => {
    const token = await login();

    const res = await request(app)
      .post('/withdraw')
      .set('Authorization', `Bearer ${token}`)
      .send({ accountNumber: '123456', amount: -1000 });

    assert.equal(res.status, 400);
    assert.equal(res.body.message, 'Invalid amount');
  });

  it('rejects invalid amount', async () => {
    const token = await login();

    const res = await request(app)
      .post('/deposit')
      .set('Authorization', `Bearer ${token}`)
      .send({ accountNumber: '123456', amount: 0 });

    assert.equal(res.status, 400);
    assert.equal(res.body.message, 'Invalid amount');
  });

  it('keeps in-memory account state isolated per test run', () => {
    const [account] = getAccounts();

    assert.equal(account.accountNumber, '123456');
    assert.equal(account.balance, 100000);
    assert.lengthOf(account.transactions, 0);
  });

  it('cloneAccounts uses default accounts when argument is omitted', () => {
    const accounts = cloneAccounts();

    assert.isArray(accounts);
    assert.equal(accounts[0].accountNumber, '123456');
    assert.isArray(accounts[0].transactions);
  });

  it('cloneAccounts sets empty transactions when source field is missing', () => {
    const accounts = cloneAccounts([
      {
        accountNumber: '555555',
        pin: '2222',
        token: null,
        balance: 50000
      }
    ]);

    assert.isArray(accounts[0].transactions);
    assert.lengthOf(accounts[0].transactions, 0);
  });
});