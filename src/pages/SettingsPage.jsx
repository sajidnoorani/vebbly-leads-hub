import React, { useState } from 'react';
import { gvizCsvUrl } from '../utils/csv.js';

export const SETTINGS_KEY = 'vebbly_portal_settings_v1';
export const URLS_KEY = 'vebbly_lead_hub_urls_v1';

export const DEFAULT_SETTINGS = {
  sendingEnabled: true,
  startHour: 10,
  endHour: 18,
  maxPerRun: 10,
  intervalMinutes: 15,
  senderName: 'VEBBLY®',
  brandName: 'VEBBLY® vebbly.in',
  email: 'info@vebbly.in',
  phone: '+91 9967881994',
  templateName: 'vebbly_cms_offer_v2',
  templateButton: 'I am interested',
  templateFooter: 'Reply STOP to opt out · VEBBLY® (vebbly.in)',
};

const TEMPLATE_PRESETS = {
  vebbly_cms_offer_v2: {
    button: 'I am interested',
    footer: 'Reply STOP to opt out · VEBBLY® (vebbly.in)',
    body: `Hello Sir,

We're reaching out from *VEBBLY®* (*vebbly.in*).
We noticed *{{1}}* on Google Maps ({{2}}) — {{3}} — your business website link isn't added yet.

We build a complete dynamic website at just *₹9,999/- (All-Inclusive)*:
• 1-Year Domain + Hosting
• Easy Admin Panel (update anytime)
• Direct WhatsApp Inquiry Button
• Ready in 48–72 Hours

If you're looking to get your business website live, tap below and our team will connect with you right away.

Regards,
*VEBBLY®* | vebbly.in
info@vebbly.in | +91 9967881994`,
  },
  vebbly_cms_offer: {
    button: 'Send DEMO',
    footer: 'Reply STOP to opt out · VEBBLY® (vebbly.in)',
    body: `Hello Sir,

I'm *Sajid* from VEBBLY® *vebbly.in*.
I saw *{{1}}* on Google Maps ({{2}}) — {{3}} — your website link isn't added yet.

We build a complete dynamic website at just *₹9,999/- (All-Inclusive)*:
• 1-Year Domain + Hosting
• Easy Admin Panel (update anytime)
• Direct WhatsApp Inquiry Button
• Ready in 48–72 Hours

Shall I send a quick live demo? Reply *DEMO*

Regards,
*Sajid* | VEBBLY® *vebbly.in*
sajid@vebbly.in | +91 9967881994`,
  },
  new_chat_v1: {
    button: '',
    footer: '',
    body: `Hi {{1}},

This is an automated update from *VEBBLY®* (*vebbly.in*).
We're following up regarding your inquiry for a dynamic business website.

Please reply to continue the conversation.`,
  },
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
  const [form, setForm] = useState({ ...DEFAULT_SETTINGS, ...settings });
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

  const activeTpl = TEMPLATE_PRESETS[form.templateName] || TEMPLATE_PRESETS.vebbly_cms_offer_v2;

  return (
    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {savedMsg && (
        <div className="sync-bar" style={{ background: '#dcfce7', borderColor: '#86efac', color: '#166534', fontWeight: 600 }}>
          ✓ {savedMsg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="lead-card" style={{ gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 15.5 }}>Auto-Sending Control</h3>
                <p style={{ margin: '3px 0 0', fontSize: 12.5, color: 'var(--text-subtle)' }}>
                  Pause or resume WhatsApp outreach anytime.
                </p>
              </div>
              <button
                type="button"
                className={form.sendingEnabled !== false ? 'btn btn-primary' : 'btn btn-outline'}
                style={form.sendingEnabled === false ? { background: '#fee2e2', color: '#991b1b', borderColor: '#fca5a5' } : undefined}
                onClick={() => setForm({ ...form, sendingEnabled: form.sendingEnabled === false ? true : false })}
              >
                {form.sendingEnabled !== false ? '● Sending Active' : '❚❚ Sending Paused'}
              </button>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-subtle)' }}>
              Time window, max leads per batch &amp; trigger interval.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 600 }}>
                Start Time (IST)
                <select className="search-input" value={form.startHour} onChange={(e) => setForm({ ...form, startHour: Number(e.target.value) })}>
                  {hours.map((h) => <option key={h} value={h}>{fmtHour(h)}</option>)}
                </select>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 600 }}>
                End Time (IST)
                <select className="search-input" value={form.endHour} onChange={(e) => setForm({ ...form, endHour: Number(e.target.value) })}>
                  {Array.from({ length: 24 }, (_, i) => i + 1).map((h) => (
                    <option key={h} value={h}>{h === 24 ? '12:00 AM' : fmtHour(h)}</option>
                  ))}
                </select>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 600 }}>
                Max Leads / Batch
                <input type="number" min="1" max="100" className="search-input" value={form.maxPerRun} onChange={(e) => setForm({ ...form, maxPerRun: e.target.value })} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 600 }}>
                Trigger Interval
                <select className="search-input" value={form.intervalMinutes ?? 15} onChange={(e) => setForm({ ...form, intervalMinutes: Number(e.target.value) })}>
                  <option value={5}>Every 5 min</option>
                  <option value={10}>Every 10 min</option>
                  <option value={15}>Every 15 min</option>
                  <option value={30}>Every 30 min</option>
                  <option value={60}>Every 60 min</option>
                </select>
              </label>
            </div>
          </div>

          <div className="lead-card" style={{ gap: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 15.5 }}>Meta Message Template</h3>
              <p style={{ margin: '3px 0 0', fontSize: 12.5, color: 'var(--text-subtle)' }}>
                Select an approved Meta template to preview its exact content.
              </p>
            </div>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 600 }}>
              Select Template
              <select className="search-input" style={{ maxWidth: '100%' }} value={form.templateName} onChange={(e) => setForm({ ...form, templateName: e.target.value })}>
                <option value="vebbly_cms_offer_v2">vebbly_cms_offer_v2 (Direct + "I am interested")</option>
                <option value="vebbly_cms_offer">vebbly_cms_offer (Demo offer)</option>
                <option value="new_chat_v1">new_chat_v1 (Utility / Follow-up)</option>
              </select>
            </label>
          </div>
        </div>

        {/* Live WhatsApp Template Preview */}
        <div className="lead-card" style={{ gap: 12, background: '#e5ddd5', borderColor: '#d1c7b7' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 13.5, color: '#0f172a' }}>Actual Template Content</strong>
            <span className="badge" style={{ background: '#fff', color: '#166534' }}>{form.templateName}</span>
          </div>
          <div style={{ background: '#dcf8c6', borderRadius: 12, padding: '12px 14px', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}>
            <div style={{ fontSize: 13, lineHeight: 1.5, whiteSpace: 'pre-wrap', color: '#111827' }}>
              {activeTpl.body}
            </div>
            {activeTpl.footer && (
              <div style={{ marginTop: 8, fontSize: 11, color: '#64748b' }}>{activeTpl.footer}</div>
            )}
            {activeTpl.button && (
              <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid rgba(0,0,0,0.08)', textAlign: 'center', fontWeight: 700, fontSize: 13, color: '#0284c7' }}>
                ↩ {activeTpl.button}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Google Sheet CSV URLs */}
      <div className="lead-card" style={{ gap: 10 }}>
        <h3 style={{ margin: 0, fontSize: 15.5 }}>Google Sheet CSV URLs</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 600 }}>
            High-Ticket Leads CSV URL
            <input className="search-input" style={{ maxWidth: '100%' }} value={urls.highTicket} onChange={(e) => setUrls({ ...urls, highTicket: e.target.value })} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 600 }}>
            Earlier Leads CSV URL
            <input className="search-input" style={{ maxWidth: '100%' }} value={urls.earlier} onChange={(e) => setUrls({ ...urls, earlier: e.target.value })} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 600 }}>
            Webhook Logs CSV URL
            <input className="search-input" style={{ maxWidth: '100%' }} value={urls.logs} onChange={(e) => setUrls({ ...urls, logs: e.target.value })} />
          </label>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button type="submit" className="btn btn-primary" style={{ padding: '10px 22px', fontSize: 13.5 }}>
          Save Settings &amp; Sync
        </button>
        <button type="button" className="btn btn-outline" onClick={handleReset}>
          Reset to Defaults
        </button>
      </div>
    </form>
  );
}
