import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';

import { logout, setBalance, setTransactions } from '../slices/authSlice';
import API from '../api';

function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { balance, accountNumber, transactions } = useSelector((state) => state.auth);

  const [amount, setAmount] = useState('');

  const handleDeposit = async () => {
    const value = Number(amount);

    if (value <= 0) {
      alert('Invalid deposit amount');
      return;
    }

    const res = await API.post('/deposit', {
      accountNumber,
      amount: value
    });
    
    dispatch(setBalance(res.data.balance));
    dispatch(setTransactions(res.data.transactions));
    setAmount('');
  };

  const handleWithdraw = async () => {
    const value = Number(amount);

    if (value <= 0) {
      alert('Invalid withdraw amount');
      return;
    }
    
    const res = await API.post('/withdraw', {
      accountNumber,
      amount: value
    })

    dispatch(setBalance(res.data.balance));
    dispatch(setTransactions(res.data.transactions));
    setAmount('');
  };

  const handleLogout = () => {
    dispatch(logout());

    navigate('/');
  };

  return (
    <>
      <h2>ATM Dashboard</h2>

      <h3>Balance: Rp {balance.toLocaleString()}</h3>

      <input
        type='number'
        placeholder='Enter Amount'
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <button onClick={handleDeposit}>Deposit</button>
      <button onClick={handleWithdraw}>Withdraw</button>

      <h3>Transaction History</h3>
      {transactions.length === 0 ? (
        <p>No transactions yet</p>
      ) : (
        <ul>
          {transactions.map((tx, index) => (
            <li key={index}>
              {tx.type} - Rp {tx.amount.toLocaleString()} - {tx.date}
            </li>
          ))}
        </ul>
      )}

      <br />
      <button onClick={handleLogout}>Logout</button>
    </>
  )
}

export default Dashboard;
