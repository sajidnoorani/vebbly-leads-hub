import React from 'react';

export default function Header({ title, onMenuClick, actions }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="btn-icon mobile-toggle"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          ☰
        </button>
        <h1>{title}</h1>
      </div>
      <div className="topbar-actions">{actions}</div>
    </header>
  );
}
