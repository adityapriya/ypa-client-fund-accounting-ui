import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';
import api from '../api';

export default function Funds() {
  const [showForm, setShowForm] = useState(false);
  const [funds, setFunds] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    clientId: '',
    amount: '',
    rate: '',
    status: 'ACTIVE',
    dayBasis: 30,
    fundReceivedDate: new Date().toISOString().split('T')[0],
    payoutStartDate: new Date().toISOString().split('T')[0],
    calculationDay: 7,
    payoutDay: 7
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [fundsRes, clientsRes] = await Promise.all([
        api.get('/funds'),
        api.get('/clients')
      ]);
      setFunds(fundsRes.data);
      // Only keep active clients for the dropdown
      setClients(clientsRes.data.filter(c => c.status === 'ACTIVE'));
      setError(null);
    } catch (err) {
      console.error('Failed to fetch data', err);
      setError('Failed to load data. Please try again.');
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
      await api.post('/funds', formData);
      setShowForm(false);
      setFormData({
        clientId: '',
        amount: '',
        rate: '',
        status: 'ACTIVE',
        dayBasis: 30,
        fundReceivedDate: new Date().toISOString().split('T')[0],
        payoutStartDate: new Date().toISOString().split('T')[0],
        calculationDay: 7,
        payoutDay: 7
      });
      fetchData();
    } catch (err) {
      console.error('Failed to save fund', err);
      alert('Failed to save fund: ' + (err.response?.data || err.message));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Funds</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage investment funds</p>
        </div>
        {!showForm && (
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={18} />
            Create Fund
          </button>
        )}
      </div>

      {showForm ? (
        <div className="glass-panel" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h2>New Fund</h2>
            <button className="btn btn-secondary" onClick={() => setShowForm(false)} style={{ padding: '0.5rem' }}>
              <X size={18} />
            </button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Client</label>
              <select name="clientId" className="form-select" value={formData.clientId} onChange={handleInputChange} required>
                <option value="">Select a client...</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Initial Amount</label>
              <input type="number" name="amount" className="form-input" placeholder="0.00" step="0.01" value={formData.amount} onChange={handleInputChange} required />
            </div>

            <div className="form-group">
              <label className="form-label">Interest Rate (%)</label>
              <input type="number" name="rate" className="form-input" placeholder="5.0" step="0.01" value={formData.rate} onChange={handleInputChange} required />
            </div>

            <div className="form-group">
              <label className="form-label">Fund Received Date</label>
              <input type="date" name="fundReceivedDate" className="form-input" value={formData.fundReceivedDate} onChange={handleInputChange} required />
            </div>

            <div className="form-group">
              <label className="form-label">Payout Start Date</label>
              <input type="date" name="payoutStartDate" className="form-input" value={formData.payoutStartDate} onChange={handleInputChange} required />
            </div>
            
            <div className="form-group">
              <label className="form-label">Status</label>
              <select name="status" className="form-select" value={formData.status} onChange={handleInputChange}>
                <option value="ACTIVE">Active</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)} style={{ flex: 1 }}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Fund</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
              <input type="text" className="form-input" placeholder="Search funds..." style={{ paddingLeft: '2.5rem' }} />
            </div>
            <button className="btn btn-secondary">Filter</button>
          </div>
          
          {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{error}</div>}

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Fund Name</th>
                  <th>Client</th>
                  <th className="text-right">Balance</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center" style={{ padding: '2rem' }}>Loading funds...</td>
                  </tr>
                ) : funds.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center" style={{ padding: '2rem', color: 'var(--text-secondary)' }}>No funds found.</td>
                  </tr>
                ) : (
                  funds.map((fund) => (
                    <tr key={fund.id}>
                      <td style={{ fontWeight: 500 }}>{fund.fundId}</td>
                      <td>{fund.client?.name || 'Unknown Client'}</td>
                      <td className="text-right" style={{ fontWeight: 600 }}>${fund.currentPrincipal?.toLocaleString(undefined, {minimumFractionDigits: 2}) || '0.00'}</td>
                      <td>
                        <span className={`badge ${fund.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                          {fund.status}
                        </span>
                      </td>
                      <td className="text-right">
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                          <button className="btn btn-secondary" style={{ padding: '0.5rem' }}><Edit2 size={16} /></button>
                          <button className="btn btn-danger" style={{ padding: '0.5rem' }}><Trash2 size={16} /></button>
                        </div>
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
