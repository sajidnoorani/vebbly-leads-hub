import React from 'react';

const PIPELINE_TABS = [
  { key: 'high-ticket', label: 'High-Ticket Leads' },
  { key: 'earlier', label: 'Earlier Leads' },
  { key: 'sent', label: 'Sent' },
  { key: 'replied', label: 'Replied' },
  { key: 'demo-shared', label: 'Demo Shared' },
  { key: 'closed', label: 'Closed' },
  { key: 'not-interested', label: 'Not Interested' },
  { key: 'all', label: 'All Leads' },
];

export default function Sidebar({
  activePage,
  setActivePage,
  activeTab,
  setActiveTab,
  counts = {},
  windowState,
  open,
  onClose,
  onLogout,
}) {
  const handleTab = (key) => {
    setActivePage('leads');
    setActiveTab(key);
    onClose();
  };

  return (
    <>
      <div
        className={`mobile-overlay ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Sidebar">
        <div className="sidebar-brand">
          <img src="./assets/vebbly-logo-white.png" alt="VEBBLY" />
        </div>

        <nav className="sidebar-nav" style={{ marginBottom: 6 }}>
          <button
            type="button"
            className={`nav-link ${activePage === 'dashboard' ? 'active' : ''}`}
            onClick={() => {
              setActivePage('dashboard');
              onClose();
            }}
          >
            <span>Dashboard</span>
          </button>
        </nav>

        <div className="sidebar-section">Pipeline</div>
        <nav className="sidebar-nav">
          {PIPELINE_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`nav-link ${activePage === 'leads' && activeTab === t.key ? 'active' : ''}`}
              onClick={() => handleTab(t.key)}
            >
              <span>{t.label}</span>
              <span className="nav-badge">{counts[t.key] ?? 0}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-section">Navigation</div>
        <nav className="sidebar-nav">
          <button
            type="button"
            className={`nav-link ${activePage === 'logs' ? 'active' : ''}`}
            onClick={() => {
              setActivePage('logs');
              onClose();
            }}
          >
            <span>Replies &amp; Logs</span>
          </button>
          <button
            type="button"
            className={`nav-link ${activePage === 'settings' ? 'active' : ''}`}
            onClick={() => {
              setActivePage('settings');
              onClose();
            }}
          >
            <span>Settings</span>
          </button>
          <a
            className="nav-link"
            href="./demo/boxit-packaging/index.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Sample Demo Site</span>
          </a>
          <a
            className="nav-link"
            href="https://share.gemini.google/y4gNSi28gEYR"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Generate Leads (Gemini)</span>
          </a>
          <a
            className="nav-link"
            href="https://docs.google.com/spreadsheets/d/1_o1_TdM5Tb1T8R69Nw3eTkLr5xklt0X5PCqJzByqphE/edit"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Google Sheet</span>
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className={`window-badge ${windowState.isOpen ? 'open' : 'closed'}`}>
            {windowState.label}
          </div>
          <div className="profile-card">
            <div className="profile-avatar">SN</div>
            <div className="profile-info">
              <strong>Sajid Noorani</strong>
              <span>sajid@vebbly.in</span>
            </div>
          </div>
          {onLogout && (
            <button
              type="button"
              className="nav-link"
              onClick={onLogout}
              style={{ color: '#fca5a5', justifyContent: 'center', background: 'rgba(239,68,68,0.12)' }}
            >
              Logout
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
