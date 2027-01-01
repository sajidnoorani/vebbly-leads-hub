import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Layout from './components/Layout.jsx';
import LoginScreen from './components/LoginScreen.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import LeadsPage from './pages/LeadsPage.jsx';
import LogsPage from './pages/LogsPage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import SettingsPage, { DEFAULT_SETTINGS, SETTINGS_KEY, URLS_KEY } from './pages/SettingsPage.jsx';
import { gvizCsvUrl, rowsToLeads, rowsToLogs } from './utils/csv.js';

const STATE_KEY = 'vebbly_lead_hub_state_v1';
const CACHE_KEY = 'vebbly_lead_hub_cache_v1';
const AUTH_KEY = 'vebbly_auth_session_v1';

function isAuthed() {
  try {
    return localStorage.getItem(AUTH_KEY) === '1' || sessionStorage.getItem(AUTH_KEY) === '1';
  } catch {
    return false;
  }
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function readStatuses() {
  return readJson(STATE_KEY, {});
}

export default function App() {
  const [authed, setAuthed] = useState(isAuthed);
  const [activePage, setActivePage] = useState('dashboard');
  const [activeTab, setActiveTab] = useState('high-ticket');
  const [leads, setLeads] = useState(() => readJson(CACHE_KEY, []));
  const [logs, setLogs] = useState([]);
  const [leadState, setLeadState] = useState(readStatuses);
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...readJson(SETTINGS_KEY, {}) }));
  const [search, setSearch] = useState('');
  const [niche, setNiche] = useState('All');
  const [syncText, setSyncText] = useState('Connecting to Google Sheet...');
  const [syncError, setSyncError] = useState(false);
  const [logSyncText, setLogSyncText] = useState('Connecting to "Webhook Logs"...');
  const [logSyncError, setLogSyncError] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);

  const getStatus = useCallback(
    (lead) => leadState[lead.id]?.status || lead.sheetStatus || 'To Contact',
    [leadState]
  );

  const setStatus = useCallback((id, status) => {
    setLeadState((prev) => {
      const next = { ...prev, [id]: { ...prev[id], status } };
      try {
        localStorage.setItem(STATE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const syncLeads = useCallback(async () => {
    setIsSyncing(true);
    setSyncProgress(20);
    setSyncText('Syncing live leads from Google Sheet...');
    setSyncError(false);
    try {
      const savedUrls = readJson(URLS_KEY, {});
      const htUrl = savedUrls.highTicket || gvizCsvUrl('High-Ticket Leads');
      const erUrl = savedUrls.earlier || gvizCsvUrl('Leads');
      const sep = (u) => (u.includes('?') ? '&' : '?');

      setSyncProgress(50);
      const [htRes, erRes] = await Promise.allSettled([
        fetch(htUrl + sep(htUrl) + '_t=' + Date.now(), { cache: 'no-store' }),
        fetch(erUrl + sep(erUrl) + '_t=' + Date.now(), { cache: 'no-store' }),
      ]);
      setSyncProgress(85);
      const next = [];
      let ht = 0, er = 0;
      if (htRes.status === 'fulfilled' && htRes.value.ok) {
        const p = rowsToLeads(await htRes.value.text(), 'high-ticket');
        ht = p.length;
        next.push(...p);
      }
      if (erRes.status === 'fulfilled' && erRes.value.ok) {
        const p = rowsToLeads(await erRes.value.text(), 'earlier');
        er = p.length;
        next.push(...p);
      }
      if (!next.length) throw new Error('Empty');
      setLeads(next);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(next)); } catch {}
      const tm = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setSyncText(`Live synced at ${tm} · ${ht} High-Ticket, ${er} Earlier leads`);
    } catch {
      const cached = readJson(CACHE_KEY, []);
      if (cached.length) {
        setLeads(cached);
        setSyncError(true);
        setSyncText(`Showing ${cached.length} cached leads. Live sync failed — check Sheet CSV URLs.`);
      } else {
        setSyncError(true);
        setSyncText('Could not reach live Google Sheet. Publish tabs as CSV or click Upload CSV.');
      }
    } finally {
      setSyncProgress(100);
      setTimeout(() => { setIsSyncing(false); setSyncProgress(0); }, 550);
    }
  }, []);

  const syncLogs = useCallback(async () => {
    setIsSyncing(true);
    setSyncProgress(30);
    setLogSyncText('Refreshing "Webhook Logs"...');
    setLogSyncError(false);
    try {
      const savedUrls = readJson(URLS_KEY, {});
      const logUrl = savedUrls.logs || gvizCsvUrl('Webhook Logs');
      const sep = logUrl.includes('?') ? '&' : '?';
      const res = await fetch(logUrl + sep + '_t=' + Date.now(), { cache: 'no-store' });
      setSyncProgress(80);
      if (!res.ok) throw new Error();
      const parsed = rowsToLogs(await res.text());
      setLogs(parsed);
      const tm = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setLogSyncText(`Live synced at ${tm} · ${parsed.length} event(s) from "Webhook Logs"`);
    } catch {
      setLogSyncError(true);
      setLogSyncText('Publish "Webhook Logs" tab as CSV in Google Sheets or upload CSV.');
    } finally {
      setSyncProgress(100);
      setTimeout(() => { setIsSyncing(false); setSyncProgress(0); }, 550);
    }
  }, []);

  useEffect(() => {
    syncLeads();
    syncLogs();
  }, [syncLeads, syncLogs]);

  const counts = useMemo(() => ({
    'high-ticket': leads.filter((l) => l.source === 'high-ticket' && getStatus(l) === 'To Contact').length,
    earlier: leads.filter((l) => l.source === 'earlier' && getStatus(l) === 'To Contact').length,
    sent: leads.filter((l) => getStatus(l) === 'Sent').length,
    replied: leads.filter((l) => getStatus(l) === 'Replied').length,
    'demo-shared': leads.filter((l) => getStatus(l) === 'Demo Shared').length,
    closed: leads.filter((l) => getStatus(l) === 'Closed').length,
    'not-interested': leads.filter((l) => getStatus(l) === 'Not Interested').length,
    all: leads.length,
  }), [leads, getStatus]);

  const tabLeads = useMemo(() => {
    if (activeTab === 'sent') return leads.filter((l) => getStatus(l) === 'Sent');
    if (activeTab === 'replied') return leads.filter((l) => getStatus(l) === 'Replied');
    if (activeTab === 'demo-shared') return leads.filter((l) => getStatus(l) === 'Demo Shared');
    if (activeTab === 'closed') return leads.filter((l) => getStatus(l) === 'Closed');
    if (activeTab === 'not-interested') return leads.filter((l) => getStatus(l) === 'Not Interested');
    if (activeTab === 'high-ticket') return leads.filter((l) => l.source === 'high-ticket' && getStatus(l) === 'To Contact');
    if (activeTab === 'earlier') return leads.filter((l) => l.source === 'earlier' && getStatus(l) === 'To Contact');
    return leads;
  }, [leads, activeTab, getStatus]);

  const nicheOptions = useMemo(() => {
    const map = {};
    tabLeads.forEach((l) => { map[l.niche] = (map[l.niche] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [tabLeads]);

  const visibleLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tabLeads.filter((l) => {
      if (niche !== 'All' && l.niche !== niche) return false;
      if (q) {
        const hay = `${l.businessName} ${l.area} ${l.phone} ${l.waDigits} ${l.niche}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tabLeads, niche, search]);

  const handleUploadLeads = (file) => {
    const r = new FileReader();
    r.onload = (ev) => {
      const parsed = rowsToLeads(ev.target.result || '', 'high-ticket');
      setLeads(parsed);
      setSyncError(false);
      setSyncText(`Imported ${parsed.length} leads from "${file.name}"`);
    };
    r.readAsText(file);
  };

  const handleUploadLogs = (file) => {
    const r = new FileReader();
    r.onload = (ev) => {
      const parsed = rowsToLogs(ev.target.result || '');
      setLogs(parsed);
      setLogSyncError(false);
      setLogSyncText(`Imported ${parsed.length} log(s) from "${file.name}"`);
    };
    r.readAsText(file);
  };

  const handleExportCsv = () => {
    if (!leads.length) return;
    const headers = ['Tab', 'Business Name', 'Niche', 'Area', 'Rating', 'Website Status', 'Phone', 'WhatsApp Digits', 'Status'];
    const escCsv = (v) => {
      const s = String(v ?? '');
      return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = [
      headers.map(escCsv).join(','),
      ...leads.map((l) => [l.source, l.businessName, l.niche, l.area, l.ratingRaw, l.websiteStatus, l.phone, l.waDigits, getStatus(l)].map(escCsv).join(',')),
    ];
    const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vebbly-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (!authed) {
    return (
      <LoginScreen
        onLogin={(remember) => {
          try {
            if (remember) localStorage.setItem(AUTH_KEY, '1');
            else sessionStorage.setItem(AUTH_KEY, '1');
          } catch {}
          setAuthed(true);
        }}
      />
    );
  }

  return (
    <Layout
      onLogout={() => {
        try {
          localStorage.removeItem(AUTH_KEY);
          sessionStorage.removeItem(AUTH_KEY);
        } catch {}
        setAuthed(false);
      }}
      title={
        activePage === 'dashboard'
          ? 'Dashboard Overview'
          : activePage === 'report'
          ? 'Detailed Report'
          : activePage === 'logs'
          ? 'Replies & Webhook Logs'
          : activePage === 'settings'
          ? 'Portal Settings'
          : 'WhatsApp Lead Hub'
      }
      activePage={activePage}
      setActivePage={setActivePage}
      activeTab={activeTab}
      setActiveTab={(t) => { setActiveTab(t); setNiche('All'); }}
      counts={counts}
      settings={settings}
      isSyncing={isSyncing}
      syncProgress={syncProgress}
      headerActions={
        activePage !== 'settings' && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={isSyncing}
            onClick={activePage === 'logs' ? syncLogs : syncLeads}
          >
            {isSyncing
              ? '↻ Refreshing...'
              : activePage === 'logs'
              ? 'Refresh Logs'
              : 'Refresh Leads'}
          </button>
        )
      }
    >
      {activePage === 'dashboard' ? (
        <DashboardPage
          leads={leads}
          logs={logs}
          getStatus={getStatus}
          counts={counts}
          onOpenTab={(t) => { setActivePage('leads'); setActiveTab(t); setNiche('All'); }}
          onOpenLogs={() => setActivePage('logs')}
        />
      ) : activePage === 'report' ? (
        <ReportPage
          leads={leads}
          logs={logs}
          getStatus={getStatus}
          onExportCsv={handleExportCsv}
        />
      ) : activePage === 'settings' ? (
        <SettingsPage
          settings={settings}
          setSettings={setSettings}
          onSyncAll={() => { syncLeads(); syncLogs(); }}
        />
      ) : activePage === 'logs' ? (
        <LogsPage
          logs={logs}
          leads={leads}
          settings={settings}
          syncText={logSyncText}
          syncError={logSyncError}
          onUploadLogsCsv={handleUploadLogs}
        />
      ) : (
        <LeadsPage
          leads={leads}
          visibleLeads={visibleLeads}
          getStatus={getStatus}
          setStatus={setStatus}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          counts={counts}
          search={search}
          setSearch={setSearch}
          niche={niche}
          setNiche={setNiche}
          nicheOptions={nicheOptions}
          syncText={syncText}
          syncError={syncError}
          onUploadCsv={handleUploadLeads}
          onExportCsv={handleExportCsv}
        />
      )}
    </Layout>
  );
}
