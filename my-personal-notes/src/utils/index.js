const NOTE_COLORS = [
  { id: 'yellow', label: 'Warm Yellow', hex: '#FFD078' },
  { id: 'coral', label: 'Soft Coral', hex: '#FF9678' },
  { id: 'lime', label: 'Fresh Lime', hex: '#E5EF91' },
  { id: 'lavender', label: 'Calm Lavender', hex: '#B58BEF' },
  { id: 'cyan', label: 'Bright Cyan', hex: '#16C5DE' },
  { id: 'pink', label: 'Soft Pink', hex: '#F4B8CB' },
];

const DEFAULT_NOTE_COLOR = NOTE_COLORS[0].hex;
const VALID_NOTE_HEXES = new Set(NOTE_COLORS.map((c) => c.hex.toUpperCase()));

const sanitizeNoteColor = (color) => {
  if (typeof color === 'string' && VALID_NOTE_HEXES.has(color.toUpperCase())) {
    return color.toUpperCase();
  }
  return DEFAULT_NOTE_COLOR;
};

const showFormattedDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatMonthYear = (date) => new Date(date).toLocaleDateString('en-US', {
  month: 'long',
  year: 'numeric',
});

export {
  NOTE_COLORS,
  DEFAULT_NOTE_COLOR,
  sanitizeNoteColor,
  showFormattedDate,
  formatMonthYear,
};
