import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Search, X } from 'lucide-react';
import api from '../api';

export default function Payouts() {
  const [showForm, setShowForm] = useState(false);
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    month: '',
    payoutDate: new Date().toISOString().split('T')[0],
    status: 'ACTIVE',
    remarks: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/payouts');
      setPayouts(res.data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch payouts', err);
      setError('Failed to load payouts. Please try again.');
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
      await api.post('/payouts', formData);
      setShowForm(false);
      setFormData({
        month: '',
        payoutDate: new Date().toISOString().split('T')[0],
        status: 'ACTIVE',
        remarks: ''
      });
      fetchData();
    } catch (err) {
      console.error('Failed to schedule payout', err);
      alert('Failed to schedule payout: ' + (err.response?.data || err.message));
    }
  };

  const handleCancelPayout = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this payout schedule?')) return;
    try {
      await api.post(`/payouts/${id}/cancel`);
      fetchData();
    } catch (err) {
      console.error('Failed to cancel payout', err);
      alert('Failed to cancel payout.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Payout Schedules</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage and process fund payouts</p>
        </div>
        {!showForm && (
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={18} />
            New Schedule
          </button>
        )}
      </div>

      {showForm ? (
        <div className="glass-panel" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h2>Create Payout Schedule</h2>
            <button className="btn btn-secondary" onClick={() => setShowForm(false)} style={{ padding: '0.5rem' }}>
              <X size={18} />
            </button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Month (YYYY-MM)</label>
              <input type="month" name="month" className="form-input" value={formData.month} onChange={handleInputChange} required />
            </div>
            
            <div className="form-group">
              <label className="form-label">Payout Date</label>
              <input type="date" name="payoutDate" className="form-input" value={formData.payoutDate} onChange={handleInputChange} required />
            </div>
            
            <div className="form-group">
              <label className="form-label">Status</label>
              <select name="status" className="form-select" value={formData.status} onChange={handleInputChange}>
                <option value="ACTIVE">Active</option>
                <option value="CHANGED">Changed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Remarks / Description</label>
              <input type="text" name="remarks" className="form-input" placeholder="e.g. Q3 Dividend Distribution" value={formData.remarks} onChange={handleInputChange} />
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)} style={{ flex: 1 }}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Schedule Payout</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
              <input type="text" className="form-input" placeholder="Search payouts..." style={{ paddingLeft: '2.5rem' }} />
            </div>
            <button className="btn btn-secondary">Export to CSV</button>
          </div>
          
          {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{error}</div>}

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Payout Date</th>
                  <th>Status</th>
                  <th>Remarks</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center" style={{ padding: '2rem' }}>Loading payouts...</td>
                  </tr>
                ) : payouts.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center" style={{ padding: '2rem', color: 'var(--text-secondary)' }}>No payouts found.</td>
                  </tr>
                ) : (
                  payouts.map((payout) => (
                    <tr key={payout.id}>
                      <td style={{ fontWeight: 500 }}>{payout.month}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{payout.payoutDate}</td>
                      <td>
                        <span className={`badge ${
                          payout.status === 'CHANGED' ? 'badge-success' : 
                          payout.status === 'CANCELLED' ? 'badge-danger' : 'badge-primary'
                        }`}>
                          {payout.status}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{payout.remarks}</td>
                      <td className="text-right">
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                          <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={() => handleCancelPayout(payout.id)} title="Cancel Payout">
                            <X size={16} />
                          </button>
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
