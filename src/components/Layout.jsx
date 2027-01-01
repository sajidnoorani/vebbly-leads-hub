import React, { useEffect, useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';
import Footer from './Footer.jsx';

function fmtHr(h) {
  const h24 = ((h % 24) + 24) % 24;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12} ${ampm}`;
}

function getWindowState(startHour = 10, endHour = 18) {
  const now = new Date();
  const hr = Number(
    now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata', hour: '2-digit', hour12: false })
  );
  const tm = now.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  if (hr >= startHour && hr < endHour) {
    return { isOpen: true, label: `Active · ${tm} IST (${fmtHr(startHour)}–${fmtHr(endHour)})` };
  }
  return { isOpen: false, label: `Paused · ${tm} IST (Next ${fmtHr(startHour)})` };
}

export default function Layout({
  title,
  activePage,
  setActivePage,
  activeTab,
  setActiveTab,
  counts,
  settings,
  isSyncing,
  syncProgress,
  headerActions,
  onLogout,
  children,
}) {
  const startHour = settings?.startHour ?? 10;
  const endHour = settings?.endHour ?? 18;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowState, setWindowState] = useState(() => getWindowState(startHour, endHour));

  useEffect(() => {
    setWindowState(getWindowState(startHour, endHour));
    const id = setInterval(() => setWindowState(getWindowState(startHour, endHour)), 30000);
    return () => clearInterval(id);
  }, [startHour, endHour]);

  return (
    <>
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        counts={counts}
        windowState={windowState}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={onLogout}
      />
      <div className="admin-content">
        <Header
          title={title}
          onMenuClick={() => setSidebarOpen((v) => !v)}
          actions={headerActions}
        />
        {(isSyncing || syncProgress > 0) && (
          <div className="live-progress-track" aria-label="Sync progress">
            <div
              className="live-progress-bar"
              style={{ width: `${syncProgress}%` }}
            />
          </div>
        )}
        <main className="page-body">{children}</main>
        <Footer />
      </div>
    </>
  );
}
