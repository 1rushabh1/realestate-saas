import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Leads.css';

const STAGES = [
  { key: 'new', label: 'New', color: '#3b82f6' },
  { key: 'contacted', label: 'Contacted', color: '#8b5cf6' },
  { key: 'site_visit', label: 'Site Visit', color: '#f59e0b' },
  { key: 'negotiation', label: 'Negotiation', color: '#f97316' },
  { key: 'closed_won', label: 'Won', color: '#22c55e' },
  { key: 'closed_lost', label: 'Lost', color: '#ef4444' },
];

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filterStage, setFilterStage] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [activityText, setActivityText] = useState('');
  const [activityType, setActivityType] = useState('note');
  const [newLead, setNewLead] = useState({ name: '', email: '', phone: '', source: 'website', priority: 'warm', message: '' });

  useEffect(() => { fetchLeads(); }, [filterStage, filterPriority, search]);

  const fetchLeads = async () => {
    try {
      const params = {};
      if (filterStage) params.stage = filterStage;
      if (filterPriority) params.priority = filterPriority;
      if (search) params.search = search;
      const res = await axios.get('/api/leads', { params });
      setLeads(res.data.leads || []);
    } catch { toast.error('Failed to load leads'); }
    finally { setLoading(false); }
  };

  const openLead = async (lead) => {
    try {
      const res = await axios.get(`/api/leads/${lead._id}`);
      setSelected(res.data.lead);
    } catch { setSelected(lead); }
  };

  const updateStage = async (leadId, stage) => {
    try {
      await axios.put(`/api/leads/${leadId}/stage`, { stage });
      toast.success('Stage updated');
      fetchLeads();
      if (selected?._id === leadId) setSelected(s => ({ ...s, stage }));
    } catch { toast.error('Failed to update stage'); }
  };

  const updatePriority = async (leadId, priority) => {
    try {
      await axios.put(`/api/leads/${leadId}`, { priority });
      fetchLeads();
      if (selected?._id === leadId) setSelected(s => ({ ...s, priority }));
    } catch {}
  };

  const addActivity = async () => {
    if (!activityText.trim() || !selected) return;
    try {
      const res = await axios.post(`/api/leads/${selected._id}/activity`, { type: activityType, description: activityText });
      setSelected(res.data.lead);
      setActivityText('');
      toast.success('Activity logged');
    } catch { toast.error('Failed to add activity'); }
  };

  const addLead = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/leads', newLead);
      toast.success('Lead added!');
      setShowAdd(false);
      setNewLead({ name: '', email: '', phone: '', source: 'website', priority: 'warm', message: '' });
      fetchLeads();
    } catch { toast.error('Failed to add lead'); }
  };

  const deleteLead = async (id) => {
    if (!window.confirm('Delete this lead?')) return;
    try {
      await axios.delete(`/api/leads/${id}`);
      toast.success('Lead deleted');
      setSelected(null);
      fetchLeads();
    } catch { toast.error('Failed to delete'); }
  };

  const priorityBadge = { hot: 'badge-red', warm: 'badge-yellow', cold: 'badge-blue' };
  const stageInfo = STAGES.reduce((acc, s) => ({ ...acc, [s.key]: s }), {});

  const timeAgo = (date) => {
    const d = new Date(date);
    const diff = Date.now() - d;
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString('en-IN');
  };

  return (
    <div className="leads-page">
      <div className="leads-header">
        <div>
          <h1 className="page-title">Leads</h1>
          <p className="page-subtitle">{leads.length} leads found</p>
        </div>
        <button className="btn btn-accent" onClick={() => setShowAdd(true)}>+ Add Lead</button>
      </div>

      {/* Filters */}
      <div className="leads-filters card">
        <input className="form-input" style={{ maxWidth: 260 }} placeholder="🔍 Search by name, email, phone..."
          value={search} onChange={e => setSearch(e.target.value)} />
        <select className="form-select" style={{ width: 160 }} value={filterStage} onChange={e => setFilterStage(e.target.value)}>
          <option value="">All Stages</option>
          {STAGES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
        <select className="form-select" style={{ width: 140 }} value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
          <option value="">All Priority</option>
          <option value="hot">🔥 Hot</option>
          <option value="warm">🌡 Warm</option>
          <option value="cold">❄️ Cold</option>
        </select>
        {(filterStage || filterPriority || search) && (
          <button className="btn btn-ghost btn-sm" onClick={() => { setFilterStage(''); setFilterPriority(''); setSearch(''); }}>Clear</button>
        )}
      </div>

      <div className="leads-layout">
        {/* List */}
        <div className="leads-list-wrap">
          {loading ? (
            <div className="flex-center" style={{ height: 200 }}><div className="loading-spinner"></div></div>
          ) : leads.length === 0 ? (
            <div className="empty-state card" style={{ padding: 40 }}>
              <div className="empty-state-icon">🎯</div>
              <h3>No leads found</h3>
            </div>
          ) : (
            <div className="leads-list">
              {leads.map(lead => (
                <div key={lead._id}
                  className={`lead-card card ${selected?._id === lead._id ? 'active' : ''} ${!lead.isRead ? 'unread' : ''}`}
                  onClick={() => openLead(lead)}>
                  <div className="lead-card-top">
                    <div className="lead-avatar-lg">{lead.name?.charAt(0)?.toUpperCase()}</div>
                    <div className="lead-card-info">
                      <div className="lead-card-name">{lead.name}</div>
                      <div className="lead-card-contact">{lead.email}</div>
                      <div className="lead-card-contact">📞 {lead.phone}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-end' }}>
                      <span className={`badge ${priorityBadge[lead.priority]}`}>{lead.priority}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-light)' }}>{timeAgo(lead.createdAt)}</span>
                    </div>
                  </div>
                  <div className="lead-card-bottom">
                    <span className="stage-pill" style={{ background: stageInfo[lead.stage]?.color + '20', color: stageInfo[lead.stage]?.color }}>
                      {stageInfo[lead.stage]?.label || lead.stage}
                    </span>
                    {lead.property && <span style={{ fontSize: 11, color: 'var(--text-light)' }}>🏠 {lead.property.title?.slice(0, 30)}...</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selected ? (
          <div className="lead-detail card">
            <div className="lead-detail-header">
              <div className="lead-avatar-xl">{selected.name?.charAt(0)?.toUpperCase()}</div>
              <div>
                <h2 style={{ fontSize: 20, fontFamily: 'Playfair Display' }}>{selected.name}</h2>
                <div style={{ fontSize: 13, color: 'var(--text-mid)' }}>{selected.email} · {selected.phone}</div>
                <div style={{ fontSize: 12, color: 'var(--text-light)', marginTop: 2 }}>Source: {selected.source} · {timeAgo(selected.createdAt)}</div>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setSelected(null)} style={{ marginLeft: 'auto' }}>✕</button>
            </div>

            <div style={{ padding: '0 20px 20px', display: 'flex', flexDirection: 'column', gap: 18, overflowY: 'auto', flex: 1 }}>
              {/* Stage & Priority */}
              <div>
                <div className="detail-label">Pipeline Stage</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {STAGES.map(s => (
                    <button key={s.key}
                      className={`stage-btn ${selected.stage === s.key ? 'active' : ''}`}
                      style={{ '--sc': s.color }}
                      onClick={() => updateStage(selected._id, s.key)}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="detail-label">Priority</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  {['hot', 'warm', 'cold'].map(p => (
                    <button key={p}
                      className={`priority-btn ${selected.priority === p ? 'active' : ''}`}
                      onClick={() => updatePriority(selected._id, p)}>
                      {p === 'hot' ? '🔥' : p === 'warm' ? '🌡' : '❄️'} {p}
                    </button>
                  ))}
                </div>
              </div>

              {selected.message && (
                <div>
                  <div className="detail-label">Message</div>
                  <p style={{ fontSize: 13, color: 'var(--text-mid)', marginTop: 6, background: 'var(--bg)', padding: '10px 14px', borderRadius: 8 }}>{selected.message}</p>
                </div>
              )}

              {selected.property && (
                <div>
                  <div className="detail-label">Interested Property</div>
                  <div style={{ background: 'var(--bg)', padding: '12px 14px', borderRadius: 8, marginTop: 6, fontSize: 13 }}>
                    🏠 <strong>{selected.property.title}</strong>
                    {selected.property.address?.city && ` · ${selected.property.address.city}`}
                  </div>
                </div>
              )}

              {/* Activity log */}
              <div>
                <div className="detail-label">Activity Log ({selected.activities?.length || 0})</div>
                <div className="activity-list">
                  {selected.activities?.length === 0 && <p style={{ fontSize: 12, color: 'var(--text-light)', marginTop: 8 }}>No activities yet</p>}
                  {[...(selected.activities || [])].reverse().map((a, i) => (
                    <div key={i} className="activity-item">
                      <div className="activity-dot"></div>
                      <div>
                        <span className={`badge badge-gray`} style={{ fontSize: 10 }}>{a.type}</span>
                        <p style={{ fontSize: 13, margin: '4px 0 2px' }}>{a.description}</p>
                        <span style={{ fontSize: 11, color: 'var(--text-light)' }}>
                          {a.createdBy?.name || 'You'} · {timeAgo(a.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add activity */}
                <div className="add-activity">
                  <select className="form-select" style={{ width: 130, fontSize: 12 }} value={activityType} onChange={e => setActivityType(e.target.value)}>
                    <option value="note">📝 Note</option>
                    <option value="call">📞 Call</option>
                    <option value="email">📧 Email</option>
                    <option value="site_visit">🏠 Site Visit</option>
                  </select>
                  <input className="form-input" placeholder="Add note, call summary..." value={activityText} onChange={e => setActivityText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addActivity()} style={{ fontSize: 13 }} />
                  <button className="btn btn-primary btn-sm" onClick={addActivity}>Log</button>
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 10, paddingTop: 8, borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
                <a href={`mailto:${selected.email}`} className="btn btn-outline btn-sm">📧 Email</a>
                <a href={`tel:${selected.phone}`} className="btn btn-outline btn-sm">📞 Call</a>
                <a href={`https://wa.me/${selected.phone?.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">💬 WhatsApp</a>
                <button className="btn btn-sm" style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', marginLeft: 'auto' }} onClick={() => deleteLead(selected._id)}>🗑 Delete</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="lead-detail-empty card flex-center">
            <div style={{ textAlign: 'center', color: 'var(--text-light)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>👈</div>
              <p>Select a lead to view details</p>
            </div>
          </div>
        )}
      </div>

      {/* Add Lead Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2 style={{ fontSize: 20, fontFamily: 'Playfair Display' }}>Add New Lead</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowAdd(false)}>✕</button>
            </div>
            <form onSubmit={addLead}>
              <div className="modal-body">
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Name *</label>
                    <input className="form-input" value={newLead.name} onChange={e => setNewLead(l => ({ ...l, name: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone *</label>
                    <input className="form-input" value={newLead.phone} onChange={e => setNewLead(l => ({ ...l, phone: e.target.value }))} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-input" type="email" value={newLead.email} onChange={e => setNewLead(l => ({ ...l, email: e.target.value }))} required />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Source</label>
                    <select className="form-select" value={newLead.source} onChange={e => setNewLead(l => ({ ...l, source: e.target.value }))}>
                      {['website','referral','walk-in','phone','social_media','portal','other'].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select className="form-select" value={newLead.priority} onChange={e => setNewLead(l => ({ ...l, priority: e.target.value }))}>
                      <option value="hot">🔥 Hot</option>
                      <option value="warm">🌡 Warm</option>
                      <option value="cold">❄️ Cold</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea className="form-textarea" rows={3} value={newLead.message} onChange={e => setNewLead(l => ({ ...l, message: e.target.value }))} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowAdd(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Lead</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
