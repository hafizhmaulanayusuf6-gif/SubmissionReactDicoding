import React from 'react';
import {
  Archive,
  ArchiveRestore,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react';

function NoteActionButton({
  variant,
  active = false,
  disabled = false,
  onClick,
  dataTestId,
}) {
  const configMap = {
    edit: {
      label: 'Edit note',
      className: 'note-circle-btn note-circle-btn--edit',
      icon: <Pencil size={16} strokeWidth={2.2} aria-hidden="true" />,
    },
    delete: {
      label: 'Delete note',
      className: 'note-circle-btn note-circle-btn--subtle note-circle-btn--danger',
      icon: <Trash2 size={16} strokeWidth={2} aria-hidden="true" />,
    },
    archive: {
      label: 'Archive note',
      className: 'note-circle-btn note-circle-btn--subtle',
      icon: <Archive size={16} strokeWidth={2} aria-hidden="true" />,
    },
    unarchive: {
      label: 'Restore note',
      className: 'note-circle-btn note-circle-btn--subtle',
      icon: <ArchiveRestore size={16} strokeWidth={2} aria-hidden="true" />,
    },
    favorite: {
      label: active ? 'Remove from favorites' : 'Add to favorites',
      className: active
        ? 'note-circle-btn note-circle-btn--star-active'
        : 'note-circle-btn note-circle-btn--subtle',
      icon: (
        <Star
          size={16}
          strokeWidth={2}
          fill={active ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      ),
    },
  };

  const config = configMap[variant];
  if (!config) return null;

  return (
    <button
      type="button"
      className={config.className}
      onClick={onClick}
      disabled={disabled}
      aria-label={config.label}
      aria-pressed={variant === 'favorite' ? active : undefined}
      title={config.label}
      data-testid={dataTestId}
    >
      {config.icon}
    </button>
  );
}

export default NoteActionButton;
