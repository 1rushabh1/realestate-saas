import React, { useState, useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Documents.css';

const CATEGORIES = [
  { key: 'agreement', label: '📜 Agreement', color: '#3b82f6' },
  { key: 'deed', label: '🏛 Deed', color: '#8b5cf6' },
  { key: 'noc', label: '✅ NOC', color: '#22c55e' },
  { key: 'identity', label: '🪪 Identity', color: '#f59e0b' },
  { key: 'property_docs', label: '🏠 Property Docs', color: '#f97316' },
  { key: 'payment', label: '💰 Payment', color: '#06b6d4' },
  { key: 'other', label: '📁 Other', color: '#6b7280' },
];

const formatSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
};

export default function Documents() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [filterCat, setFilterCat] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [uploadForm, setUploadForm] = useState({ name: '', category: 'other', description: '' });
  const [selectedFile, setSelectedFile] = useState(null);
  const [leads, setLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState('');

  useEffect(() => {
    fetchDocuments();
    axios.get('/api/leads?limit=100').then(r => setLeads(r.data.leads || [])).catch(() => {});
  }, [filterCat]);

  const fetchDocuments = async () => {
    try {
      const params = filterCat ? { category: filterCat } : {};
      const res = await axios.get('/api/documents', { params });
      setDocuments(res.data.documents || []);
    } catch { toast.error('Failed to load documents'); }
    finally { setLoading(false); }
  };

  const onDrop = useCallback(files => {
    if (files[0]) {
      setSelectedFile(files[0]);
      if (!uploadForm.name) setUploadForm(f => ({ ...f, name: files[0].name }));
    }
  }, [uploadForm.name]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'image/*': ['.jpg', '.jpeg', '.png'],
      'text/plain': ['.txt']
    }
  });

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return toast.error('Please select a file');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('document', selectedFile);
      formData.append('name', uploadForm.name || selectedFile.name);
      formData.append('category', uploadForm.category);
      formData.append('description', uploadForm.description);
      if (selectedLead) formData.append('lead', selectedLead);

      await axios.post('/api/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Document uploaded successfully!');
      setShowUpload(false);
      setSelectedFile(null);
      setUploadForm({ name: '', category: 'other', description: '' });
      setSelectedLead('');
      fetchDocuments();
    } catch { toast.error('Upload failed'); }
    finally { setUploading(false); }
  };

  const deleteDoc = async (id) => {
    if (!window.confirm('Delete this document permanently?')) return;
    try {
      await axios.delete(`/api/documents/${id}`);
      setDocuments(d => d.filter(x => x._id !== id));
      toast.success('Document deleted');
    } catch { toast.error('Delete failed'); }
  };

  const fileIcon = (type) => {
    if (!type) return '📄';
    if (type === 'PDF') return '🔴';
    if (['DOC', 'DOCX'].includes(type)) return '🔵';
    if (['JPG', 'JPEG', 'PNG'].includes(type)) return '🖼';
    return '📄';
  };

  const catInfo = CATEGORIES.reduce((a, c) => ({ ...a, [c.key]: c }), {});

  return (
    <div className="documents-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Document Vault</h1>
          <p className="page-subtitle">{documents.length} document{documents.length !== 1 ? 's' : ''} stored securely</p>
        </div>
        <button className="btn btn-accent" onClick={() => setShowUpload(true)}>📤 Upload Document</button>
      </div>

      {/* Category filters */}
      <div className="cat-filters">
        <button className={`cat-filter-btn ${!filterCat ? 'active' : ''}`} onClick={() => setFilterCat('')}>All</button>
        {CATEGORIES.map(c => (
          <button key={c.key} className={`cat-filter-btn ${filterCat === c.key ? 'active' : ''}`} style={{ '--cc': c.color }}
            onClick={() => setFilterCat(filterCat === c.key ? '' : c.key)}>
            {c.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex-center" style={{ height: 200 }}><div className="loading-spinner"></div></div>
      ) : documents.length === 0 ? (
        <div className="empty-state card" style={{ padding: 60 }}>
          <div className="empty-state-icon">📄</div>
          <h3>No documents yet</h3>
          <p style={{ marginBottom: 20 }}>Upload agreements, deeds, and other important documents</p>
          <button className="btn btn-primary" onClick={() => setShowUpload(true)}>📤 Upload First Document</button>
        </div>
      ) : (
        <div className="docs-grid">
          {documents.map(doc => (
            <div key={doc._id} className="doc-card card">
              <div className="doc-icon-wrap" style={{ background: (catInfo[doc.category]?.color || '#6b7280') + '15' }}>
                <span style={{ fontSize: 36 }}>{fileIcon(doc.fileType)}</span>
              </div>
              <div className="doc-body">
                <div className="doc-name" title={doc.name}>{doc.name}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                  <span className="badge" style={{ background: (catInfo[doc.category]?.color || '#6b7280') + '20', color: catInfo[doc.category]?.color || '#6b7280', fontSize: 10 }}>
                    {catInfo[doc.category]?.label || doc.category}
                  </span>
                  {doc.fileType && <span className="badge badge-gray" style={{ fontSize: 10 }}>{doc.fileType}</span>}
                </div>
                {doc.description && <p style={{ fontSize: 12, color: 'var(--text-mid)', marginBottom: 6 }}>{doc.description.slice(0, 60)}</p>}
                <div className="doc-meta">
                  <span>{formatSize(doc.fileSize)}</span>
                  <span>By {doc.uploadedBy?.name}</span>
                  <span>{new Date(doc.createdAt).toLocaleDateString('en-IN')}</span>
                </div>
                {doc.lead && <div style={{ fontSize: 11, color: 'var(--text-light)', marginTop: 4 }}>👤 {doc.lead.name}</div>}
              </div>
              <div className="doc-actions">
                <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">👁 View</a>
                <a href={doc.fileUrl} download={doc.name} className="btn btn-ghost btn-sm">⬇ Download</a>
                <button className="btn btn-sm" style={{ background: '#fee2e2', color: '#b91c1c', border: 'none' }} onClick={() => deleteDoc(doc._id)}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showUpload && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowUpload(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2 style={{ fontSize: 20, fontFamily: 'Playfair Display' }}>📤 Upload Document</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowUpload(false)}>✕</button>
            </div>
            <form onSubmit={handleUpload}>
              <div className="modal-body">
                {/* Dropzone */}
                <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''} ${selectedFile ? 'has-file' : ''}`}>
                  <input {...getInputProps()} />
                  {selectedFile ? (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 36 }}>✅</div>
                      <p style={{ fontWeight: 600, marginTop: 8 }}>{selectedFile.name}</p>
                      <p style={{ fontSize: 12, color: 'var(--text-light)' }}>{formatSize(selectedFile.size)}</p>
                      <button type="button" className="btn btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={e => { e.stopPropagation(); setSelectedFile(null); }}>Change file</button>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 40 }}>📁</div>
                      <p style={{ fontWeight: 600, marginTop: 8 }}>{isDragActive ? 'Drop here!' : 'Drag & drop or click to select'}</p>
                      <p style={{ fontSize: 12, color: 'var(--text-light)' }}>PDF, DOC, DOCX, JPG, PNG (max 10MB)</p>
                    </div>
                  )}
                </div>

                <div className="form-group" style={{ marginTop: 16 }}>
                  <label className="form-label">Document Name *</label>
                  <input className="form-input" placeholder="e.g. Sale Agreement - Sharma Property" value={uploadForm.name} onChange={e => setUploadForm(f => ({ ...f, name: e.target.value }))} required />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-select" value={uploadForm.category} onChange={e => setUploadForm(f => ({ ...f, category: e.target.value }))}>
                      {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Link to Lead (optional)</label>
                    <select className="form-select" value={selectedLead} onChange={e => setSelectedLead(e.target.value)}>
                      <option value="">None</option>
                      {leads.map(l => <option key={l._id} value={l._id}>{l.name} - {l.phone}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-textarea" rows={2} placeholder="Optional description..." value={uploadForm.description} onChange={e => setUploadForm(f => ({ ...f, description: e.target.value }))} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowUpload(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={uploading || !selectedFile}>
                  {uploading ? '⏳ Uploading...' : '📤 Upload Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
