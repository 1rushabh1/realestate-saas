import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Pipeline.css';

const STAGES = [
  { key: 'new', label: '🆕 New', color: '#3b82f6', bg: '#eff6ff' },
  { key: 'contacted', label: '📞 Contacted', color: '#8b5cf6', bg: '#f5f3ff' },
  { key: 'site_visit', label: '🏠 Site Visit', color: '#f59e0b', bg: '#fffbeb' },
  { key: 'negotiation', label: '🤝 Negotiation', color: '#f97316', bg: '#fff7ed' },
  { key: 'closed_won', label: '✅ Won', color: '#22c55e', bg: '#f0fdf4' },
  { key: 'closed_lost', label: '❌ Lost', color: '#ef4444', bg: '#fef2f2' },
];

const formatPrice = (n) => {
  if (!n) return '';
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  return `₹${n.toLocaleString('en-IN')}`;
};

export default function Pipeline() {
  const [pipeline, setPipeline] = useState({});
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [showDealModal, setShowDealModal] = useState(null);
  const [dealValue, setDealValue] = useState('');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchPipeline();
    fetchStats();
  }, []);

  const fetchPipeline = async () => {
    try {
      const res = await axios.get('/api/leads/pipeline');
      setPipeline(res.data.pipeline || {});
    } catch { toast.error('Failed to load pipeline'); }
    finally { setLoading(false); }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/pipeline/stats');
      setStats(res.data.stats);
    } catch {}
  };

  const onDragStart = (e, lead, fromStage) => {
    setDragging({ lead, fromStage });
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e, stage) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOver(stage);
  };

  const onDrop = async (e, toStage) => {
    e.preventDefault();
    setDragOver(null);
    if (!dragging || dragging.fromStage === toStage) { setDragging(null); return; }

    const { lead, fromStage } = dragging;
    setDragging(null);

    if (toStage === 'closed_won') {
      setShowDealModal({ lead, fromStage, toStage });
      return;
    }

    // Optimistic update
    setPipeline(prev => {
      const updated = { ...prev };
      updated[fromStage] = (updated[fromStage] || []).filter(l => l._id !== lead._id);
      updated[toStage] = [{ ...lead, stage: toStage }, ...(updated[toStage] || [])];
      return updated;
    });

    try {
      await axios.put(`/api/leads/${lead._id}/stage`, { stage: toStage });
      toast.success(`Moved to ${STAGES.find(s => s.key === toStage)?.label}`);
      fetchStats();
    } catch {
      toast.error('Failed to move lead');
      fetchPipeline();
    }
  };

  const confirmDeal = async () => {
    const { lead, fromStage, toStage } = showDealModal;
    setPipeline(prev => {
      const updated = { ...prev };
      updated[fromStage] = (updated[fromStage] || []).filter(l => l._id !== lead._id);
      updated[toStage] = [{ ...lead, stage: toStage, dealValue: Number(dealValue) }, ...(updated[toStage] || [])];
      return updated;
    });
    try {
      await axios.put(`/api/leads/${lead._id}/stage`, { stage: toStage, dealValue: Number(dealValue) });
      toast.success('🎉 Deal closed! Revenue updated.');
      fetchStats();
    } catch { toast.error('Failed'); fetchPipeline(); }
    setShowDealModal(null);
    setDealValue('');
  };

  if (loading) return <div className="flex-center" style={{ height: 300 }}><div className="loading-spinner"></div></div>;

  const totalLeads = Object.values(pipeline).flat().length;

  return (
    <div className="pipeline-page">
      <div className="pipeline-header">
        <div>
          <h1 className="page-title">CRM Pipeline</h1>
          <p className="page-subtitle">Drag & drop leads across stages to track deals</p>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          {stats && (
            <>
              <div className="pipe-stat"><span>{totalLeads}</span><small>Total Leads</small></div>
              <div className="pipe-stat"><span>{stats.closedCount || 0}</span><small>Deals Won</small></div>
              <div className="pipe-stat" style={{ color: 'var(--green)' }}><span>{formatPrice(stats.totalRevenue)}</span><small>Revenue</small></div>
            </>
          )}
        </div>
      </div>

      <div className="kanban-board">
        {STAGES.map(stage => {
          const leads = pipeline[stage.key] || [];
          return (
            <div key={stage.key}
              className={`kanban-col ${dragOver === stage.key ? 'drag-over' : ''}`}
              style={{ '--col-color': stage.color, '--col-bg': stage.bg }}
              onDragOver={e => onDragOver(e, stage.key)}
              onDragLeave={() => setDragOver(null)}
              onDrop={e => onDrop(e, stage.key)}>
              <div className="kanban-col-header">
                <span className="col-title">{stage.label}</span>
                <span className="col-count">{leads.length}</span>
              </div>
              <div className="kanban-cards">
                {leads.length === 0 && (
                  <div className="kanban-empty">Drop leads here</div>
                )}
                {leads.map(lead => (
                  <div key={lead._id}
                    className="kanban-card"
                    draggable
                    onDragStart={e => onDragStart(e, lead, stage.key)}>
                    <div className="kcard-header">
                      <div className="kcard-avatar">{lead.name?.charAt(0)?.toUpperCase()}</div>
                      <div>
                        <div className="kcard-name">{lead.name}</div>
                        <div className="kcard-contact">{lead.phone}</div>
                      </div>
                      <span className={`badge ${lead.priority === 'hot' ? 'badge-red' : lead.priority === 'warm' ? 'badge-yellow' : 'badge-blue'}`}
                        style={{ fontSize: 10, marginLeft: 'auto', flexShrink: 0 }}>
                        {lead.priority}
                      </span>
                    </div>
                    {lead.property && (
                      <div className="kcard-property">🏠 {lead.property.title?.slice(0, 35)}{lead.property.title?.length > 35 ? '...' : ''}</div>
                    )}
                    {lead.dealValue && (
                      <div className="kcard-deal">💰 {formatPrice(lead.dealValue)}</div>
                    )}
                    <div className="kcard-footer">
                      <span style={{ fontSize: 11, color: 'var(--text-light)' }}>
                        {lead.activities?.length || 0} activities
                      </span>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <a href={`tel:${lead.phone}`} className="kcard-action" title="Call">📞</a>
                        <a href={`mailto:${lead.email}`} className="kcard-action" title="Email">📧</a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Deal Value Modal */}
      {showDealModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <h2 style={{ fontSize: 20, fontFamily: 'Playfair Display' }}>🎉 Close This Deal!</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowDealModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-mid)', marginBottom: 20 }}>Enter the final deal value to mark this as Won and update your revenue.</p>
              <div className="form-group">
                <label className="form-label">Deal Value (₹)</label>
                <input className="form-input" type="number" placeholder="e.g. 5000000" value={dealValue} onChange={e => setDealValue(e.target.value)} autoFocus />
                {dealValue && <p style={{ fontSize: 12, color: 'var(--green)', marginTop: 6 }}>= {formatPrice(Number(dealValue))}</p>}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDealModal(null)}>Cancel</button>
              <button className="btn btn-accent" onClick={confirmDeal}>✅ Mark as Won</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
