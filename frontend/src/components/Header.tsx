import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { toggleTheme, useTheme } from '../lib/theme';
import { Icon } from './Icon';
import { openGuide } from './ChatWidget';
import { openPalette } from './CommandPalette';

export const NAV_GROUPS: { title: string; links: { to: string; label: string; icon: string; desc: string }[] }[] = [
  { title: 'Company', links: [
    { to: '/', label: 'Home', icon: 'home', desc: 'Build. Solve. Belong.' },
    { to: '/about', label: 'About CodeOn', icon: 'info', desc: 'Story, philosophy, principles' },
    { to: '/team', label: 'Team', icon: 'users', desc: 'Founder & leadership' },
    { to: '/impact', label: 'Impact', icon: 'chart', desc: 'Verified reach & Charter' },
  ] },
  { title: 'What we do', links: [
    { to: '/what-we-do', label: 'What We Do', icon: 'layers', desc: 'Software, innovation, education' },
    { to: '/agency', label: 'Student Dev Agency', icon: 'briefcase', desc: 'Hire our builders' },
    { to: '/work', label: 'Our Work', icon: 'code', desc: 'Case studies' },
    { to: '/partners', label: 'Partners', icon: 'handshake', desc: '7 past partnerships' },
  ] },
  { title: 'Community', links: [
    { to: '/outreach', label: 'Education & Outreach', icon: 'book', desc: 'Coding in schools' },
    { to: '/community', label: 'Community', icon: 'users', desc: 'Chapters & peer learning' },
    { to: '/events', label: 'Events', icon: 'calendar', desc: 'Hackathons & workshops' },
  ] },
  { title: 'Read & connect', links: [
    { to: '/insights', label: 'Insights & Research', icon: 'file', desc: 'Technical writing' },
    { to: '/newsroom', label: 'Newsroom', icon: 'megaphone', desc: 'Announcements' },
    { to: '/contact', label: 'Contact', icon: 'mail', desc: 'Start a conversation' },
  ] },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const theme = useTheme();
  const location = useLocation();
  const wrapRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number>();
  const finePointer = typeof window !== 'undefined' && window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

  useEffect(() => { setOpen(false); }, [location.pathname, location.search]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!wrapRef.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  // Desktop: the three-line menu drops down automatically on hover; touch: tap to toggle.
  const hoverOpen = () => { if (!finePointer) return; window.clearTimeout(hoverTimer.current); setOpen(true); };
  const hoverClose = () => { if (!finePointer) return; window.clearTimeout(hoverTimer.current); hoverTimer.current = window.setTimeout(() => setOpen(false), 220); };

  return (
    <header className="site-header">
      <div className="site-header__bar glass-chrome">
        <Link to="/" className="brand-lockup" aria-label="CodeOn home">
          <img src="/images/logo-dark.png" className="brand-lockup__logo logo-dark" alt="CodeOn logo" width={44} height={44} />
          <img src="/images/logo-light.png" className="brand-lockup__logo logo-light" alt="" width={44} height={44} />
          <strong>CodeOn</strong>
          <i aria-hidden="true" />
          <span>Build. Solve. Belong.</span>
        </Link>

        <button type="button" className="search-pill" onClick={() => openPalette()} aria-label="Search CodeOn (Ctrl+K)">
          <Icon name="search" size={18} />
          <span className="search-pill__text">Search pages, events or ask AI…</span>
          <kbd className="kbd">Ctrl K</kbd>
        </button>

        <div className="site-header__actions">
          <button type="button" className="icon-btn hdr-btn" onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title="Switch colour theme">
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={19} />
          </button>
          <button type="button" className="icon-btn hdr-btn hide-sm" onClick={() => openGuide()} aria-label="Ask CodeOn Guide" title="Ask CodeOn Guide">
            <Icon name="sparkles" size={19} />
          </button>
          <Link to="/contact?type=Partners" className="topbar-cta hdr-cta">Partner With Us</Link>

          <div className="menu-wrap" ref={wrapRef} onMouseEnter={hoverOpen} onMouseLeave={hoverClose}>
            <button type="button" className={`burger-btn ${open ? 'is-open' : ''}`} aria-expanded={open}
              aria-controls="site-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
              <span /><span /><span />
            </button>
            <nav id="site-menu" className={`mega-menu glass-chrome ${open ? 'is-open' : ''}`} aria-label="Main">
              <div className="mega-menu__grid">
                {NAV_GROUPS.map((g) => (
                  <div key={g.title} className="mega-menu__group">
                    <div className="mega-menu__title">{g.title}</div>
                    {g.links.map((l) => (
                      <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => `mega-link ${isActive ? 'is-active' : ''}`}>
                        <span className="mega-link__icon"><Icon name={l.icon} size={18} /></span>
                        <span><strong>{l.label}</strong><small>{l.desc}</small></span>
                      </NavLink>
                    ))}
                  </div>
                ))}
              </div>
              <div className="mega-menu__foot">
                <button type="button" className="btn-glass" onClick={() => { setOpen(false); openGuide(); }}><Icon name="sparkles" size={16} /> Ask CodeOn Guide</button>
                <button type="button" className="btn-glass" onClick={toggleTheme}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} /> {theme === 'dark' ? 'Light' : 'Dark'} mode</button>
                <Link to="/contact?type=Partners" className="btn-solid">Partner With Us <Icon name="arrow" size={16} /></Link>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
