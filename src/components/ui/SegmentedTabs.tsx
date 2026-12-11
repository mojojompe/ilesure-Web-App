import { useRef, type ReactNode } from 'react';
import type { ComponentType } from 'react';
import { clsx } from 'clsx';

export interface SegmentedTab<K extends string> {
  key: K;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  /** A number shown after the label (e.g. unread inquiries). Hidden when 0. */
  count?: number;
}

interface Props<K extends string> {
  tabs: readonly SegmentedTab<K>[];
  value: K;
  onChange: (key: K) => void;
  /** Names the tab list for screen readers. */
  label: string;
  /** Prefix for the tab and panel ids. */
  idBase: string;
}

export const segmentedTabId = (idBase: string, key: string) => `${idBase}-tab-${key}`;
export const segmentedPanelId = (idBase: string, key: string) => `${idBase}-panel-${key}`;

/**
 * Two or three views of one page (Step by step | Quick Add, Chats | Inquiries). Follows the
 * WAI-ARIA tabs pattern: arrow keys, Home and End move between tabs; only the selected tab is
 * in the Tab order.
 */
export function SegmentedTabs<K extends string>({ tabs, value, onChange, label, idBase }: Props<K>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    let next = -1;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    if (next < 0) return;
    event.preventDefault();
    onChange(tabs[next].key);
    refs.current[next]?.focus();
  };

  return (
    <div role="tablist" aria-label={label} className="inline-flex flex-wrap gap-1 p-1 rounded-clay-sm bg-white border border-clay-border shadow-clay-sm">
      {tabs.map((tab, i) => {
        const selected = tab.key === value;
        const Icon = tab.icon;
        return (
          <button
            key={tab.key}
            ref={(el) => { refs.current[i] = el; }}
            id={segmentedTabId(idBase, tab.key)}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={segmentedPanelId(idBase, tab.key)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.key)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={clsx(
              'inline-flex items-center gap-2 px-4 min-h-[44px] rounded-clay-sm text-sm font-semibold transition-all',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard',
              selected ? 'bg-burnt-brown text-white shadow-clay-sm' : 'text-text-secondary hover:bg-clay-border-light',
            )}
          >
            {Icon && <Icon className="w-4 h-4" />}
            {tab.label}
            {!!tab.count && (
              <span className={clsx('text-[10px] font-bold rounded-pill px-1.5 py-0.5 min-w-[18px] text-center', selected ? 'bg-white/20 text-white' : 'bg-mustard-pale text-burnt-brown')}>
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function SegmentedPanel({ idBase, tabKey, children }: { idBase: string; tabKey: string; children: ReactNode }) {
  return (
    <div role="tabpanel" id={segmentedPanelId(idBase, tabKey)} aria-labelledby={segmentedTabId(idBase, tabKey)}>
      {children}
    </div>
  );
}
