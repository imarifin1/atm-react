import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { lazy, Suspense } from 'react';

const LoginForm = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));

function App() {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  return (
    <BrowserRouter>
      <Suspense fallback={<div>Loading...</div>}>
        <Routes>
          <Route path='/' element={<LoginForm />} />
          <Route path='/dashboard' element={isAuthenticated ? <Dashboard /> : <Navigate to='/' />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
