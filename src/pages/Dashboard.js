import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/');
  };

  return (
    <>
      <h2>ATM Dashboard</h2>

      <p>Welcome to your account</p>

      <button onClick={handleLogout}>Logout</button>
    </>
  )
}

export default Dashboard;
