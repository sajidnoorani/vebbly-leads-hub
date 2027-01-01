import React, { useMemo, useState } from 'react';

export default function LogsPage({ logs, leads = [], syncText, syncError, onUploadLogsCsv }) {
  const [filterMode, setFilterMode] = useState('all');
  const [search, setSearch] = useState('');

  // Map phone digits -> lead name & message preview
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
        <div className="lead-card" style={{ padding: 0, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--surface-2)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '11px 14px', fontSize: 11, textTransform: 'uppercase', color: 'var(--text-subtle)' }}>Direction / Status</th>
                <th style={{ padding: '11px 14px', fontSize: 11, textTransform: 'uppercase', color: 'var(--text-subtle)' }}>Client / Number</th>
                <th style={{ padding: '11px 14px', fontSize: 11, textTransform: 'uppercase', color: 'var(--text-subtle)' }}>Message / Event Details</th>
                <th style={{ padding: '11px 14px', fontSize: 11, textTransform: 'uppercase', color: 'var(--text-subtle)' }}>Time</th>
                <th style={{ padding: '11px 14px', fontSize: 11, textTransform: 'uppercase', color: 'var(--text-subtle)' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((l, idx) => {
                const lead = leadMap[l.ph];
                const bodyText = l.isReply
                  ? (l.tx || 'Replied')
                  : (lead?.sheetMessage ? `Template sent: ${lead.businessName}` : `Status update: ${l.ev}`);

                return (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border)', background: l.isDemo ? '#fffbeb' : 'transparent' }}>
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
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                        {bodyText}
                      </div>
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
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
