import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';

import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Funds from './pages/Funds';
import Payouts from './pages/Payouts';
import Transactions from './pages/Transactions';

// Mock Pages (will implement next)
const Login = () => <div className="glass-panel" style={{ maxWidth: '400px', margin: '100px auto' }}><h1>Login</h1><button className="btn btn-primary" style={{ width: '100%' }}>Login</button></div>;

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="clients" element={<Clients />} />
          <Route path="funds" element={<Funds />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="payouts" element={<Payouts />} />
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
