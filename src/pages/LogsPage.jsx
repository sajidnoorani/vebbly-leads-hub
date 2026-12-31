import React, { useMemo, useState } from 'react';

export default function LogsPage({ logs, syncText, syncError, onUploadLogsCsv }) {
  const [filterMode, setFilterMode] = useState('all');
  const [search, setSearch] = useState('');

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      if (filterMode === 'reply' && !l.isReply) return false;
      if (filterMode === 'demo' && !l.isDemo) return false;
      if (filterMode === 'status' && l.isReply) return false;
      if (q && !(l.ph.includes(q) || l.tx.toLowerCase().includes(q) || l.ev.includes(q))) {
        return false;
      }
      return true;
    });
  }, [logs, filterMode, search]);

  return (
    <>
      <div className="kpi-strip">
        <div className="kpi">
          <div className="kpi-label">Total Events</div>
          <div className="kpi-val">{logs.length}</div>
        </div>
        <div className="kpi kpi-purple">
          <div className="kpi-label">Incoming Replies</div>
          <div className="kpi-val">{logs.filter((l) => l.isReply).length}</div>
        </div>
        <div className="kpi kpi-amber">
          <div className="kpi-label">Demo Requests</div>
          <div className="kpi-val">{logs.filter((l) => l.isDemo).length}</div>
        </div>
        <div className="kpi kpi-green">
          <div className="kpi-label">Status Updates</div>
          <div className="kpi-val">{logs.filter((l) => !l.isReply).length}</div>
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
            ['demo', 'Demo Requests'],
            ['status', 'Status Logs'],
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
          placeholder="Search phone or message..."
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
        <div className="logs-grid">
          {visible.map((l, idx) => (
            <article key={idx} className={`log-card ${l.isDemo ? 'is-demo' : ''}`}>
              <div className="log-head">
                <span className="phone">{l.ph ? `+${l.ph}` : 'Unknown'}</span>
                <span className="time">{l.ts}</span>
              </div>
              <div className="badges">
                {l.isDemo && <span className="badge badge-demo">Demo / Interested</span>}
                <span className={`badge ${l.isReply ? 'badge-msg' : 'badge-status'}`}>{l.ev}</span>
              </div>
              {l.tx && <div className="msg-body">{l.tx}</div>}
              {l.ph && (
                <div className="card-actions">
                  <a
                    className="btn btn-primary"
                    href={`https://api.whatsapp.com/send?phone=${encodeURIComponent(l.ph)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Reply on WhatsApp
                  </a>
                  <a className="btn btn-outline" href={`tel:+${l.ph}`}>
                    Call
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
