import React from 'react';
import { Check } from 'lucide-react';
import { NOTE_COLORS } from '../utils';

function NoteColorPicker({ value, onChange, disabled = false }) {
  return (
    <div
      className="color-picker"
      role="radiogroup"
      aria-label="Note card color"
      data-testid="note-color-picker"
    >
      {NOTE_COLORS.map((swatch) => {
        const selected = value?.toUpperCase() === swatch.hex.toUpperCase();
        return (
          <button
            key={swatch.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={swatch.label}
            title={swatch.label}
            disabled={disabled}
            className={`color-swatch ${selected ? 'color-swatch--selected' : ''}`}
            style={{ backgroundColor: swatch.hex }}
            onClick={() => onChange(swatch.hex)}
          >
            {selected && <Check size={16} strokeWidth={2.6} aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}

export default NoteColorPicker;
