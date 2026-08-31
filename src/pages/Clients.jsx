import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';
import api from '../api';

export default function Clients() {
  const [showForm, setShowForm] = useState(false);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    clientCode: '',
    name: '',
    email: '',
    mobile: '',
    status: 'ACTIVE'
  });

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const response = await api.get('/clients');
      setClients(response.data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch clients', err);
      setError('Failed to load clients. Please try again.');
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
      await api.post('/clients', formData);
      setShowForm(false);
      setFormData({ clientCode: '', name: '', email: '', mobile: '', status: 'ACTIVE' });
      fetchClients();
    } catch (err) {
      console.error('Failed to save client', err);
      alert('Failed to save client: ' + (err.response?.data || err.message));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Clients</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your client portfolio</p>
        </div>
        {!showForm && (
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={18} />
            Add Client
          </button>
        )}
      </div>

      {showForm ? (
        <div className="glass-panel" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h2>New Client</h2>
            <button className="btn btn-secondary" onClick={() => setShowForm(false)} style={{ padding: '0.5rem' }}>
              <X size={18} />
            </button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Client Name</label>
              <input type="text" name="name" className="form-input" placeholder="e.g. Acme Corp" value={formData.name} onChange={handleInputChange} required />
            </div>
            
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" name="email" className="form-input" placeholder="contact@acme.com" value={formData.email} onChange={handleInputChange} required />
            </div>
            
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input type="text" name="mobile" className="form-input" placeholder="+1 (555) 000-0000" value={formData.mobile} onChange={handleInputChange} />
            </div>
            
            <div className="form-group">
              <label className="form-label">Client Status</label>
              <select name="status" className="form-select" value={formData.status} onChange={handleInputChange}>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="PENDING">Pending</option>
              </select>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)} style={{ flex: 1 }}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Client</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
              <input type="text" className="form-input" placeholder="Search clients..." style={{ paddingLeft: '2.5rem' }} />
            </div>
            <button className="btn btn-secondary">Filter</button>
          </div>
          
          {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{error}</div>}
          
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Client Code</th>
                  <th>Client Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center" style={{ padding: '2rem' }}>Loading clients...</td>
                  </tr>
                ) : clients.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center" style={{ padding: '2rem', color: 'var(--text-secondary)' }}>No clients found.</td>
                  </tr>
                ) : (
                  clients.map((client) => (
                    <tr key={client.id}>
                      <td style={{ fontWeight: 500, color: 'var(--primary)' }}>{client.clientCode}</td>
                      <td style={{ fontWeight: 500 }}>{client.name}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{client.email}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{client.mobile || client.phone}</td>
                      <td>
                        <span className={`badge ${client.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                          {client.status}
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
