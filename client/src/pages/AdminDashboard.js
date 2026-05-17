import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './AdminDashboard.css';

const fmt = (n) => {
  if (!n) return '₹0';
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  return `₹${n.toLocaleString('en-IN')}`;
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddAgent, setShowAddAgent] = useState(false);
  const [agentForm, setAgentForm] = useState({ name: '', email: '', password: '', role: 'agent', agency: '', phone: '', revenueTarget: '' });

  useEffect(() => {
    Promise.all([
      axios.get('/api/admin/dashboard'),
      axios.get('/api/admin/revenue')
    ]).then(([d, r]) => {
      setData(d.data.dashboard);
      setRevenue(r.data.agentRevenue || []);
    }).catch(() => toast.error('Failed to load admin data'))
      .finally(() => setLoading(false));
  }, []);

  const addAgent = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/admin/agents', agentForm);
      toast.success('Agent added successfully!');
      setShowAddAgent(false);
      setAgentForm({ name: '', email: '', password: '', role: 'agent', agency: '', phone: '', revenueTarget: '' });
      const res = await axios.get('/api/admin/dashboard');
      setData(res.data.dashboard);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add agent'); }
  };

  const toggleAgent = async (id, isActive) => {
    try {
      await axios.put(`/api/admin/agents/${id}`, { isActive: !isActive });
      setData(d => ({ ...d, agents: d.agents.map(a => a._id === id ? { ...a, isActive: !isActive } : a) }));
      toast.success(isActive ? 'Agent deactivated' : 'Agent activated');
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="flex-center" style={{ height: 300 }}><div className="loading-spinner"></div></div>;

  return (
    <div className="admin-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Team pipeline management and revenue tracking</p>
        </div>
        <button className="btn btn-accent" onClick={() => setShowAddAgent(true)}>+ Add Agent</button>
      </div>

      {/* Top Stats */}
      <div className="admin-stats">
        {[
          { icon: '👥', val: data?.totalAgents, label: 'Total Agents', color: '#3b82f6' },
          { icon: '🏠', val: data?.totalProperties, label: 'Properties Listed', color: '#8b5cf6' },
          { icon: '🎯', val: data?.totalLeads, label: 'Total Leads', color: '#f97316' },
          { icon: '✅', val: data?.closedDealsCount, label: 'Deals Closed', color: '#22c55e' },
          { icon: '💰', val: fmt(data?.totalRevenue), label: 'Total Revenue', color: '#f59e0b', isText: true },
        ].map((s, i) => (
          <div key={i} className="stat-card admin-stat">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="stat-icon" style={{ background: s.color + '18', color: s.color, fontSize: 22 }}>{s.icon}</div>
              <div>
                <div style={{ fontSize: s.isText ? 22 : 28, fontWeight: 700, color: 'var(--navy)', fontFamily: 'Playfair Display' }}>{s.val}</div>
                <div style={{ fontSize: 12, color: 'var(--text-mid)' }}>{s.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        {['overview', 'agents', 'revenue'].map(t => (
          <button key={t} className={`rem-tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
            {t === 'overview' ? '📊 Overview' : t === 'agents' ? '👥 Agents' : '💰 Revenue'}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="card">
            <div className="card-header"><h3>Recent Leads</h3></div>
            <div style={{ padding: '8px 0' }}>
              {(data?.recentLeads || []).map(l => (
                <div key={l._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', borderBottom: '1px solid var(--bg)' }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--navy), var(--blue))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13 }}>{l.name?.charAt(0)}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{l.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-light)' }}>Agent: {l.agent?.name}</div>
                  </div>
                  <span className={`badge ${l.stage === 'closed_won' ? 'badge-green' : l.stage === 'new' ? 'badge-blue' : 'badge-yellow'}`} style={{ fontSize: 10 }}>{l.stage}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-header"><h3>Recent Properties</h3></div>
            <div style={{ padding: '8px 0' }}>
              {(data?.recentProperties || []).map(p => (
                <div key={p._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', borderBottom: '1px solid var(--bg)' }}>
                  <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, overflow: 'hidden', flexShrink: 0 }}>
                    {p.photos?.[0]?.url ? <img src={p.photos[0].url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🏠'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-light)' }}>{p.agent?.name} · {p.address?.city}</div>
                  </div>
                  <span className={`badge ${p.status === 'active' ? 'badge-green' : 'badge-gray'}`} style={{ fontSize: 10 }}>{p.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Agents */}
      {activeTab === 'agents' && (
        <div className="card">
          <div className="card-header"><h3>All Agents ({data?.agents?.length})</h3></div>
          <div className="agents-table">
            <table>
              <thead>
                <tr><th>Agent</th><th>Agency</th><th>Revenue Target</th><th>Achieved</th><th>Progress</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {(data?.agents || []).map(agent => {
                  const prog = agent.revenueTarget > 0 ? Math.min(100, (agent.revenueAchieved / agent.revenueTarget) * 100) : 0;
                  return (
                    <tr key={agent._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, var(--navy), var(--blue))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>{agent.name?.charAt(0)}</div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{agent.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-light)' }}>{agent.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: 13 }}>{agent.agency || '-'}</td>
                      <td style={{ fontSize: 13 }}>{agent.revenueTarget ? fmt(agent.revenueTarget) : '-'}</td>
                      <td style={{ fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>{fmt(agent.revenueAchieved || 0)}</td>
                      <td style={{ minWidth: 120 }}>
                        <div style={{ background: 'var(--bg)', borderRadius: 4, height: 6, overflow: 'hidden' }}>
                          <div style={{ width: `${prog}%`, height: '100%', background: prog >= 100 ? 'var(--green)' : 'linear-gradient(90deg, var(--navy), var(--blue))' }}></div>
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-light)', marginTop: 2 }}>{Math.round(prog)}%</div>
                      </td>
                      <td>
                        <span className={`badge ${agent.isActive ? 'badge-green' : 'badge-red'}`}>{agent.isActive ? 'Active' : 'Inactive'}</span>
                      </td>
                      <td>
                        <button className="btn btn-ghost btn-sm" onClick={() => toggleAgent(agent._id, agent.isActive)}>
                          {agent.isActive ? '⛔ Deactivate' : '✅ Activate'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Revenue */}
      {activeTab === 'revenue' && (
        <div className="card">
          <div className="card-header"><h3>Revenue by Agent</h3></div>
          {revenue.length === 0 ? (
            <div className="empty-state" style={{ padding: 40 }}>
              <div className="empty-state-icon">💰</div>
              <h3>No revenue data yet</h3>
              <p>Revenue shows up when deals are closed in the pipeline</p>
            </div>
          ) : (
            <div style={{ padding: '0 20px 20px' }}>
              {revenue.map((r, i) => {
                const prog = r.revenueTarget > 0 ? Math.min(100, (r.totalRevenue / r.revenueTarget) * 100) : 0;
                return (
                  <div key={i} style={{ padding: '16px 0', borderBottom: '1px solid var(--bg)', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: `hsl(${i * 60}, 70%, 50%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, flexShrink: 0 }}>{r.agentName?.charAt(0)}</div>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{r.agentName}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-light)' }}>{r.agentEmail} · {r.deals} deal{r.deals !== 1 ? 's' : ''} closed</div>
                      <div style={{ background: 'var(--bg)', borderRadius: 4, height: 8, marginTop: 8, overflow: 'hidden' }}>
                        <div style={{ width: `${prog}%`, height: '100%', background: 'linear-gradient(90deg, var(--green), #4ade80)', borderRadius: 4 }}></div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--green)', fontFamily: 'Playfair Display' }}>{fmt(r.totalRevenue)}</div>
                      {r.revenueTarget > 0 && <div style={{ fontSize: 11, color: 'var(--text-light)' }}>Target: {fmt(r.revenueTarget)} ({Math.round(prog)}%)</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Add Agent Modal */}
      {showAddAgent && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAddAgent(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2 style={{ fontSize: 20, fontFamily: 'Playfair Display' }}>👤 Add New Agent</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowAddAgent(false)}>✕</button>
            </div>
            <form onSubmit={addAgent}>
              <div className="modal-body">
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Name *</label>
                    <input className="form-input" value={agentForm.name} onChange={e => setAgentForm(f => ({ ...f, name: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-input" value={agentForm.phone} onChange={e => setAgentForm(f => ({ ...f, phone: e.target.value }))} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-input" type="email" value={agentForm.email} onChange={e => setAgentForm(f => ({ ...f, email: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input className="form-input" type="password" value={agentForm.password} onChange={e => setAgentForm(f => ({ ...f, password: e.target.value }))} minLength={6} required />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Agency</label>
                    <input className="form-input" value={agentForm.agency} onChange={e => setAgentForm(f => ({ ...f, agency: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Role</label>
                    <select className="form-select" value={agentForm.role} onChange={e => setAgentForm(f => ({ ...f, role: e.target.value }))}>
                      <option value="agent">Agent</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Revenue Target (₹)</label>
                  <input className="form-input" type="number" placeholder="e.g. 50000000" value={agentForm.revenueTarget} onChange={e => setAgentForm(f => ({ ...f, revenueTarget: e.target.value }))} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowAddAgent(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Agent</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
