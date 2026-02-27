import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

function Login() {
  const navigate = useNavigate();

  const [accountNumber, setAccountNumber] = useState('');
  const [pin, setPin] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();

    if (accountNumber === '123456' && pin === '1111') {
      navigate('/dashboard');
    } else {
      alert('Invalid credentials');
    }
  };

  return (
    <>
      <h2>Login</h2>

      <form onSubmit={handleLogin}>
        <input
          type='text'
          placeholder='Account Number'
          value={accountNumber}
          onChange={(e) => setAccountNumber(e.target.value)}
        /><br />

        <input
          type='password'
          placeholder='PIN'
          value={pin}
          onChange={(e) => setPin(e.target.value)}
        /><br />

        <button type='submit'>Login</button>
      </form>
    </>
  )
}

export default Login;
