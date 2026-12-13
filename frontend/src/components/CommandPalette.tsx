import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fallbackSearch } from '../data/fallbackData';
import { api } from '../lib/api';
import { toggleTheme } from '../lib/theme';
import type { SearchItem } from '../lib/types';
import { openGuide } from './ChatWidget';
import { Icon } from './Icon';

const OPEN_EVT = 'codeon:palette';
export function openPalette(query = '') { window.dispatchEvent(new CustomEvent(OPEN_EVT, { detail: query })); }

/** Port of assets/js/command-palette.js - Ctrl/Cmd+K, wired to /api/search-index with instant local fallback. */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [items, setItems] = useState<SearchItem[]>(fallbackSearch);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const loaded = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onOpen = (e: Event) => { lastFocus.current = document.activeElement as HTMLElement; setQ((e as CustomEvent).detail || ''); setOpen(true); };
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o); }
      else if (e.key === '/' && !open && !/input|textarea|select/i.test((e.target as HTMLElement)?.tagName)) { e.preventDefault(); setOpen(true); }
    };
    window.addEventListener(OPEN_EVT, onOpen);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener(OPEN_EVT, onOpen); window.removeEventListener('keydown', onKey); };
  }, [open]);

  useEffect(() => {
    if (!open) { lastFocus.current?.focus?.(); return; }
    setTimeout(() => inputRef.current?.focus(), 30);
    if (!loaded.current) {
      loaded.current = true;
      api<SearchItem[]>('/api/search-index', { timeoutMs: 30000 }).then((d) => { if (Array.isArray(d) && d.length) setItems(d); }).catch(() => {});
    }
  }, [open]);

  const results = useMemo(() => {
    const low = q.trim().toLowerCase();
    const found = low
      ? items.filter((i) => `${i.title} ${i.description ?? ''} ${i.category}`.toLowerCase().includes(low))
      : items.filter((i) => i.category === 'Pages' || i.category === 'Quick Actions');
    const list = found.slice(0, 40);
    if (low) list.push({ title: `Ask CodeOn Guide: "${q.trim()}"`, description: 'Get an AI answer grounded in CodeOn facts', category: 'AI', action: 'ask', icon: 'sparkles' });
    return list;
  }, [q, items]);

  useEffect(() => { setActive(0); }, [q]);

  const run = (item: SearchItem) => {
    setOpen(false);
    if (item.action === 'toggle-theme') return toggleTheme();
    if (item.action === 'open-guide') return openGuide();
    if (item.action === 'ask') return openGuide(q.trim());
    if (item.url) {
      if (item.external || item.url.startsWith('http')) window.open(item.url, '_blank', 'noopener');
      else navigate(item.url);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter' && results[active]) { e.preventDefault(); run(results[active]); }
  };

  let lastCat = '';
  return (
    <div className={`cmd-backdrop ${open ? 'is-open' : ''}`} onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }} aria-hidden={!open}>
      <div className="cmd-dialog" role="dialog" aria-modal="true" aria-label="Search CodeOn" onKeyDown={onKeyDown}>
        <div className="cmd-search-row">
          <Icon name="search" size={20} />
          <input ref={inputRef} className="cmd-input" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Search pages, work, events — or ask the AI guide…" aria-label="Search" autoComplete="off"
            role="combobox" aria-expanded={open} aria-controls="cmd-list" aria-activedescendant={`cmd-item-${active}`} tabIndex={open ? 0 : -1} />
          <button type="button" className="cmd-close-btn" onClick={() => setOpen(false)} aria-label="Close search" tabIndex={open ? 0 : -1}><Icon name="close" size={18} /></button>
        </div>
        <div className="cmd-list" id="cmd-list" role="listbox">
          {results.length === 0 && <div className="cmd-empty">No results. Try another word.</div>}
          {results.map((item, i) => {
            const header = item.category !== lastCat ? <div className="cmd-group-label" key={`g-${item.category}-${i}`}>{item.category}</div> : null;
            lastCat = item.category;
            return [header, (
              <div key={`${item.title}-${i}`} id={`cmd-item-${i}`} role="option" aria-selected={i === active}
                className={`cmd-item ${i === active ? 'is-active active' : ''}`} onMouseEnter={() => setActive(i)} onClick={() => run(item)}>
                <div className="cmd-item-left">
                  <span className="cmd-item-icon"><Icon name={item.icon || 'arrow'} size={17} /></span>
                  <span className="cmd-item-text">
                    <span className="cmd-item-title">{item.title}</span>
                    {item.description && <span className="cmd-item-desc">{item.description}</span>}
                  </span>
                </div>
                {item.external && <Icon name="external" size={15} />}
              </div>
            )];
          })}
        </div>
        <div className="cmd-footer">
          <div className="cmd-footer-hints"><span className="kbd">↑↓</span> navigate <span className="kbd">↵</span> open <span className="kbd">Esc</span> close</div>
        </div>
      </div>
    </div>
  );
}
