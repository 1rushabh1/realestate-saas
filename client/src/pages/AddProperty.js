import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import './AddProperty.css';

const AMENITIES = [
  { key: 'parking', label: '🚗 Parking' },
  { key: 'gym', label: '💪 Gym' },
  { key: 'pool', label: '🏊 Swimming Pool' },
  { key: 'security', label: '🔒 24/7 Security' },
  { key: 'powerBackup', label: '⚡ Power Backup' },
  { key: 'lift', label: '🛗 Lift/Elevator' },
  { key: 'garden', label: '🌳 Garden' },
  { key: 'clubhouse', label: '🏛 Clubhouse' },
  { key: 'wifi', label: '📶 WiFi Ready' },
  { key: 'airConditioning', label: '❄️ Air Conditioning' },
  { key: 'modularKitchen', label: '🍳 Modular Kitchen' },
  { key: 'waterSupply', label: '💧 24/7 Water Supply' },
  { key: 'gasConnection', label: '🔥 Gas Connection' },
  { key: 'vastu', label: '🕉 Vastu Compliant' },
];

const defaultForm = {
  title: '', description: '', type: 'apartment', listingType: 'sale',
  price: '', priceUnit: 'total',
  address: { street: '', city: '', state: '', pincode: '', country: 'India', lat: '', lng: '' },
  bedrooms: '', bathrooms: '', area: '', floor: '', totalFloors: '', facing: '', age: '',
  amenities: {
    parking: false, gym: false, pool: false, security: false, powerBackup: false,
    lift: false, garden: false, clubhouse: false, wifi: false, airConditioning: false,
    modularKitchen: false, waterSupply: false, gasConnection: false, vastu: false,
    furnished: 'unfurnished'
  },
  photos: [], tags: '', isFeatured: false
};

export default function AddProperty() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [photoUrls, setPhotoUrls] = useState(['']);
  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => {
    if (isEdit) {
      axios.get(`/api/properties/${id}`).then(res => {
        const p = res.data.property;
        setForm({
          ...p,
          tags: (p.tags || []).join(', '),
          amenities: { ...defaultForm.amenities, ...p.amenities }
        });
        if (p.photos?.length) setPhotoUrls(p.photos.map(ph => ph.url).concat(['']));
      }).catch(() => toast.error('Failed to load property'));
    }
  }, [id, isEdit]);

  const setField = (field, value) => setForm(f => ({ ...f, [field]: value }));
  const setAddr = (field, value) => setForm(f => ({ ...f, address: { ...f.address, [field]: value } }));
  const setAmenity = (key, value) => setForm(f => ({ ...f, amenities: { ...f.amenities, [key]: value } }));

  const handlePhotoUrl = (idx, val) => {
    const updated = [...photoUrls];
    updated[idx] = val;
    if (val && idx === photoUrls.length - 1) updated.push('');
    setPhotoUrls(updated);
  };

  const removePhoto = (idx) => {
    setPhotoUrls(urls => urls.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.price || !form.address.city) {
      toast.error('Please fill required fields: Title, Price, City');
      return;
    }
    setLoading(true);
    try {
      const photos = photoUrls.filter(u => u.trim()).map((url, i) => ({ url, isPrimary: i === 0, caption: '' }));
      const payload = {
        ...form,
        photos,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        price: Number(form.price),
        bedrooms: Number(form.bedrooms) || 0,
        bathrooms: Number(form.bathrooms) || 0,
        area: Number(form.area) || undefined,
        floor: Number(form.floor) || undefined,
        totalFloors: Number(form.totalFloors) || undefined,
        age: Number(form.age) || undefined,
        address: {
          ...form.address,
          lat: Number(form.address.lat) || undefined,
          lng: Number(form.address.lng) || undefined,
        }
      };
      if (isEdit) {
        await axios.put(`/api/properties/${id}`, payload);
        toast.success('Property updated!');
      } else {
        await axios.post('/api/properties', payload);
        toast.success('Property listed successfully! 🎉');
      }
      navigate('/properties');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save property');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'basic', label: '📋 Basic Info' },
    { id: 'location', label: '📍 Location' },
    { id: 'details', label: '🏠 Details' },
    { id: 'amenities', label: '✨ Amenities' },
    { id: 'photos', label: '📸 Photos' },
  ];

  return (
    <div className="add-prop-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Property' : 'List New Property'}</h1>
          <p className="page-subtitle">{isEdit ? 'Update your listing details' : 'Fill in the details to create a new listing'}</p>
        </div>
        <button className="btn btn-outline" onClick={() => navigate('/properties')}>← Back</button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="add-prop-layout">
          {/* Tabs */}
          <div className="prop-tabs">
            {tabs.map(t => (
              <button key={t.id} type="button"
                className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
                onClick={() => setActiveTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>

          <div className="prop-form-content card">
            {/* BASIC INFO */}
            {activeTab === 'basic' && (
              <div className="form-section">
                <h3 className="section-title">Basic Information</h3>
                <div className="form-group">
                  <label className="form-label">Property Title *</label>
                  <input className="form-input" placeholder="e.g. Spacious 3BHK Apartment in Bandra" value={form.title} onChange={e => setField('title', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea className="form-textarea" rows={5} placeholder="Describe the property in detail..." value={form.description} onChange={e => setField('description', e.target.value)} />
                </div>
                <div className="grid-3">
                  <div className="form-group">
                    <label className="form-label">Property Type *</label>
                    <select className="form-select" value={form.type} onChange={e => setField('type', e.target.value)}>
                      {['apartment', 'house', 'villa', 'plot', 'commercial', 'office'].map(t => (
                        <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Listing Type *</label>
                    <select className="form-select" value={form.listingType} onChange={e => setField('listingType', e.target.value)}>
                      <option value="sale">For Sale</option>
                      <option value="rent">For Rent</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-select" value={form.status || 'active'} onChange={e => setField('status', e.target.value)}>
                      <option value="active">Active</option>
                      <option value="sold">Sold</option>
                      <option value="rented">Rented</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Price (₹) *</label>
                    <input className="form-input" type="number" placeholder="e.g. 5000000" value={form.price} onChange={e => setField('price', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price Unit</label>
                    <select className="form-select" value={form.priceUnit} onChange={e => setField('priceUnit', e.target.value)}>
                      <option value="total">Total Price</option>
                      <option value="per_sqft">Per Sq.Ft.</option>
                      <option value="per_month">Per Month</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Tags (comma separated)</label>
                  <input className="form-input" placeholder="e.g. sea view, corner unit, newly built" value={form.tags} onChange={e => setField('tags', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="checkbox-label">
                    <input type="checkbox" checked={form.isFeatured} onChange={e => setField('isFeatured', e.target.checked)} />
                    <span>⭐ Mark as Featured Listing</span>
                  </label>
                </div>
              </div>
            )}

            {/* LOCATION */}
            {activeTab === 'location' && (
              <div className="form-section">
                <h3 className="section-title">Location Details</h3>
                <div className="form-group">
                  <label className="form-label">Street Address</label>
                  <input className="form-input" placeholder="e.g. 123 Marine Drive" value={form.address.street} onChange={e => setAddr('street', e.target.value)} />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">City *</label>
                    <input className="form-input" placeholder="e.g. Mumbai" value={form.address.city} onChange={e => setAddr('city', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State</label>
                    <input className="form-input" placeholder="e.g. Maharashtra" value={form.address.state} onChange={e => setAddr('state', e.target.value)} />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Pincode</label>
                    <input className="form-input" placeholder="e.g. 400001" value={form.address.pincode} onChange={e => setAddr('pincode', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <input className="form-input" value={form.address.country} onChange={e => setAddr('country', e.target.value)} />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Latitude (for map pin)</label>
                    <input className="form-input" type="number" step="any" placeholder="e.g. 18.9750" value={form.address.lat} onChange={e => setAddr('lat', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Longitude (for map pin)</label>
                    <input className="form-input" type="number" step="any" placeholder="e.g. 72.8258" value={form.address.lng} onChange={e => setAddr('lng', e.target.value)} />
                  </div>
                </div>
                <div className="map-tip">
                  💡 <strong>Tip:</strong> Get coordinates from <a href="https://maps.google.com" target="_blank" rel="noreferrer">Google Maps</a>: right-click on location → "What's here?" to get lat/lng.
                </div>
              </div>
            )}

            {/* DETAILS */}
            {activeTab === 'details' && (
              <div className="form-section">
                <h3 className="section-title">Property Details</h3>
                <div className="grid-3">
                  <div className="form-group">
                    <label className="form-label">Bedrooms</label>
                    <input className="form-input" type="number" min="0" placeholder="0" value={form.bedrooms} onChange={e => setField('bedrooms', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Bathrooms</label>
                    <input className="form-input" type="number" min="0" placeholder="0" value={form.bathrooms} onChange={e => setField('bathrooms', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Area (sq.ft.)</label>
                    <input className="form-input" type="number" placeholder="e.g. 1200" value={form.area} onChange={e => setField('area', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Floor Number</label>
                    <input className="form-input" type="number" placeholder="e.g. 5" value={form.floor} onChange={e => setField('floor', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Total Floors</label>
                    <input className="form-input" type="number" placeholder="e.g. 15" value={form.totalFloors} onChange={e => setField('totalFloors', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Property Age (years)</label>
                    <input className="form-input" type="number" placeholder="e.g. 5" value={form.age} onChange={e => setField('age', e.target.value)} />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Facing Direction</label>
                    <select className="form-select" value={form.facing || ''} onChange={e => setField('facing', e.target.value)}>
                      <option value="">Select Facing</option>
                      {['north', 'south', 'east', 'west', 'northeast', 'northwest', 'southeast', 'southwest'].map(d => (
                        <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Furnishing Status</label>
                    <select className="form-select" value={form.amenities?.furnished || 'unfurnished'} onChange={e => setAmenity('furnished', e.target.value)}>
                      <option value="unfurnished">Unfurnished</option>
                      <option value="semi-furnished">Semi-Furnished</option>
                      <option value="fully-furnished">Fully Furnished</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* AMENITIES */}
            {activeTab === 'amenities' && (
              <div className="form-section">
                <h3 className="section-title">Amenities & Features</h3>
                <div className="amenities-grid">
                  {AMENITIES.map(({ key, label }) => (
                    <label key={key} className={`amenity-item ${form.amenities?.[key] ? 'checked' : ''}`}>
                      <input type="checkbox" checked={!!form.amenities?.[key]} onChange={e => setAmenity(key, e.target.checked)} />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* PHOTOS */}
            {activeTab === 'photos' && (
              <div className="form-section">
                <h3 className="section-title">Property Photos</h3>
                <p style={{ color: 'var(--text-mid)', marginBottom: 16, fontSize: 13 }}>
                  Add photo URLs (from Google Drive, Imgur, or your hosting). First photo will be the cover image.
                </p>
                <div className="photo-inputs">
                  {photoUrls.map((url, idx) => (
                    <div key={idx} className="photo-input-row">
                      <span className="photo-num">{idx + 1}</span>
                      <input
                        className="form-input"
                        placeholder={idx === 0 ? "Cover photo URL (required)" : `Photo ${idx + 1} URL (optional)`}
                        value={url}
                        onChange={e => handlePhotoUrl(idx, e.target.value)}
                      />
                      {url && (
                        <img src={url} alt="" className="photo-preview" onError={e => e.target.style.display = 'none'} />
                      )}
                      {photoUrls.length > 1 && (
                        <button type="button" className="btn btn-sm" style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', flexShrink: 0 }} onClick={() => removePhoto(idx)}>×</button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="photo-tip">
                  💡 <strong>Tip:</strong> Upload photos to <a href="https://imgur.com" target="_blank" rel="noreferrer">imgur.com</a> and paste the direct image URLs here.
                </div>
              </div>
            )}

            {/* Footer actions */}
            <div className="form-footer">
              <div className="tab-nav-btns">
                {activeTab !== 'basic' && (
                  <button type="button" className="btn btn-outline" onClick={() => {
                    const order = ['basic','location','details','amenities','photos'];
                    setActiveTab(order[order.indexOf(activeTab) - 1]);
                  }}>← Previous</button>
                )}
                {activeTab !== 'photos' && (
                  <button type="button" className="btn btn-outline" onClick={() => {
                    const order = ['basic','location','details','amenities','photos'];
                    setActiveTab(order[order.indexOf(activeTab) + 1]);
                  }}>Next →</button>
                )}
              </div>
              <button type="submit" className="btn btn-accent btn-lg" disabled={loading}>
                {loading ? '⏳ Saving...' : isEdit ? '✅ Update Property' : '🚀 Publish Listing'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
