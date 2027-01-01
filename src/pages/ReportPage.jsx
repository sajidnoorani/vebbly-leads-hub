import React, { useMemo } from 'react';

export default function ReportPage({ leads, logs, getStatus, onExportCsv }) {
  const summary = useMemo(() => {
    const s = {
      total: leads.length,
      pending: 0,
      sent: 0,
      replied: 0,
      demo: 0,
      closed: 0,
      notInt: 0,
    };
    leads.forEach((l) => {
      const st = getStatus(l);
      if (st === 'Sent') s.sent++;
      else if (st === 'Replied') s.replied++;
      else if (st === 'Demo Shared') s.demo++;
      else if (st === 'Closed') s.closed++;
      else if (st === 'Not Interested') s.notInt++;
      else s.pending++;
    });
    const touched = s.sent + s.replied + s.demo + s.closed + s.notInt;
    const active = s.replied + s.demo + s.closed;
    return {
      ...s,
      touched,
      active,
      touchedPct: s.total > 0 ? ((touched / s.total) * 100).toFixed(1) : '0.0',
      replyRate: touched > 0 ? ((active / touched) * 100).toFixed(1) : '0.0',
    };
  }, [leads, getStatus]);

  const bySource = useMemo(() => {
    const groups = {
      'high-ticket': { label: 'High-Ticket Leads', total: 0, pending: 0, sent: 0, active: 0, closed: 0 },
      earlier: { label: 'Earlier Leads', total: 0, pending: 0, sent: 0, active: 0, closed: 0 },
    };
    leads.forEach((l) => {
      const g = groups[l.source] || groups.earlier;
      const st = getStatus(l);
      g.total++;
      if (st === 'To Contact') g.pending++;
      else if (st === 'Sent') g.sent++;
      else if (st === 'Closed') { g.active++; g.closed++; }
      else if (st === 'Replied' || st === 'Demo Shared') g.active++;
    });
    return Object.values(groups);
  }, [leads, getStatus]);

  const byNiche = useMemo(() => {
    const map = {};
    leads.forEach((l) => {
      if (!map[l.niche]) {
        map[l.niche] = { niche: l.niche, total: 0, pending: 0, sent: 0, active: 0 };
      }
      const st = getStatus(l);
      map[l.niche].total++;
      if (st === 'To Contact') map[l.niche].pending++;
      else if (st === 'Sent') map[l.niche].sent++;
      else if (['Replied', 'Demo Shared', 'Closed'].includes(st)) map[l.niche].active++;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [leads, getStatus]);

  const logStats = useMemo(() => {
    const counts = { total: logs.length, sent: 0, delivered: 0, read: 0, failed: 0, replies: 0, demos: 0 };
    logs.forEach((l) => {
      if (l.isReply) counts.replies++;
      if (l.isDemo) counts.demos++;
      if (l.ev === 'sent') counts.sent++;
      if (l.ev === 'delivered') counts.delivered++;
      if (l.ev === 'read') counts.read++;
      if (l.ev === 'failed') counts.failed++;
    });
    return counts;
  }, [logs]);

  const generatedAt = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sync-bar">
        <div>
          <strong>VEBBLY® Lead Outreach — Detailed Report</strong>
          <div style={{ fontSize: 12, color: 'var(--text-subtle)' }}>Generated: {generatedAt} IST</div>
        </div>
        <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" onClick={onExportCsv}>
            Export CSV
          </button>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Executive KPIs */}
      <div className="kpi-strip">
        <div className="kpi">
          <div className="kpi-label">Total Leads</div>
          <div className="kpi-val">{summary.total}</div>
          <div className="kpi-sub">{summary.touchedPct}% touched</div>
        </div>
        <div className="kpi kpi-amber">
          <div className="kpi-label">Pending (To Contact)</div>
          <div className="kpi-val">{summary.pending}</div>
          <div className="kpi-sub">Remaining outreach</div>
        </div>
        <div className="kpi kpi-green">
          <div className="kpi-label">WhatsApp Sent</div>
          <div className="kpi-val">{summary.sent}</div>
          <div className="kpi-sub">Delivered / contacted</div>
        </div>
        <div className="kpi kpi-purple">
          <div className="kpi-label">Active (Reply / Demo / Closed)</div>
          <div className="kpi-val">{summary.active}</div>
          <div className="kpi-sub">{summary.replyRate}% response rate</div>
        </div>
      </div>

      {/* Source Breakdown */}
      <div className="lead-card" style={{ gap: 10, overflowX: 'auto' }}>
        <h3 style={{ margin: 0, fontSize: 15 }}>Lead Source Summary</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'var(--surface-2)', textAlign: 'left' }}>
              <th style={{ padding: '10px 12px' }}>Source Tab</th>
              <th style={{ padding: '10px 12px' }}>Total</th>
              <th style={{ padding: '10px 12px' }}>Pending</th>
              <th style={{ padding: '10px 12px' }}>Sent</th>
              <th style={{ padding: '10px 12px' }}>Replied / Demo / Closed</th>
              <th style={{ padding: '10px 12px' }}>Closed Won</th>
            </tr>
          </thead>
          <tbody>
            {bySource.map((r) => (
              <tr key={r.label} style={{ borderTop: '1px solid var(--border)' }}>
                <td style={{ padding: '10px 12px', fontWeight: 600 }}>{r.label}</td>
                <td style={{ padding: '10px 12px' }}>{r.total}</td>
                <td style={{ padding: '10px 12px' }}>{r.pending}</td>
                <td style={{ padding: '10px 12px' }}>{r.sent}</td>
                <td style={{ padding: '10px 12px', color: '#6b21a8', fontWeight: 600 }}>{r.active}</td>
                <td style={{ padding: '10px 12px', color: '#1e40af', fontWeight: 700 }}>{r.closed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Webhook Delivery Summary */}
      <div className="lead-card" style={{ gap: 10 }}>
        <h3 style={{ margin: 0, fontSize: 15 }}>WhatsApp Webhook Event Summary</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 }}>
          {[
            ['Total Logs', logStats.total],
            ['Sent Events', logStats.sent],
            ['Delivered', logStats.delivered],
            ['Read', logStats.read],
            ['Failed', logStats.failed],
            ['Replies', logStats.replies],
            ['Demo Requests', logStats.demos],
          ].map(([label, val]) => (
            <div key={label} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-subtle)' }}>{label}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>{val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Niche-Wise Table */}
      <div className="lead-card" style={{ gap: 10, overflowX: 'auto' }}>
        <h3 style={{ margin: 0, fontSize: 15 }}>Niche-Wise Performance ({byNiche.length} categories)</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'var(--surface-2)', textAlign: 'left' }}>
              <th style={{ padding: '9px 12px' }}>Niche / Category</th>
              <th style={{ padding: '9px 12px' }}>Total</th>
              <th style={{ padding: '9px 12px' }}>Pending</th>
              <th style={{ padding: '9px 12px' }}>Sent</th>
              <th style={{ padding: '9px 12px' }}>Active</th>
              <th style={{ padding: '9px 12px' }}>% Done</th>
            </tr>
          </thead>
          <tbody>
            {byNiche.map((n) => {
              const pct = n.total > 0 ? Math.round(((n.sent + n.active) / n.total) * 100) : 0;
              return (
                <tr key={n.niche} style={{ borderTop: '1px solid var(--border)' }}>
                  <td style={{ padding: '9px 12px', fontWeight: 600 }}>{n.niche}</td>
                  <td style={{ padding: '9px 12px' }}>{n.total}</td>
                  <td style={{ padding: '9px 12px' }}>{n.pending}</td>
                  <td style={{ padding: '9px 12px' }}>{n.sent}</td>
                  <td style={{ padding: '9px 12px', fontWeight: 600, color: '#6b21a8' }}>{n.active}</td>
                  <td style={{ padding: '9px 12px', fontWeight: 600 }}>{pct}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
