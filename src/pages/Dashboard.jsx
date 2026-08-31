import React, { useState, useEffect } from 'react';
import { Users, Briefcase, ArrowRightLeft, ArrowDownToLine, TrendingUp } from 'lucide-react';
import api from '../api';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    clients: [],
    funds: [],
    transactions: [],
    payouts: []
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [clientsRes, fundsRes, txRes, payoutsRes] = await Promise.all([
          api.get('/clients'),
          api.get('/funds'),
          api.get('/transactions'),
          api.get('/payouts')
        ]);
        
        setData({
          clients: clientsRes.data,
          funds: fundsRes.data,
          transactions: txRes.data,
          payouts: payoutsRes.data
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  // Compute metrics
  const totalClients = data.clients.length;
  const activeFunds = data.funds.filter(f => f.status === 'ACTIVE').length;
  
  // Calculate total transactions (deposits + withdrawals, just an absolute volume for example)
  const transactionVolume = data.transactions.reduce((sum, tx) => sum + (tx.amount || 0), 0);
  
  // Recent 5 transactions
  const recentTransactions = [...data.transactions]
    .sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate))
    .slice(0, 5);

  const stats = [
    { title: 'Total Clients', value: totalClients.toString(), icon: Users, color: 'text-accent-primary' },
    { title: 'Active Funds', value: activeFunds.toString(), icon: Briefcase, color: 'text-success' },
    { title: 'Transaction Volume', value: `$${transactionVolume.toLocaleString(undefined, {minimumFractionDigits: 2})}`, icon: ArrowRightLeft, color: 'text-accent-primary' },
    { title: 'Payout Schedules', value: data.payouts.length.toString(), icon: ArrowDownToLine, color: 'text-danger' },
  ];

  if (loading) {
    return <div style={{ padding: '2rem' }}>Loading dashboard data...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Welcome to the YPA Fund Accounting Platform</p>
        </div>
        <button className="btn btn-primary">
          <TrendingUp size={18} />
          Generate Report
        </button>
      </div>

      <div className="grid grid-cols-4 mb-4" style={{ gap: '1.5rem' }}>
        {stats.map((stat, idx) => (
          <div key={idx} className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
            <div style={{ 
              width: '50px', 
              height: '50px', 
              borderRadius: '12px', 
              background: 'rgba(255, 255, 255, 0.05)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}>
              <stat.icon size={24} className={stat.color} />
            </div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500 }}>{stat.title}</p>
              <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2" style={{ gap: '1.5rem' }}>
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0 }}>Recent Transactions</h3>
            <a href="/transactions" style={{ fontSize: '0.875rem' }}>View All</a>
          </div>
          
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Fund</th>
                  <th>Type</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.length === 0 ? (
                  <tr><td colSpan="4" className="text-center">No transactions yet</td></tr>
                ) : (
                  recentTransactions.map((row, i) => (
                    <tr key={i}>
                      <td style={{ color: 'var(--text-secondary)' }}>{row.transactionDate}</td>
                      <td>{row.fund?.fundId || 'Unknown'}</td>
                      <td>
                        <span className={`badge ${row.type === 'WITHDRAWAL' ? 'badge-danger' : 'badge-success'}`}>
                          {row.type}
                        </span>
                      </td>
                      <td className="text-right" style={{ fontWeight: 600 }}>${row.amount?.toLocaleString(undefined, {minimumFractionDigits:2})}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0 }}>Active Funds Overview</h3>
            <a href="/funds" style={{ fontSize: '0.875rem' }}>View All</a>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.funds.filter(f => f.status === 'ACTIVE').slice(0, 5).length === 0 ? (
               <div className="text-center" style={{ color: 'var(--text-secondary)' }}>No active funds</div>
            ) : (
              data.funds.filter(f => f.status === 'ACTIVE').slice(0, 5).map((fund, i) => {
                // Max visualization at $1M for demo purposes
                const percent = Math.min((fund.currentPrincipal / 1000000) * 100, 100) || 5; 
                return (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 500 }}>{fund.fundId}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>${fund.currentPrincipal?.toLocaleString()}</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${percent}%`, height: '100%', background: 'var(--accent-primary)', borderRadius: '4px' }}></div>
                  </div>
                </div>
              )})
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
