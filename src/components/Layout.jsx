import React, { useEffect, useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';
import Footer from './Footer.jsx';

function getWindowState() {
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
  if (hr >= 10 && hr < 18) {
    return { isOpen: true, label: `Active · ${tm} IST (10 AM–6 PM)` };
  }
  return { isOpen: false, label: `Paused · ${tm} IST (Next 10 AM)` };
}

export default function Layout({
  title,
  activePage,
  setActivePage,
  activeTab,
  setActiveTab,
  counts,
  headerActions,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowState, setWindowState] = useState(getWindowState);

  useEffect(() => {
    const id = setInterval(() => setWindowState(getWindowState()), 30000);
    return () => clearInterval(id);
  }, []);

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
      />
      <div className="admin-content">
        <Header
          title={title}
          onMenuClick={() => setSidebarOpen((v) => !v)}
          actions={headerActions}
        />
        <main className="page-body">{children}</main>
        <Footer />
      </div>
    </>
  );
}
