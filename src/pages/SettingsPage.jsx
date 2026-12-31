import React, { useState } from 'react';
import { gvizCsvUrl } from '../utils/csv.js';

export const SETTINGS_KEY = 'vebbly_portal_settings_v1';
export const URLS_KEY = 'vebbly_lead_hub_urls_v1';

export const DEFAULT_SETTINGS = {
  startHour: 10,
  endHour: 18,
  maxPerRun: 10,
  intervalMinutes: 15,
  senderName: 'Sajid',
  brandName: 'VEBBLY® vebbly.in',
  email: 'sajid@vebbly.in',
  phone: '+91 9967881994',
  templateName: 'vebbly_cms_offer',
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function SettingsPage({ settings, setSettings, onSyncAll }) {
  const savedUrls = readJson(URLS_KEY, {});
  const [form, setForm] = useState(settings);
  const [urls, setUrls] = useState({
    highTicket: savedUrls.highTicket || gvizCsvUrl('High-Ticket Leads'),
    earlier: savedUrls.earlier || gvizCsvUrl('Leads'),
    logs: savedUrls.logs || gvizCsvUrl('Webhook Logs'),
  });
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    const cleaned = {
      ...form,
      startHour: Math.max(0, Math.min(23, Number(form.startHour) || 0)),
      endHour: Math.max(1, Math.min(24, Number(form.endHour) || 18)),
      maxPerRun: Math.max(1, Math.min(100, Number(form.maxPerRun) || 10)),
      intervalMinutes: Number(form.intervalMinutes) || 15,
    };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(cleaned));
      localStorage.setItem(URLS_KEY, JSON.stringify(urls));
    } catch {}
    setSettings(cleaned);
    setSavedMsg('Settings saved successfully!');
    if (onSyncAll) onSyncAll();
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleReset = () => {
    const defUrls = {
      highTicket: gvizCsvUrl('High-Ticket Leads'),
      earlier: gvizCsvUrl('Leads'),
      logs: gvizCsvUrl('Webhook Logs'),
    };
    setForm(DEFAULT_SETTINGS);
    setUrls(defUrls);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
      localStorage.setItem(URLS_KEY, JSON.stringify(defUrls));
    } catch {}
    setSettings(DEFAULT_SETTINGS);
    setSavedMsg('Reset to defaults.');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const fmtHour = (h) => {
    const h24 = h % 24;
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:00 ${ampm}`;
  };

  return (
    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 880 }}>
      {savedMsg && (
        <div className="sync-bar" style={{ background: '#dcfce7', borderColor: '#86efac', color: '#166534', fontWeight: 600 }}>
          ✓ {savedMsg}
        </div>
      )}

      <div className="lead-card" style={{ gap: 14 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16 }}>Daily WhatsApp Sending Window (IST)</h3>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-subtle)' }}>
            Apna time set karo kab se kab tak outreach active rehna chahiye. Sidebar status badge automatically update hoga.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600 }}>
            Start Time (IST)
            <select
              className="search-input"
              value={form.startHour}
              onChange={(e) => setForm({ ...form, startHour: Number(e.target.value) })}
            >
              {hours.map((h) => (
                <option key={h} value={h}>{fmtHour(h)}</option>
              ))}
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600 }}>
            End Time (IST)
            <select
              className="search-input"
              value={form.endHour}
              onChange={(e) => setForm({ ...form, endHour: Number(e.target.value) })}
            >
              {Array.from({ length: 24 }, (_, i) => i + 1).map((h) => (
                <option key={h} value={h}>{h === 24 ? '12:00 AM (Midnight)' : fmtHour(h)}</option>
              ))}
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600 }}>
            Max Leads Per Batch
            <input
              type="number"
              min="1"
              max="100"
              className="search-input"
              value={form.maxPerRun}
              onChange={(e) => setForm({ ...form, maxPerRun: e.target.value })}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600 }}>
            Trigger Interval (Minutes)
            <select
              className="search-input"
              value={form.intervalMinutes ?? 15}
              onChange={(e) => setForm({ ...form, intervalMinutes: Number(e.target.value) })}
            >
              <option value={5}>Every 5 minutes</option>
              <option value={10}>Every 10 minutes</option>
              <option value={15}>Every 15 minutes</option>
              <option value={30}>Every 30 minutes</option>
              <option value={60}>Every 60 minutes (1 hour)</option>
            </select>
          </label>
        </div>
      </div>

      <div className="lead-card" style={{ gap: 14 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16 }}>Branding &amp; Meta Template Info</h3>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-subtle)' }}>
            Apna naam, email, phone aur Meta template name update karne ke liye.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600 }}>
            Sender Name
            <input className="search-input" value={form.senderName} onChange={(e) => setForm({ ...form, senderName: e.target.value })} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600 }}>
            Brand Name
            <input className="search-input" value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600 }}>
            Email ID
            <input className="search-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600 }}>
            Phone / WhatsApp
            <input className="search-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600 }}>
            Meta Template Name
            <input className="search-input" value={form.templateName} onChange={(e) => setForm({ ...form, templateName: e.target.value })} />
          </label>
        </div>
      </div>

      <div className="lead-card" style={{ gap: 14 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16 }}>Google Sheet CSV URLs</h3>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-subtle)' }}>
            Published CSV URLs yahan se kabhi bhi update kar sakte ho (saved in browser localStorage).
          </p>
        </div>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600 }}>
          High-Ticket Leads CSV URL
          <input className="search-input" style={{ maxWidth: '100%' }} value={urls.highTicket} onChange={(e) => setUrls({ ...urls, highTicket: e.target.value })} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600 }}>
          Earlier Leads CSV URL
          <input className="search-input" style={{ maxWidth: '100%' }} value={urls.earlier} onChange={(e) => setUrls({ ...urls, earlier: e.target.value })} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600 }}>
          Webhook Logs CSV URL
          <input className="search-input" style={{ maxWidth: '100%' }} value={urls.logs} onChange={(e) => setUrls({ ...urls, logs: e.target.value })} />
        </label>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button type="submit" className="btn btn-primary" style={{ padding: '10px 20px', fontSize: 13.5 }}>
          Save Settings &amp; Sync
        </button>
        <button type="button" className="btn btn-outline" onClick={handleReset}>
          Reset to Defaults
        </button>
      </div>
    </form>
  );
}
