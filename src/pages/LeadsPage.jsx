import React, { useEffect, useState } from 'react';
import { STATUS_OPTIONS } from '../utils/csv.js';

function statusBadgeClass(status) {
  switch (status) {
    case 'Sent': return 'st-sent';
    case 'Replied': return 'st-replied';
    case 'Demo Shared': return 'st-demo';
    case 'Closed': return 'st-closed';
    case 'Not Interested': return 'st-not';
    default: return 'st-new';
  }
}

export default function LeadsPage({
  leads,
  visibleLeads,
  getStatus,
  setStatus,
  activeTab,
  setActiveTab,
  counts = {},
  search,
  setSearch,
  niche,
  setNiche,
  nicheOptions,
  syncText,
  syncError,
  onUploadCsv,
  onExportCsv,
}) {
  const [expandedId, setExpandedId] = useState(null);
  const [menuId, setMenuId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    const closeMenu = () => setMenuId(null);
    document.addEventListener('click', closeMenu);
    return () => document.removeEventListener('click', closeMenu);
  }, []);

  const total = leads.length;
  const toContact = leads.filter((l) => getStatus(l) === 'To Contact').length;
  const sent = leads.filter((l) => getStatus(l) === 'Sent').length;
  const active = leads.filter((l) =>
    ['Replied', 'Demo Shared', 'Closed'].includes(getStatus(l))
  ).length;
  const donePct = total > 0 ? Math.round(((sent + active) / total) * 100) : 0;

  const handleCopy = (lead) => {
    const text = lead.sheetMessage || '';
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(lead.id);
    setMenuId(null);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <>
      <div className="kpi-strip">
        <div className="kpi">
          <div className="kpi-label">Total Leads</div>
          <div className="kpi-val">{total}</div>
          <div className="kpi-sub">Showing {visibleLeads.length} in this tab</div>
        </div>
        <div className="kpi kpi-amber">
          <div className="kpi-label">Pending (Baaki Hai)</div>
          <div className="kpi-val">{toContact}</div>
          <div className="kpi-sub">To Contact</div>
        </div>
        <div className="kpi kpi-green">
          <div className="kpi-label">WhatsApp Sent</div>
          <div className="kpi-val">{sent}</div>
          <div className="kpi-sub">{donePct}% outreach completed</div>
        </div>
        <div className="kpi kpi-purple">
          <div className="kpi-label">Replied / Demo / Closed</div>
          <div className="kpi-val">{active}</div>
          <div className="kpi-sub">Hot &amp; active leads</div>
        </div>
      </div>

      <div className={`sync-bar ${syncError ? 'error' : ''}`}>
        <span>{syncText}</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" onClick={onExportCsv}>
            Export CSV
          </button>
          <label className="btn btn-outline" style={{ cursor: 'pointer' }}>
            Upload CSV
            <input
              type="file"
              accept=".csv,text/csv"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUploadCsv(f);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>

      <div className="toolbar" style={{ gap: 10 }}>
        <div className="chips" role="tablist">
          {[
            ['high-ticket', 'High-Ticket'],
            ['earlier', 'Earlier'],
            ['sent', 'Sent'],
            ['replied', 'Replied'],
            ['demo-shared', 'Demo Shared'],
            ['closed', 'Closed'],
            ['not-interested', 'Not Interested'],
            ['all', 'All'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={`chip ${activeTab === k ? 'active' : ''}`}
              onClick={() => { setActiveTab(k); setNiche('All'); }}
            >
              {label} ({counts[k] ?? 0})
            </button>
          ))}
        </div>
        <input
          type="search"
          className="search-input"
          placeholder="Search business name, area, phone, niche..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="chips">
          <button
            type="button"
            className={`chip ${niche === 'All' ? 'active' : ''}`}
            onClick={() => setNiche('All')}
          >
            All Niches
          </button>
          {nicheOptions.slice(0, 14).map(([name, cnt]) => (
            <button
              key={name}
              type="button"
              className={`chip ${niche === name ? 'active' : ''}`}
              onClick={() => setNiche(name)}
            >
              {name} ({cnt})
            </button>
          ))}
        </div>
      </div>

      {visibleLeads.length === 0 ? (
        <div className="empty">
          <h3>No matching leads in {activeTab}</h3>
          <p>{leads.length === 0 ? 'Syncing Google Sheet or click Upload CSV.' : 'Try clearing search or changing niche filter.'}</p>
        </div>
      ) : (
        <div className="leads-grid">
          {visibleLeads.map((lead) => {
            const status = getStatus(lead);
            const isExpanded = expandedId === lead.id;
            const isMenuOpen = menuId === lead.id;
            const waUrl = `https://api.whatsapp.com/send?phone=${encodeURIComponent(lead.waDigits)}&text=${encodeURIComponent(lead.sheetMessage || '')}`;
            const mapUrl =
              lead.mapsLink ||
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.businessName + ' ' + lead.area)}`;

            return (
              <article key={lead.id} className="lead-card">
                <div className="lead-head">
                  <h3>{lead.businessName}</h3>
                  <select
                    className={`status-select ${statusBadgeClass(status)}`}
                    value={status}
                    onChange={(e) => setStatus(lead.id, e.target.value)}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="badges">
                  {lead.source === 'high-ticket' && (
                    <span className="badge badge-ht">High-Ticket</span>
                  )}
                  <span className="badge badge-niche">{lead.niche}</span>
                  {lead.ratingRaw && (
                    <span className="badge badge-rating">★ {lead.ratingRaw}</span>
                  )}
                  <span className="badge badge-web">{lead.websiteStatus}</span>
                </div>

                <div className="lead-meta">
                  {lead.area && <span>{lead.area}</span>}
                  <span>{lead.phone || '+' + lead.waDigits}</span>
                </div>

                {lead.sheetMessage && (
                  <div className="collapsible-wrap">
                    <button
                      type="button"
                      className={`collapse-toggle ${isExpanded ? 'open' : ''}`}
                      onClick={() => setExpandedId(isExpanded ? null : lead.id)}
                    >
                      <span>{isExpanded ? 'Hide message' : 'View full message'}</span>
                      <span className="chevron">▾</span>
                    </button>
                    {isExpanded && (
                      <div className="collapse-body">{lead.sheetMessage}</div>
                    )}
                  </div>
                )}

                <div className="card-actions">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => {
                      if (status === 'To Contact') setStatus(lead.id, 'Sent');
                    }}
                  >
                    {copiedId === lead.id
                      ? '✓ Message Copied'
                      : status === 'To Contact'
                      ? 'Send WhatsApp'
                      : `✓ ${status}`}
                  </a>

                  <div className="menu-wrap" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="btn-dots"
                      aria-label="More actions"
                      onClick={() => setMenuId(isMenuOpen ? null : lead.id)}
                    >
                      ⋮
                    </button>
                    {isMenuOpen && (
                      <div className="dropdown-menu">
                        <a href={`tel:+${lead.waDigits}`} className="dropdown-item" onClick={() => setMenuId(null)}>
                          Call Lead
                        </a>
                        <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="dropdown-item" onClick={() => setMenuId(null)}>
                          Open on Google Maps
                        </a>
                        {lead.sheetMessage && (
                          <button type="button" className="dropdown-item" onClick={() => handleCopy(lead)}>
                            Copy Message
                          </button>
                        )}
                        <div className="dropdown-divider" />
                        <button type="button" className="dropdown-item" onClick={() => { setStatus(lead.id, 'Replied'); setMenuId(null); }}>
                          Mark as Replied
                        </button>
                        <button type="button" className="dropdown-item" onClick={() => { setStatus(lead.id, 'Demo Shared'); setMenuId(null); }}>
                          Mark Demo Shared
                        </button>
                        <button type="button" className="dropdown-item" onClick={() => { setStatus(lead.id, 'Closed'); setMenuId(null); }}>
                          Mark as Closed
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
