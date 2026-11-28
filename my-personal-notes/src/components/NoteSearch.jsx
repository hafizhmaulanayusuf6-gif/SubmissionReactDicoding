import React from 'react';
import { Search, X } from 'lucide-react';

function NoteSearch({ onSearch, keyword }) {
  return (
    <div className="note-search" data-testid="note-search">
      <label htmlFor="notes-search-input" className="sr-only">
        Search notes
      </label>
      <span className="note-search__icon" aria-hidden="true">
        <Search size={18} strokeWidth={2} />
      </span>
      <input
        id="notes-search-input"
        type="search"
        placeholder="Search notes..."
        value={keyword}
        onChange={(event) => onSearch(event.target.value)}
        data-testid="note-search-input"
      />
      {keyword && (
        <button
          type="button"
          className="note-search__clear"
          onClick={() => onSearch('')}
          aria-label="Clear search"
          data-testid="note-search-clear"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default NoteSearch;
