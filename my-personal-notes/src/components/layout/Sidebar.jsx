import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Archive,
  LogOut,
  Plus,
  StickyNote,
} from 'lucide-react';

function Sidebar({ userEmail, onCreateNote, onLogout, loggingOut }) {
  const initial = (userEmail || 'U').charAt(0);

  return (
    <aside className="sidebar" aria-label="Workspace navigation">
      <div className="sidebar__top">
        <div className="sidebar__brand">My Notes</div>

        <div className="sidebar__add-wrap">
          <button
            type="button"
            className="sidebar__add-btn"
            onClick={onCreateNote}
            aria-label="Create new note"
            data-testid="add-note-button"
          >
            <Plus size={22} strokeWidth={2.3} aria-hidden="true" />
          </button>
          <span className="sidebar__add-label">New note</span>
        </div>

        <nav className="sidebar__nav" aria-label="Primary">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
          >
            <StickyNote size={18} strokeWidth={2} aria-hidden="true" />
            <span>Notes</span>
          </NavLink>

          <NavLink
            to="/archive"
            className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
          >
            <Archive size={18} strokeWidth={2} aria-hidden="true" />
            <span>Archive</span>
          </NavLink>
        </nav>
      </div>

      <div className="sidebar__footer">
        <div className="sidebar__profile" title={userEmail || ''}>
          <span className="sidebar__avatar" aria-hidden="true">
            {initial}
          </span>
          <span className="sidebar__email">{userEmail || 'Signed in'}</span>
        </div>

        <button
          type="button"
          className="sidebar__logout"
          onClick={onLogout}
          disabled={loggingOut}
          data-testid="logout-button"
        >
          <LogOut size={18} strokeWidth={2} aria-hidden="true" />
          <span>{loggingOut ? 'Signing out...' : 'Log out'}</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
