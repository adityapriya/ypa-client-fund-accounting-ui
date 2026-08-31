import React, { useState, useEffect } from 'react';
import { Plus, Search, X } from 'lucide-react';
import api from '../api';

export default function Transactions() {
  const [showForm, setShowForm] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [funds, setFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    fundId: '',
    type: 'FUND_RECEIVED',
    paymentMode: 'BANK_TRANSFER',
    amount: '',
    transactionDate: new Date().toISOString().split('T')[0],
    remarks: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [txRes, fundsRes] = await Promise.all([
        api.get('/transactions'),
        api.get('/funds')
      ]);
      setTransactions(txRes.data);
      setFunds(fundsRes.data.filter(f => f.status === 'ACTIVE'));
      setError(null);
    } catch (err) {
      console.error('Failed to fetch data', err);
      setError('Failed to load transactions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/transactions', formData);
      setShowForm(false);
      setFormData({
        fundId: '',
        type: 'FUND_RECEIVED',
        paymentMode: 'BANK_TRANSFER',
        amount: '',
        transactionDate: new Date().toISOString().split('T')[0],
        remarks: ''
      });
      fetchData();
    } catch (err) {
      console.error('Failed to log transaction', err);
      alert('Failed to log transaction: ' + (err.response?.data || err.message));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Transactions</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Log and monitor financial transactions</p>
        </div>
        {!showForm && (
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={18} />
            Log Transaction
          </button>
        )}
      </div>

      {showForm ? (
        <div className="glass-panel" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h2>New Transaction</h2>
            <button className="btn btn-secondary" onClick={() => setShowForm(false)} style={{ padding: '0.5rem' }}>
              <X size={18} />
            </button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Fund</label>
              <select name="fundId" className="form-select" value={formData.fundId} onChange={handleInputChange} required>
                <option value="">Select a fund...</option>
                {funds.map(f => (
                  <option key={f.id} value={f.id}>{f.fundId}</option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Transaction Type</label>
              <select name="type" className="form-select" value={formData.type} onChange={handleInputChange} required>
                <option value="FUND_RECEIVED">Fund Received</option>
                <option value="PRINCIPAL_ADDITION">Principal Addition</option>
                <option value="PRINCIPAL_WITHDRAWAL">Principal Withdrawal</option>
                <option value="PAYOUT">Payout</option>
                <option value="INTEREST_CREDIT">Interest Credit</option>
                <option value="ADJUSTMENT">Adjustment</option>
                <option value="REVERSAL">Reversal</option>
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Payment Mode</label>
              <select name="paymentMode" className="form-select" value={formData.paymentMode} onChange={handleInputChange} required>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="NEFT">NEFT</option>
                <option value="CHEQUE">Cheque</option>
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Amount</label>
              <input type="number" name="amount" className="form-input" placeholder="0.00" step="0.01" value={formData.amount} onChange={handleInputChange} required />
            </div>
            
            <div className="form-group">
              <label className="form-label">Date</label>
              <input type="date" name="transactionDate" className="form-input" value={formData.transactionDate} onChange={handleInputChange} required />
            </div>

            <div className="form-group">
              <label className="form-label">Remarks</label>
              <input type="text" name="remarks" className="form-input" placeholder="Optional notes" value={formData.remarks} onChange={handleInputChange} />
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)} style={{ flex: 1 }}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Submit Transaction</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
              <input type="text" className="form-input" placeholder="Search transactions..." style={{ paddingLeft: '2.5rem' }} />
            </div>
            <button className="btn btn-secondary">Filter</button>
          </div>
          
          {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{error}</div>}
          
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
                {loading ? (
                  <tr>
                    <td colSpan="4" className="text-center" style={{ padding: '2rem' }}>Loading transactions...</td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center" style={{ padding: '2rem', color: 'var(--text-secondary)' }}>No transactions found.</td>
                  </tr>
                ) : (
                  transactions.map((txn) => (
                    <tr key={txn.id}>
                      <td style={{ color: 'var(--text-secondary)' }}>{txn.transactionDate}</td>
                      <td style={{ fontWeight: 500 }}>{txn.fund?.fundId || 'Unknown Fund'}</td>
                      <td>
                        <span className={`badge ${txn.type === 'PRINCIPAL_WITHDRAWAL' || txn.type === 'REVERSAL' || txn.type === 'ADJUSTMENT' ? 'badge-danger' : 'badge-success'}`}>
                          {txn.type}
                        </span>
                      </td>
                      <td className="text-right" style={{ fontWeight: 600 }}>
                        ${txn.amount?.toLocaleString(undefined, {minimumFractionDigits: 2}) || '0.00'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
