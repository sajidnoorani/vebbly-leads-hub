import React from 'react';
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
  const total = leads.length;
  const toContact = leads.filter((l) => getStatus(l) === 'To Contact').length;
  const sent = leads.filter((l) => getStatus(l) === 'Sent').length;
  const active = leads.filter((l) =>
    ['Replied', 'Demo Shared', 'Closed'].includes(getStatus(l))
  ).length;
  const donePct = total > 0 ? Math.round(((sent + active) / total) * 100) : 0;

  return (
    <>
      <div className="kpi-strip">
        <div className="kpi">
          <div className="kpi-label">Total Leads</div>
          <div className="kpi-val">{total}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-subtle)', marginTop: 2 }}>
            Showing {visibleLeads.length} in this tab
          </div>
        </div>
        <div className="kpi kpi-amber">
          <div className="kpi-label">Pending (Baaki Hai)</div>
          <div className="kpi-val">{toContact}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-subtle)', marginTop: 2 }}>
            To Contact
          </div>
        </div>
        <div className="kpi kpi-green">
          <div className="kpi-label">WhatsApp Sent</div>
          <div className="kpi-val">{sent}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-subtle)', marginTop: 2 }}>
            {donePct}% outreach completed
          </div>
        </div>
        <div className="kpi kpi-purple">
          <div className="kpi-label">Replied / Demo / Closed</div>
          <div className="kpi-val">{active}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-subtle)', marginTop: 2 }}>
            Hot &amp; active leads
          </div>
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

      <div className="toolbar">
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
                  {lead.area && <span>📍 {lead.area}</span>}
                  <span>📞 {lead.phone || '+' + lead.waDigits}</span>
                </div>

                {lead.sheetMessage && <div className="msg-preview">{lead.sheetMessage}</div>}

                <div className="card-actions">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    onClick={() => {
                      if (status === 'To Contact') setStatus(lead.id, 'Sent');
                    }}
                  >
                    {status === 'To Contact' ? 'Send WhatsApp' : `✓ ${status}`}
                  </a>
                  <a href={`tel:+${lead.waDigits}`} className="btn btn-outline">
                    Call
                  </a>
                  <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                    Map
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
