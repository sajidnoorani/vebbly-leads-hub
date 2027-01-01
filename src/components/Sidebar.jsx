import React from 'react';

export default function Sidebar({
  activePage,
  setActivePage,
  counts = {},
  windowState,
  open,
  onClose,
  onLogout,
}) {
  const nav = (page) => {
    setActivePage(page);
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

        <div className="sidebar-section">Portal</div>
        <nav className="sidebar-nav">
          <button
            type="button"
            className={`nav-link ${activePage === 'dashboard' ? 'active' : ''}`}
            onClick={() => nav('dashboard')}
          >
            <span>Dashboard</span>
          </button>
          <button
            type="button"
            className={`nav-link ${activePage === 'leads' ? 'active' : ''}`}
            onClick={() => nav('leads')}
          >
            <span>Leads</span>
            <span className="nav-badge">{counts.all ?? 0}</span>
          </button>
          <button
            type="button"
            className={`nav-link ${activePage === 'logs' ? 'active' : ''}`}
            onClick={() => nav('logs')}
          >
            <span>Replies &amp; Logs</span>
          </button>
          <button
            type="button"
            className={`nav-link ${activePage === 'report' ? 'active' : ''}`}
            onClick={() => nav('report')}
          >
            <span>Reports</span>
          </button>
          <button
            type="button"
            className={`nav-link ${activePage === 'settings' ? 'active' : ''}`}
            onClick={() => nav('settings')}
          >
            <span>Settings</span>
          </button>
        </nav>

        <div className="sidebar-section">External</div>
        <nav className="sidebar-nav">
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
              <span>info@vebbly.in</span>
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
