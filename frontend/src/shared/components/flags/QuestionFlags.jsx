import React, { createContext, useCallback, useContext, useState } from 'react';
import InlineIcon from '../InlineIcon.jsx';
import './questionFlags.css';

const readFlags = (storageKey) => {
  if (!storageKey) return new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
};

const writeFlags = (storageKey, flags) => {
  if (!storageKey) return;
  try {
    if (flags.size) localStorage.setItem(storageKey, JSON.stringify([...flags]));
    else localStorage.removeItem(storageKey);
  } catch {
    // Storage may be full or blocked: flags still work until the page is closed.
  }
};

// Same shape as useState(new Set()), but the flags survive a page reload.
export const useStoredFlags = (storageKey) => {
  const [store, setStore] = useState(() => ({ key: storageKey, flags: readFlags(storageKey) }));
  let current = store;
  if (store.key !== storageKey) {
    current = { key: storageKey, flags: readFlags(storageKey) };
    setStore(current);
  }

  const setFlags = useCallback((next) => {
    setStore((previous) => {
      const flags = typeof next === 'function' ? next(previous.flags) : next;
      writeFlags(previous.key, flags);
      return { key: previous.key, flags };
    });
  }, []);

  return [current.flags, setFlags];
};

export const toggleInSet = (set, key) => {
  const next = new Set(set);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
};

export const FlagButton = ({ flagged, onToggle, label, className = '' }) => (
  <button
    type="button"
    className={`item-flag-button ${flagged ? 'flagged' : ''} ${className}`}
    onClick={(event) => {
      event.preventDefault();
      event.stopPropagation();
      onToggle();
    }}
    aria-pressed={flagged}
    aria-label={label}
    title={flagged ? 'Remove flag' : 'Flag for review'}
  >
    <InlineIcon name="flag" size={14} />
  </button>
);

// Cards that hold several numbered questions read their flags from here.
export const ItemFlagContext = createContext(null);

export const ItemFlag = ({ questionNumber }) => {
  const flags = useContext(ItemFlagContext);
  if (!flags) return null;
  return (
    <FlagButton
      flagged={flags.isFlagged(questionNumber)}
      onToggle={() => flags.toggle(questionNumber)}
      label={`Flag question ${questionNumber}`}
    />
  );
};

export const FlagCountBadge = ({ count }) => {
  if (!count) return null;
  return (
    <span className="flag-count-badge" aria-label={`${count} flagged`}>
      <InlineIcon name="flag" size={10} />
      {count}
    </span>
  );
};

export const NavFlagIcon = () => (
  <span className="nav-flag-icon" aria-hidden="true">
    <InlineIcon name="flag" size={9} />
  </span>
);

const ReviewGroup = ({ title, tone, items, onJump }) => {
  if (!items.length) return null;
  return (
    <div className={`submit-review__group submit-review__group--${tone}`}>
      <div className="submit-review__title">{title}: {items.length}</div>
      <div className="submit-review__list">
        {items.map((item) => (
          <button key={item.id} type="button" className="submit-review__chip" onClick={() => onJump(item)}>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
};

// Shown in the submit dialog. Each item is { id, label, jump }.
export const SubmitReview = ({ flagged = [], unanswered = [], onClose }) => {
  const jumpTo = (item) => {
    onClose?.();
    item.jump?.();
  };

  if (!flagged.length && !unanswered.length) {
    return <div className="submit-review__done">All questions are answered and nothing is flagged.</div>;
  }

  return (
    <div className="submit-review">
      <ReviewGroup title="Flagged for review" tone="flagged" items={flagged} onJump={jumpTo} />
      <ReviewGroup title="Not answered yet" tone="unanswered" items={unanswered} onJump={jumpTo} />
      <div className="submit-review__hint">Tap a number to go back to that question.</div>
    </div>
  );
};
