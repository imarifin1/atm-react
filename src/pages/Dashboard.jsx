import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { spring, StaggeredMotion, TransitionMotion } from 'react-motion';

import socket from '../socket';

import { logout, setBalance, setTransactions } from '../slices/authSlice';
import API from '../api';

function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { balance, accountNumber, transactions } = useSelector((state) => state.auth);

  const [amount, setAmount] = useState('');
  const [notification, setNotification] = useState('');
  const defaultStyles = [{ y: 14 }, { y: 14 }, { y: 14 }, { y: 14 }, { y: 14 }];
  const motionConfig = { stiffness: 190, damping: 24 };
  const transactionMotionConfig = { stiffness: 210, damping: 24 };

  useEffect(() => {
    socket.on('transactionNotification', (data) => {
      setNotification(data.message);
    });

    return () => {
      socket.off('transactionNotification');
    };
  }, []);

  useEffect(() => {
    if (!notification) {
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      setNotification('');
    }, 3000);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [notification]);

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

    navigate('/', { replace: true });
  };

  return (
    <section className='dashboard-page'>
      <StaggeredMotion
        defaultStyles={defaultStyles}
        styles={(previousStyles) => previousStyles.map((_, index) => {
          if (index === 0) {
            return { y: spring(0, motionConfig) };
          }

          return { y: spring(previousStyles[index - 1].y, motionConfig) };
        })}
      >
        {(interpolatedStyles) => (
          <>
            <h2
              className='dashboard-title'
              style={{ transform: `translateY(${interpolatedStyles[0].y}px)` }}
            >
              ATM Dashboard
            </h2>

            <h3
              className='balance-text'
              data-cy='balance-display'
              style={{ transform: `translateY(${interpolatedStyles[1].y}px)` }}
            >
              Balance: Rp {balance.toLocaleString()}
            </h3>

            {notification ? (
              <p
                className='notification-banner'
                data-cy='socket-notification'
                style={{ transform: `translateY(${interpolatedStyles[1].y}px)` }}
              >
                {notification}
              </p>
            ) : null}

            <div
              className='amount-block'
              style={{ transform: `translateY(${interpolatedStyles[2].y}px)` }}
            >
              <input
                className='amount-input'
                type='number'
                placeholder='Enter Amount'
                data-cy='amount-input'
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div
              className='action-row'
              style={{ transform: `translateY(${interpolatedStyles[3].y}px)` }}
            >
              <button className='action-button' onClick={handleDeposit} data-cy='deposit-button'>Deposit</button>
              <button className='action-button' onClick={handleWithdraw} data-cy='withdraw-button'>Withdraw</button>
            </div>

            <div
              className='transactions-block'
              style={{ transform: `translateY(${interpolatedStyles[4].y}px)` }}
            >
              <h3>Transaction History</h3>
              {transactions.length === 0 ? (
                <p data-cy='empty-transactions'>No transactions yet</p>
              ) : (
                <TransitionMotion
                  styles={transactions.map((tx, index) => ({
                    key: `${tx.type}-${tx.amount}-${tx.date}-${index}`,
                    data: tx,
                    style: {
                      opacity: spring(1, transactionMotionConfig),
                      y: spring(0, transactionMotionConfig)
                    }
                  }))}
                  willEnter={() => ({ opacity: 0, y: 10 })}
                  willLeave={() => ({
                    opacity: spring(0, transactionMotionConfig),
                    y: spring(-8, transactionMotionConfig)
                  })}
                >
                  {(interpolatedTransactions) => (
                    <ul data-cy='transactions-list'>
                      {interpolatedTransactions.map(({ key, style, data }) => (
                        <li
                          key={key}
                          className='transaction-row'
                          data-cy='transaction-item'
                          style={{
                            opacity: style.opacity,
                            transform: `translateY(${style.y}px)`
                          }}
                        >
                          {data.type} - Rp {data.amount.toLocaleString()} - {data.date}
                        </li>
                      ))}
                    </ul>
                  )}
                </TransitionMotion>
              )}
            </div>

            <br />
            <button className='logout-button' onClick={handleLogout} data-cy='logout-button'>Logout</button>
          </>
        )}
      </StaggeredMotion>
    </section>
  )
}

export default Dashboard;
