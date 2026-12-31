import React, { useMemo } from 'react';

export default function DashboardPage({
  leads,
  logs,
  getStatus,
  counts,
  onOpenTab,
  onOpenLogs,
}) {
  const total = leads.length;
  const sent = counts.sent || 0;
  const pending = (counts['high-ticket'] || 0) + (counts.earlier || 0);
  const replied = counts.replied || 0;
  const demoShared = counts['demo-shared'] || 0;
  const closed = counts.closed || 0;
  const notInt = counts['not-interested'] || 0;
  const active = replied + demoShared + closed;
  const donePct = total > 0 ? Math.round(((sent + active + notInt) / total) * 100) : 0;

  const topNiches = useMemo(() => {
    const map = {};
    leads.forEach((l) => {
      map[l.niche] = (map[l.niche] || 0) + 1;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [leads]);

  const recentReplies = useMemo(
    () => logs.filter((l) => l.isReply).slice(0, 5),
    [logs]
  );

  const pipelineRows = [
    { key: 'high-ticket', label: 'High-Ticket Pending', value: counts['high-ticket'] || 0, color: '#f59e0b' },
    { key: 'earlier', label: 'Earlier Pending', value: counts.earlier || 0, color: '#fb923c' },
    { key: 'sent', label: 'WhatsApp Sent', value: sent, color: '#16a34a' },
    { key: 'replied', label: 'Replied', value: replied, color: '#7c3aed' },
    { key: 'demo-shared', label: 'Demo Shared', value: demoShared, color: '#eab308' },
    { key: 'closed', label: 'Closed Won', value: closed, color: '#2563eb' },
    { key: 'not-interested', label: 'Not Interested', value: notInt, color: '#64748b' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="kpi-strip">
        <div className="kpi">
          <div className="kpi-label">Total Leads</div>
          <div className="kpi-val">{total}</div>
          <div className="kpi-sub">Synced from Google Sheet</div>
        </div>
        <div className="kpi kpi-amber">
          <div className="kpi-label">Pending (Baaki Hai)</div>
          <div className="kpi-val">{pending}</div>
          <div className="kpi-sub">Waiting for outreach</div>
        </div>
        <div className="kpi kpi-green">
          <div className="kpi-label">WhatsApp Sent</div>
          <div className="kpi-val">{sent}</div>
          <div className="kpi-sub">{donePct}% pipeline touched</div>
        </div>
        <div className="kpi kpi-purple">
          <div className="kpi-label">Replied / Demo / Closed</div>
          <div className="kpi-val">{active}</div>
          <div className="kpi-sub">Hot &amp; active leads</div>
        </div>
      </div>

      {/* Outreach Progress Bar */}
      <div className="lead-card" style={{ gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: 15 }}>Overall Outreach Progress</h3>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>{donePct}% Completed</span>
        </div>
        <div style={{ width: '100%', height: 10, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
          <div
            style={{
              width: `${donePct}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #16a34a, #22c55e)',
              borderRadius: 999,
              transition: 'width 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        {/* Pipeline Breakdown */}
        <div className="lead-card" style={{ gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 15 }}>Pipeline Breakdown</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {pipelineRows.map((row) => {
              const pct = total > 0 ? Math.round((row.value / total) * 100) : 0;
              return (
                <button
                  key={row.key}
                  type="button"
                  onClick={() => onOpenTab(row.key)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    padding: 0,
                    cursor: 'pointer',
                    textAlign: 'left',
                    width: '100%',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
                    <span style={{ color: 'var(--text)' }}>{row.label}</span>
                    <span style={{ color: 'var(--text-subtle)' }}>{row.value} ({pct}%)</span>
                  </div>
                  <div style={{ height: 7, borderRadius: 999, background: '#eef2f7', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: row.color, borderRadius: 999 }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Top Niches */}
        <div className="lead-card" style={{ gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 15 }}>Top Niches</h3>
          {topNiches.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-subtle)' }}>No leads loaded yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {topNiches.map(([name, cnt]) => {
                const max = topNiches[0][1] || 1;
                const pct = Math.round((cnt / max) * 100);
                return (
                  <div key={name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
                      <span>{name}</span>
                      <span style={{ color: 'var(--text-subtle)' }}>{cnt} leads</span>
                    </div>
                    <div style={{ height: 7, borderRadius: 999, background: '#eef2f7', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #4f46e5, #818cf8)', borderRadius: 999 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Incoming Replies */}
      <div className="lead-card" style={{ gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: 15 }}>Recent Incoming Replies</h3>
          <button type="button" className="btn btn-outline" onClick={onOpenLogs}>
            View All Logs →
          </button>
        </div>
        {recentReplies.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-subtle)' }}>
            No incoming replies synced yet. Click <strong>View All Logs</strong> to check or upload Webhook Logs CSV.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recentReplies.map((r, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>+{r.ph} <span style={{ fontWeight: 400, color: 'var(--text-subtle)', fontSize: 11.5 }}>· {r.ts}</span></div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{r.tx}</div>
                </div>
                <a
                  href={`https://api.whatsapp.com/send?phone=${encodeURIComponent(r.ph)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Reply
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
