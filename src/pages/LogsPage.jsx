import React, { useEffect, useMemo, useState } from 'react';

const PAGE_SIZE = 25;

export default function LogsPage({ logs, leads = [], settings, syncText, syncError, onUploadLogsCsv }) {
  const [filterMode, setFilterMode] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [expandedRow, setExpandedRow] = useState(null);

  const selectedTemplate = settings?.templateName || 'vebbly_cms_offer_v2';

  const buildTemplateForLead = (lead) => {
    const biz = lead?.businessName || 'your business';
    const area = lead?.area || 'your area';
    const rating = lead?.ratingRaw || 'Google Maps';
    if (selectedTemplate === 'new_chat_v1') {
      return `Hi ${biz},\n\nThis is an automated update from *VEBBLY®* (*vebbly.in*).\nWe're following up regarding your inquiry for a dynamic business website.\n\nPlease reply to continue the conversation.`;
    }
    if (selectedTemplate === 'vebbly_cms_offer') {
      return `Hello Sir,\n\nI'm *Sajid* from VEBBLY® *vebbly.in*.\nI saw *${biz}* on Google Maps (${area}) — ${rating} — your website link isn't added yet.\n\nWe build a complete dynamic website at just *₹9,999/- (All-Inclusive)*:\n• 1-Year Domain + Hosting\n• Easy Admin Panel (update anytime)\n• Direct WhatsApp Inquiry Button\n• Ready in 48–72 Hours\n\nShall I send a quick live demo? Reply *DEMO*\n\nRegards,\n*Sajid* | VEBBLY® *vebbly.in*\nsajid@vebbly.in | +91 9967881994`;
    }
    return `Hello Sir,\n\nWe're reaching out from *VEBBLY®* (*vebbly.in*).\nWe noticed *${biz}* on Google Maps (${area}) — ${rating} — your business website link isn't added yet.\n\nWe build a complete dynamic website at just *₹9,999/- (All-Inclusive)*:\n• 1-Year Domain + Hosting\n• Easy Admin Panel (update anytime)\n• Direct WhatsApp Inquiry Button\n• Ready in 48–72 Hours\n\nIf you're looking to get your business website live, tap below and our team will connect with you right away.\n\nRegards,\n*VEBBLY®* | vebbly.in\ninfo@vebbly.in | +91 9967881994\n\n[Button: I am interested]`;
  };

  // Map phone digits -> lead object
  const leadMap = useMemo(() => {
    const m = {};
    leads.forEach((l) => {
      if (l.waDigits) m[l.waDigits] = l;
    });
    return m;
  }, [leads]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      if (filterMode === 'reply' && !l.isReply) return false;
      if (filterMode === 'demo' && !l.isDemo) return false;
      if (filterMode === 'outgoing' && l.isReply) return false;
      const lead = leadMap[l.ph];
      const name = (lead?.businessName || '').toLowerCase();
      if (q && !(l.ph.includes(q) || l.tx.toLowerCase().includes(q) || l.ev.includes(q) || name.includes(q))) {
        return false;
      }
      return true;
    });
  }, [logs, filterMode, search, leadMap]);

  useEffect(() => {
    setPage(1);
    setExpandedRow(null);
  }, [filterMode, search]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageItems = visible.slice(startIdx, startIdx + PAGE_SIZE);

  return (
    <>
      <div className="kpi-strip">
        <div className="kpi">
          <div className="kpi-label">Total Events</div>
          <div className="kpi-val">{logs.length}</div>
          <div className="kpi-sub">All webhook logs</div>
        </div>
        <div className="kpi kpi-purple">
          <div className="kpi-label">Incoming Replies</div>
          <div className="kpi-val">{logs.filter((l) => l.isReply).length}</div>
          <div className="kpi-sub">Client messages</div>
        </div>
        <div className="kpi kpi-amber">
          <div className="kpi-label">Interested / Demo</div>
          <div className="kpi-val">{logs.filter((l) => l.isDemo).length}</div>
          <div className="kpi-sub">Hot replies</div>
        </div>
        <div className="kpi kpi-green">
          <div className="kpi-label">Outgoing Statuses</div>
          <div className="kpi-val">{logs.filter((l) => !l.isReply).length}</div>
          <div className="kpi-sub">Sent / Delivered / Read</div>
        </div>
      </div>

      <div className={`sync-bar ${syncError ? 'error' : ''}`}>
        <span>{syncText}</span>
        <label className="btn btn-outline" style={{ cursor: 'pointer' }}>
          Upload Logs CSV
          <input
            type="file"
            accept=".csv,text/csv"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onUploadLogsCsv(f);
              e.target.value = '';
            }}
          />
        </label>
      </div>

      <div className="toolbar">
        <div className="chips">
          {[
            ['all', 'All Events'],
            ['reply', 'Incoming Replies'],
            ['demo', 'Interested / Demo'],
            ['outgoing', 'Sent to Clients'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={`chip ${filterMode === k ? 'active' : ''}`}
              onClick={() => setFilterMode(k)}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="search-input"
          placeholder="Search business name, phone or message..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {visible.length === 0 ? (
        <div className="empty">
          <h3>No matching events</h3>
          <p>Switch filters or refresh logs once webhook events arrive.</p>
        </div>
      ) : (
        <>
          <div className="lead-card" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--surface-2)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '11px 14px', fontSize: 11, textTransform: 'uppercase', color: 'var(--text-subtle)' }}>Direction / Status</th>
                  <th style={{ padding: '11px 14px', fontSize: 11, textTransform: 'uppercase', color: 'var(--text-subtle)' }}>Client / Number</th>
                  <th style={{ padding: '11px 14px', fontSize: 11, textTransform: 'uppercase', color: 'var(--text-subtle)' }}>Message / Template Content</th>
                  <th style={{ padding: '11px 14px', fontSize: 11, textTransform: 'uppercase', color: 'var(--text-subtle)' }}>Time</th>
                  <th style={{ padding: '11px 14px', fontSize: 11, textTransform: 'uppercase', color: 'var(--text-subtle)' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((l, idx) => {
                  const rowKey = `${safePage}_${idx}`;
                  const lead = leadMap[l.ph];
                  const isOpen = expandedRow === rowKey;
                  const fullContent = l.isReply
                    ? (l.tx || 'Replied')
                    : buildTemplateForLead(lead);
                  const previewLabel = l.isReply
                    ? (l.tx ? l.tx.slice(0, 70) + (l.tx.length > 70 ? '...' : '') : 'Incoming reply')
                    : (lead?.sheetMessage ? `Template sent (${lead.businessName})` : `Status: ${l.ev}`);

                  return (
                    <React.Fragment key={rowKey}>
                      <tr style={{ borderBottom: '1px solid var(--border)', background: l.isDemo ? '#fffbeb' : 'transparent' }}>
                        <td style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                            <span className={`badge ${l.isReply ? 'badge-msg' : 'badge-status'}`}>
                              {l.isReply ? 'INCOMING' : l.ev.toUpperCase()}
                            </span>
                            {l.isDemo && <span className="badge badge-demo">HOT</span>}
                          </div>
                        </td>
                        <td style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>
                          <div style={{ fontWeight: 700, color: 'var(--text)' }}>{lead?.businessName || 'WhatsApp Contact'}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>+{l.ph || 'Unknown'}</div>
                        </td>
                        <td style={{ padding: '11px 14px', maxWidth: 380 }}>
                          <button
                            type="button"
                            onClick={() => setExpandedRow(isOpen ? null : rowKey)}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              padding: 0,
                              cursor: 'pointer',
                              textAlign: 'left',
                              color: 'var(--text-muted)',
                              fontSize: 12.5,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                            }}
                          >
                            <span>{previewLabel}</span>
                            <span style={{ color: 'var(--indigo)', fontWeight: 700, fontSize: 11.5, whiteSpace: 'nowrap' }}>
                              {isOpen ? 'Hide ▴' : 'View ▾'}
                            </span>
                          </button>
                        </td>
                        <td style={{ padding: '11px 14px', fontSize: 11.5, color: 'var(--text-subtle)', whiteSpace: 'nowrap' }}>
                          {l.ts}
                        </td>
                        <td style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>
                          {l.ph && (
                            <a
                              className="btn btn-primary"
                              style={{ padding: '6px 11px', fontSize: 12 }}
                              href={`https://api.whatsapp.com/send?phone=${encodeURIComponent(l.ph)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Reply
                            </a>
                          )}
                        </td>
                      </tr>
                      {isOpen && (
                        <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
                          <td colSpan={5} style={{ padding: '12px 18px' }}>
                            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-subtle)', marginBottom: 6 }}>
                              {l.isReply ? 'Full Incoming Message' : 'Full Outgoing Template Content'}
                            </div>
                            <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', fontSize: 13, lineHeight: 1.55, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                              {fullContent}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginTop: 14, fontSize: 13, color: 'var(--text-muted)' }}>
            <span>
              Showing <strong>{startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, visible.length)}</strong> of <strong>{visible.length}</strong> events
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className="btn btn-outline"
                disabled={safePage <= 1}
                onClick={() => { setPage((p) => Math.max(1, p - 1)); setExpandedRow(null); }}
              >
                ← Prev
              </button>
              <span style={{ fontWeight: 700, padding: '0 6px' }}>
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                className="btn btn-outline"
                disabled={safePage >= totalPages}
                onClick={() => { setPage((p) => Math.min(totalPages, p + 1)); setExpandedRow(null); }}
              >
                Next →
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
