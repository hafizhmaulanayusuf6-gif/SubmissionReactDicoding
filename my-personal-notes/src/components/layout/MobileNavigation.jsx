import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Archive,
  LogOut,
  Plus,
  StickyNote,
} from 'lucide-react';

function MobileNavigation({ userEmail, onCreateNote, onLogout, loggingOut }) {
  const initial = (userEmail || 'U').charAt(0);

  return (
    <>
      <header className="mobile-header">
        <span className="mobile-header__brand">My Notes</span>
        <div className="mobile-header__actions">
          <span
            className="sidebar__avatar"
            title={userEmail || ''}
            aria-label={`Signed in as ${userEmail || 'user'}`}
          >
            {initial}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={onLogout}
            disabled={loggingOut}
            aria-label="Log out"
          >
            <LogOut size={18} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </header>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `mobile-nav__link ${isActive ? 'mobile-nav__link--active' : ''}`}
        >
          <StickyNote size={20} strokeWidth={2} aria-hidden="true" />
          <span>Notes</span>
        </NavLink>

        <button
          type="button"
          className="mobile-nav__add"
          onClick={onCreateNote}
          aria-label="Create new note"
        >
          <Plus size={22} strokeWidth={2.3} aria-hidden="true" />
        </button>

        <NavLink
          to="/archive"
          className={({ isActive }) => `mobile-nav__link ${isActive ? 'mobile-nav__link--active' : ''}`}
        >
          <Archive size={20} strokeWidth={2} aria-hidden="true" />
          <span>Archive</span>
        </NavLink>
      </nav>
    </>
  );
}

export default MobileNavigation;
