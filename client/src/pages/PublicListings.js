import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './PublicListings.css';

const formatPrice = (price, type) => {
  if (!price) return 'Price on Request';
  const suffix = type === 'rent' ? '/mo' : '';
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr${suffix}`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(2)} L${suffix}`;
  return `₹${price.toLocaleString('en-IN')}${suffix}`;
};

export default function PublicListings() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [filters, setFilters] = useState({
    search: '', type: '', listingType: '', city: '',
    minPrice: '', maxPrice: '', bedrooms: ''
  });
  const [appliedFilters, setAppliedFilters] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    fetchProperties();
  }, [page, appliedFilters]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, status: 'active', ...appliedFilters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await axios.get('/api/properties', { params });
      setProperties(res.data.properties || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedFilters({ ...filters });
  };

  const clearFilters = () => {
    const empty = { search: '', type: '', listingType: '', city: '', minPrice: '', maxPrice: '', bedrooms: '' };
    setFilters(empty);
    setAppliedFilters({});
    setPage(1);
  };

  const hasFilters = Object.values(appliedFilters).some(v => v);

  return (
    <div className="public-page">
      {/* Navbar */}
      <nav className="pub-nav">
        <div className="pub-nav-inner">
          <Link to="/" className="pub-logo">
            <span className="pub-logo-icon">🏠</span>
            <span>PropEstate</span>
          </Link>
          <div className="pub-nav-links">
            <Link to="/login" className="btn btn-outline btn-sm">Agent Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">List Property</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="pub-hero">
        <div className="pub-hero-inner">
          <h1>Find Your Dream Property</h1>
          <p>Browse thousands of listings across India — apartments, villas, plots & more</p>
          <form className="hero-search" onSubmit={applyFilters}>
            <input className="form-input" placeholder="🔍 Search by city, area or keyword..."
              value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} />
            <select className="form-select" value={filters.listingType} onChange={e => setFilters(f => ({ ...f, listingType: e.target.value }))}>
              <option value="">Buy or Rent</option>
              <option value="sale">Buy</option>
              <option value="rent">Rent</option>
            </select>
            <select className="form-select" value={filters.type} onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}>
              <option value="">Property Type</option>
              {['apartment', 'house', 'villa', 'plot', 'commercial', 'office'].map(t => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
            <button type="submit" className="btn btn-accent">Search</button>
          </form>
        </div>
      </div>

      {/* Stats bar */}
      <div className="pub-stats-bar">
        <div className="pub-stats-inner">
          {[
            { icon: '🏘️', val: '10,000+', label: 'Properties' },
            { icon: '👥', val: '500+', label: 'Verified Agents' },
            { icon: '🏙️', val: '50+', label: 'Cities' },
            { icon: '🤝', val: '2,000+', label: 'Deals Closed' },
          ].map((s, i) => (
            <div key={i} className="pub-stat">
              <span>{s.icon}</span>
              <strong>{s.val}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="pub-main">
        {/* Sidebar filters */}
        <aside className="pub-sidebar">
          <div className="pub-filter-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700 }}>Filters</h3>
              {hasFilters && <button className="btn btn-ghost btn-sm" onClick={clearFilters}>Clear all</button>}
            </div>
            <form onSubmit={applyFilters}>
              <div className="form-group">
                <label className="form-label">City</label>
                <input className="form-input" placeholder="e.g. Mumbai" value={filters.city}
                  onChange={e => setFilters(f => ({ ...f, city: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Listing Type</label>
                <select className="form-select" value={filters.listingType}
                  onChange={e => setFilters(f => ({ ...f, listingType: e.target.value }))}>
                  <option value="">Any</option>
                  <option value="sale">For Sale</option>
                  <option value="rent">For Rent</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Property Type</label>
                <select className="form-select" value={filters.type}
                  onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}>
                  <option value="">Any</option>
                  {['apartment', 'house', 'villa', 'plot', 'commercial', 'office'].map(t => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Bedrooms</label>
                <select className="form-select" value={filters.bedrooms}
                  onChange={e => setFilters(f => ({ ...f, bedrooms: e.target.value }))}>
                  <option value="">Any</option>
                  {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}+ BHK</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Min Price (₹)</label>
                <input className="form-input" type="number" placeholder="No minimum" value={filters.minPrice}
                  onChange={e => setFilters(f => ({ ...f, minPrice: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Max Price (₹)</label>
                <input className="form-input" type="number" placeholder="No maximum" value={filters.maxPrice}
                  onChange={e => setFilters(f => ({ ...f, maxPrice: e.target.value }))} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Apply Filters</button>
            </form>
          </div>
        </aside>

        {/* Listings */}
        <div className="pub-listings">
          <div className="pub-listings-header">
            <p style={{ color: 'var(--text-mid)', fontSize: 14 }}>
              {loading ? 'Searching...' : `${total} properties found`}
              {hasFilters && ' (filtered)'}
            </p>
          </div>

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
              {[...Array(6)].map((_, i) => <div key={i} className="skeleton-card"></div>)}
            </div>
          ) : properties.length === 0 ? (
            <div className="empty-state" style={{ padding: '60px 20px', background: 'white', borderRadius: 12 }}>
              <div className="empty-state-icon">🏠</div>
              <h3>No properties found</h3>
              <p>Try adjusting your filters or search terms</p>
              {hasFilters && <button className="btn btn-outline" style={{ marginTop: 12 }} onClick={clearFilters}>Clear Filters</button>}
            </div>
          ) : (
            <>
              <div className="pub-grid">
                {properties.map(p => (
                  <Link to={`/property/${p._id}`} key={p._id} className="pub-prop-card">
                    <div className="pub-prop-img">
                      {p.photos?.[0]?.url ? (
                        <img src={p.photos[0].url} alt={p.title} />
                      ) : (
                        <div className="pub-prop-placeholder">🏠</div>
                      )}
                      <div className="pub-prop-badges">
                        <span className={`pub-badge ${p.listingType}`}>
                          {p.listingType === 'sale' ? 'For Sale' : 'For Rent'}
                        </span>
                        {p.isFeatured && <span className="pub-badge featured">⭐ Featured</span>}
                      </div>
                    </div>
                    <div className="pub-prop-body">
                      <div className="pub-price">{formatPrice(p.price, p.listingType)}</div>
                      <h3 className="pub-prop-title">{p.title}</h3>
                      <div className="pub-location">📍 {p.address?.city}{p.address?.state && `, ${p.address.state}`}</div>
                      <div className="pub-prop-specs">
                        {p.bedrooms > 0 && <span>🛏 {p.bedrooms}</span>}
                        {p.bathrooms > 0 && <span>🚿 {p.bathrooms}</span>}
                        {p.area && <span>📐 {p.area} sqft</span>}
                        <span className="pub-type-tag">{p.type}</span>
                      </div>
                      <div className="pub-agent">
                        <div className="pub-agent-av">{p.agent?.name?.charAt(0)}</div>
                        <span>{p.agent?.name}</span>
                        {p.agent?.agency && <span style={{ color: 'var(--text-light)' }}>· {p.agent.agency}</span>}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div className="pagination">
                  <button className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                    ← Prev
                  </button>
                  {[...Array(Math.min(pages, 7))].map((_, i) => {
                    const p = i + 1;
                    return (
                      <button key={p} className={`btn btn-sm ${page === p ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setPage(p)}>{p}</button>
                    );
                  })}
                  <button className="btn btn-outline btn-sm" disabled={page === pages} onClick={() => setPage(p => p + 1)}>
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="pub-footer">
        <div className="pub-footer-inner">
          <div>
            <div className="pub-logo" style={{ marginBottom: 8 }}>
              <span className="pub-logo-icon">🏠</span>
              <span>PropEstate</span>
            </div>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>Your trusted real estate platform</p>
          </div>
          <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
            <Link to="/login" style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>Agent Login</Link>
            <Link to="/register" style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>Register</Link>
          </div>
        </div>
        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 12, marginTop: 20 }}>
          © {new Date().getFullYear()} PropEstate SaaS. Built with MERN Stack.
        </div>
      </footer>
    </div>
  );
}
