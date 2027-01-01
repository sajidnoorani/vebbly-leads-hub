import React, { useMemo, useState } from 'react';

function parseLogDate(ts) {
  if (!ts) return null;
  const d = new Date(ts);
  if (!isNaN(d.getTime())) return d;
  // Handle DD/MM/YYYY fallback
  const m = String(ts).match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/);
  if (m) {
    const yr = m[3].length === 2 ? '20' + m[3] : m[3];
    const d2 = new Date(`${yr}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`);
    if (!isNaN(d2.getTime())) return d2;
  }
  return null;
}

function toDayKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function ReportPage({ leads, logs, getStatus, onExportCsv }) {
  const [range, setRange] = useState('all'); // 'all' | 'today' | 'week' | 'month' | 'custom'
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const filteredLogs = useMemo(() => {
    if (range === 'all') return logs;
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let start = null;
    let end = null;
    if (range === 'today') {
      start = todayStart;
      end = new Date(todayStart.getTime() + 86400000);
    } else if (range === 'week') {
      start = new Date(todayStart.getTime() - 6 * 86400000);
      end = new Date(todayStart.getTime() + 86400000);
    } else if (range === 'month') {
      start = new Date(todayStart.getTime() - 29 * 86400000);
      end = new Date(todayStart.getTime() + 86400000);
    } else if (range === 'custom') {
      if (fromDate) start = new Date(fromDate + 'T00:00:00');
      if (toDate) end = new Date(toDate + 'T23:59:59');
    }
    return logs.filter((l) => {
      const d = parseLogDate(l.ts);
      if (!d) return false;
      if (start && d < start) return false;
      if (end && d > end) return false;
      return true;
    });
  }, [logs, range, fromDate, toDate]);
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
    const counts = { total: filteredLogs.length, sent: 0, delivered: 0, read: 0, failed: 0, replies: 0, demos: 0 };
    filteredLogs.forEach((l) => {
      if (l.isReply) counts.replies++;
      if (l.isDemo) counts.demos++;
      if (l.ev === 'sent') counts.sent++;
      if (l.ev === 'delivered') counts.delivered++;
      if (l.ev === 'read') counts.read++;
      if (l.ev === 'failed') counts.failed++;
    });
    return counts;
  }, [filteredLogs]);

  const dailyBreakdown = useMemo(() => {
    const map = {};
    filteredLogs.forEach((l) => {
      const d = parseLogDate(l.ts);
      if (!d) return;
      const key = toDayKey(d);
      if (!map[key]) {
        map[key] = { date: key, total: 0, sent: 0, delivered: 0, read: 0, failed: 0, replies: 0, demos: 0 };
      }
      map[key].total++;
      if (l.isReply) map[key].replies++;
      if (l.isDemo) map[key].demos++;
      if (l.ev === 'sent') map[key].sent++;
      if (l.ev === 'delivered') map[key].delivered++;
      if (l.ev === 'read') map[key].read++;
      if (l.ev === 'failed') map[key].failed++;
    });
    return Object.values(map).sort((a, b) => b.date.localeCompare(a.date));
  }, [filteredLogs]);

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

      {/* Date Range Filter (Daily / Weekly / Monthly / Custom) */}
      <div className="toolbar no-print" style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="chips">
          {[
            ['all', 'All Time'],
            ['today', 'Today (Daily)'],
            ['week', 'Last 7 Days (Weekly)'],
            ['month', 'Last 30 Days (Monthly)'],
            ['custom', 'Custom Date'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={`chip ${range === k ? 'active' : ''}`}
              onClick={() => setRange(k)}
            >
              {label}
            </button>
          ))}
        </div>
        {range === 'custom' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 12.5 }}>
            <input type="date" className="search-input" style={{ width: 'auto' }} value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
            <span>to</span>
            <input type="date" className="search-input" style={{ width: 'auto' }} value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>
        )}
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

      {/* Date-Wise Breakdown */}
      <div className="lead-card" style={{ gap: 10, overflowX: 'auto' }}>
        <h3 style={{ margin: 0, fontSize: 15 }}>Date-Wise Activity Breakdown ({dailyBreakdown.length} days)</h3>
        {dailyBreakdown.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-subtle)' }}>No webhook log events found for this date range.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--surface-2)', textAlign: 'left' }}>
                <th style={{ padding: '9px 12px' }}>Date</th>
                <th style={{ padding: '9px 12px' }}>Total</th>
                <th style={{ padding: '9px 12px' }}>Sent</th>
                <th style={{ padding: '9px 12px' }}>Delivered</th>
                <th style={{ padding: '9px 12px' }}>Read</th>
                <th style={{ padding: '9px 12px' }}>Failed</th>
                <th style={{ padding: '9px 12px' }}>Replies</th>
                <th style={{ padding: '9px 12px' }}>Demo / Hot</th>
              </tr>
            </thead>
            <tbody>
              {dailyBreakdown.map((d) => (
                <tr key={d.date} style={{ borderTop: '1px solid var(--border)' }}>
                  <td style={{ padding: '9px 12px', fontWeight: 700 }}>{d.date}</td>
                  <td style={{ padding: '9px 12px' }}>{d.total}</td>
                  <td style={{ padding: '9px 12px' }}>{d.sent}</td>
                  <td style={{ padding: '9px 12px', color: '#166534', fontWeight: 600 }}>{d.delivered}</td>
                  <td style={{ padding: '9px 12px', color: '#1e40af', fontWeight: 600 }}>{d.read}</td>
                  <td style={{ padding: '9px 12px', color: '#991b1b' }}>{d.failed}</td>
                  <td style={{ padding: '9px 12px', color: '#6b21a8', fontWeight: 700 }}>{d.replies}</td>
                  <td style={{ padding: '9px 12px', color: '#92400e', fontWeight: 700 }}>{d.demos}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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
