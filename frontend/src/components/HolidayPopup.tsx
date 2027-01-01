import { useEffect, useMemo, useState } from 'react';
import { useSiteData } from '../lib/siteData';

interface HolidayInfo {
  name: string;
  headline: string;
  badge: string;
  message: string;
}

function getEasterSunday(year: number): { month: number; day: number } {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

function formatMmDd(date: Date): string {
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${m}-${d}`;
}

function formatUgandaDate(now: Date): { year: number; mmdd: string; dateLabel: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Kampala',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const get = (t: string) => parts.find((p) => p.type === t)?.value || '';
  const year = Number(get('year'));
  const month = get('month');
  const day = get('day');
  const dateLabel = new Intl.DateTimeFormat('en-UG', {
    timeZone: 'Africa/Kampala',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(now);

  return { year, mmdd: `${month}-${day}`, dateLabel };
}

const FIXED_UGANDA_HOLIDAYS: Record<string, (year: number) => HolidayInfo> = {
  '01-01': (year) => ({
    name: "New Year's Day",
    headline: 'Happy New Year!',
    badge: `Season ${year} · Uganda Public Holiday`,
    message: `Wishing our partners, schools, universities, and builders a bright and innovative ${year} ahead.`,
  }),
  '01-26': () => ({
    name: 'NRM Liberation Day',
    headline: 'Happy Liberation Day!',
    badge: 'Uganda Public Holiday · Jan 26',
    message: 'Celebrating resilience, community progress, and building technology that serves Uganda.',
  }),
  '02-16': () => ({
    name: 'Archbishop Janani Luwum Day',
    headline: 'Janani Luwum Day',
    badge: 'Uganda Public Holiday · Feb 16',
    message: 'Honouring courage, integrity, and service to communities across Uganda.',
  }),
  '03-08': () => ({
    name: "International Women's Day",
    headline: "Happy Women's Day!",
    badge: 'Uganda Public Holiday · Mar 8',
    message: 'Celebrating women builders, founders, educators, and leaders shaping Uganda’s tech future.',
  }),
  '05-01': () => ({
    name: 'Labour Day',
    headline: 'Happy Labour Day!',
    badge: 'Uganda Public Holiday · May 1',
    message: 'Celebrating every builder, teacher, and creator driving real impact across our communities.',
  }),
  '06-03': () => ({
    name: "Uganda Martyrs' Day",
    headline: "Uganda Martyrs' Day",
    badge: 'Uganda Public Holiday · Jun 3',
    message: 'Remembering faith, conviction, and unity across Uganda.',
  }),
  '06-09': () => ({
    name: "National Heroes' Day",
    headline: "Happy Heroes' Day!",
    badge: 'Uganda Public Holiday · Jun 9',
    message: 'Honouring the everyday heroes building a stronger, more connected Uganda.',
  }),
  '10-09': () => ({
    name: 'Independence Day',
    headline: 'Happy Independence Day!',
    badge: 'Uganda Public Holiday · Oct 9',
    message: 'Celebrating Uganda’s independence—local minds solving local problems best.',
  }),
  '12-25': () => ({
    name: 'Christmas Day',
    headline: 'Merry Christmas!',
    badge: 'Uganda Public Holiday · Dec 25',
    message: 'Warm wishes to our students, schools, partners, and builders this festive season.',
  }),
  '12-26': () => ({
    name: 'Boxing Day',
    headline: 'Happy Boxing Day!',
    badge: 'Uganda Public Holiday · Dec 26',
    message: 'Wishing our community rest, gratitude, and joy with family and friends.',
  }),
};

const EID_HOLIDAYS_BY_YEAR: Record<number, Record<string, HolidayInfo>> = {
  2026: {
    '03-20': { name: 'Eid al-Fitr', headline: 'Eid Mubarak!', badge: 'Uganda Public Holiday · Eid al-Fitr', message: 'Wishing our community peace, joy, and blessings on Eid al-Fitr.' },
    '05-27': { name: 'Eid al-Adha', headline: 'Eid Mubarak!', badge: 'Uganda Public Holiday · Eid al-Adha', message: 'Wishing our community peace, generosity, and blessings on Eid al-Adha.' },
  },
  2027: {
    '03-10': { name: 'Eid al-Fitr', headline: 'Eid Mubarak!', badge: 'Uganda Public Holiday · Eid al-Fitr', message: 'Wishing our community peace, joy, and blessings on Eid al-Fitr.' },
    '05-17': { name: 'Eid al-Adha', headline: 'Eid Mubarak!', badge: 'Uganda Public Holiday · Eid al-Adha', message: 'Wishing our community peace, generosity, and blessings on Eid al-Adha.' },
  },
  2028: {
    '02-27': { name: 'Eid al-Fitr', headline: 'Eid Mubarak!', badge: 'Uganda Public Holiday · Eid al-Fitr', message: 'Wishing our community peace, joy, and blessings on Eid al-Fitr.' },
    '05-05': { name: 'Eid al-Adha', headline: 'Eid Mubarak!', badge: 'Uganda Public Holiday · Eid al-Adha', message: 'Wishing our community peace, generosity, and blessings on Eid al-Adha.' },
  },
  2029: {
    '02-15': { name: 'Eid al-Fitr', headline: 'Eid Mubarak!', badge: 'Uganda Public Holiday · Eid al-Fitr', message: 'Wishing our community peace, joy, and blessings on Eid al-Fitr.' },
    '04-24': { name: 'Eid al-Adha', headline: 'Eid Mubarak!', badge: 'Uganda Public Holiday · Eid al-Adha', message: 'Wishing our community peace, generosity, and blessings on Eid al-Adha.' },
  },
  2030: {
    '02-05': { name: 'Eid al-Fitr', headline: 'Eid Mubarak!', badge: 'Uganda Public Holiday · Eid al-Fitr', message: 'Wishing our community peace, joy, and blessings on Eid al-Fitr.' },
    '04-14': { name: 'Eid al-Adha', headline: 'Eid Mubarak!', badge: 'Uganda Public Holiday · Eid al-Adha', message: 'Wishing our community peace, generosity, and blessings on Eid al-Adha.' },
  },
};

function getUgandaHoliday(year: number, mmdd: string): HolidayInfo | null {
  if (FIXED_UGANDA_HOLIDAYS[mmdd]) {
    return FIXED_UGANDA_HOLIDAYS[mmdd](year);
  }

  const eid = EID_HOLIDAYS_BY_YEAR[year]?.[mmdd];
  if (eid) return eid;

  const easter = getEasterSunday(year);
  const easterUtc = new Date(Date.UTC(year, easter.month - 1, easter.day));
  const goodFriday = new Date(easterUtc.getTime() - 2 * 86400000);
  const easterMonday = new Date(easterUtc.getTime() + 1 * 86400000);

  if (mmdd === formatMmDd(goodFriday)) {
    return {
      name: 'Good Friday',
      headline: 'Good Friday',
      badge: 'Uganda Public Holiday · Easter',
      message: 'Wishing our community peace, reflection, and grace this Easter weekend.',
    };
  }
  if (mmdd === formatMmDd(easterMonday)) {
    return {
      name: 'Easter Monday',
      headline: 'Happy Easter Monday!',
      badge: 'Uganda Public Holiday · Easter',
      message: 'Wishing our builders, students, and partners a joyful Easter season.',
    };
  }
  return null;
}

const FESTIVE_COLORS = ['#1d5fe0', '#60a5fa', '#f59e0b', '#fbbf24', '#ec4899', '#10b981', '#8b5cf6', '#fb7185'];
const STAR_ICONS = ['✨', '⭐', '🌟', '✦'];

/**
 * 5-second Uganda Public Holiday popup shown only on the Home page.
 * Syncs with authoritative network/server Date header in Africa/Kampala (no location prompt).
 */
export function HolidayPopup() {
  const { data } = useSiteData();
  const { impact } = data;
  const [ugandaNow, setUgandaNow] = useState(() => formatUgandaDate(new Date()));
  const [open, setOpen] = useState(false);

  // Sync with authoritative server Date header (no browser location permission prompt)
  useEffect(() => {
    let active = true;
    fetch(window.location.origin + '/images/logo-dark.png', { method: 'HEAD', cache: 'no-store' })
      .then((res) => {
        const hdr = res.headers.get('date');
        if (active && hdr) {
          const parsed = new Date(hdr);
          if (!Number.isNaN(parsed.getTime())) {
            setUgandaNow(formatUgandaDate(parsed));
          }
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const holiday = useMemo(
    () => getUgandaHoliday(ugandaNow.year, ugandaNow.mmdd),
    [ugandaNow.year, ugandaNow.mmdd],
  );

  // Abundant burst shiners radiating from the CodeOn emblem at start
  const emblemBurst = useMemo(
    () =>
      Array.from({ length: 44 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 44 + ((i % 3) - 1) * 0.08;
        const dist = 85 + ((i * 29) % 190);
        const isRibbon = i % 3 === 0;
        return {
          tx: `${Math.round(Math.cos(angle) * dist)}px`,
          ty: `${Math.round(Math.sin(angle) * dist - 18)}px`,
          rot: `${((i * 83) % 720) - 360}deg`,
          dur: `${(1.0 + (i % 5) * 0.16).toFixed(2)}s`,
          w: isRibbon ? '14px' : '8px',
          h: isRibbon ? '5px' : '8px',
          color: FESTIVE_COLORS[i % FESTIVE_COLORS.length],
        };
      }),
    [],
  );

  // Full-screen flying metallic ribbons & streamers
  const skyRibbons = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => {
        const isStreamer = i % 2 === 0;
        return {
          left: `${(i * 23 + 3) % 98}vw`,
          w: isStreamer ? '6px' : '10px',
          h: isStreamer ? `${18 + (i % 4) * 5}px` : '10px',
          sway: `${((i % 7) - 3) * 14}px`,
          dur: `${(3.0 + (i % 5) * 0.45).toFixed(2)}s`,
          delay: `${((i % 6) * 0.14).toFixed(2)}s`,
          color: FESTIVE_COLORS[i % FESTIVE_COLORS.length],
        };
      }),
    [],
  );

  // Floating twinkling stars across the screen
  const skyStars = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        icon: STAR_ICONS[i % STAR_ICONS.length],
        left: `${6 + ((i * 19) % 88)}vw`,
        top: `${10 + ((i * 23) % 78)}vh`,
        size: `${15 + (i % 4) * 4}px`,
        dur: `${(2.2 + (i % 4) * 0.45).toFixed(2)}s`,
        delay: `${((i % 5) * 0.18).toFixed(2)}s`,
      })),
    [],
  );

  // Inner card confetti shower
  const cardConfetti = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        left: `${(i * 29) % 100}%`,
        delay: `${((i % 8) * 0.09).toFixed(2)}s`,
        duration: `${(2.2 + (i % 5) * 0.32).toFixed(2)}s`,
        color: FESTIVE_COLORS[i % FESTIVE_COLORS.length],
      })),
    [],
  );

  useEffect(() => {
    if (!holiday) return;
    const showTimer = window.setTimeout(() => setOpen(true), 200);
    const hideTimer = window.setTimeout(() => setOpen(false), 5200);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [holiday]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (!holiday || !open) return null;

  return (
    <div
      className="ny-overlay active"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nyTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      {/* Full-screen flying ribbons & twinkling stars */}
      <div className="ny-sky" aria-hidden="true">
        {skyRibbons.map((r, i) => (
          <span
            key={`rib-${i}`}
            className="ny-ribbon"
            style={
              {
                left: r.left,
                width: r.w,
                height: r.h,
                background: r.color,
                animationDelay: r.delay,
                '--sway': r.sway,
                '--dur': r.dur,
              } as React.CSSProperties
            }
          />
        ))}
        {skyStars.map((s, i) => (
          <span
            key={`star-${i}`}
            className="ny-star"
            style={
              {
                left: s.left,
                top: s.top,
                animationDelay: s.delay,
                '--size': s.size,
                '--dur': s.dur,
              } as React.CSSProperties
            }
          >
            {s.icon}
          </span>
        ))}
      </div>

      <div className="ny-card">
        {cardConfetti.map((c, idx) => (
          <span
            key={idx}
            className="ny-confetti"
            style={{
              left: c.left,
              top: '-12px',
              background: c.color,
              animationDelay: c.delay,
              animationDuration: c.duration,
            }}
            aria-hidden="true"
          />
        ))}

        <button className="ny-close" type="button" aria-label="Close popup" onClick={() => setOpen(false)}>
          &times;
        </button>

        <div className="ny-content">
          <div className="ny-congrats-wrap">
            <div className="ny-emblem-ring">
              <svg className="ny-starburst" viewBox="0 0 120 120" fill="none" aria-hidden="true">
                <path
                  d="M60 4 L71 24 L94 18 L92 41 L114 50 L98 67 L109 88 L86 91 L82 114 L60 103 L38 114 L34 91 L11 88 L22 67 L6 50 L28 41 L26 18 L49 24 Z"
                  fill="url(#nyStarGrad)"
                  stroke="#F59E0B"
                  strokeWidth="1.5"
                  strokeOpacity="0.65"
                />
                <defs>
                  <linearGradient id="nyStarGrad" x1="0" y1="0" x2="120" y2="120">
                    <stop offset="0%" stopColor="#FEF3C7" />
                    <stop offset="50%" stopColor="#DBEAFE" />
                    <stop offset="100%" stopColor="#FDE68A" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Outward shiner burst from the emblem */}
              {emblemBurst.map((b, i) => (
                <span
                  key={`b-${i}`}
                  className="ny-burst-piece"
                  aria-hidden="true"
                  style={
                    {
                      width: b.w,
                      height: b.h,
                      background: b.color,
                      '--tx': b.tx,
                      '--ty': b.ty,
                      '--rot': b.rot,
                      '--dur': b.dur,
                    } as React.CSSProperties
                  }
                />
              ))}

              {/* Clean CodeOn Logo Emblem (no side poppers) */}
              <div className="ny-emblem-core">
                <img src="/images/logo-dark.png" alt="CodeOn Ventures" className="ny-emblem-logo" />
              </div>
            </div>

            <div className="ny-banner">
              <span>★</span>
              <span>{holiday.name} · CodeOn Ventures Ltd</span>
              <span>★</span>
            </div>
          </div>

          <div className="ny-badge">{holiday.badge}</div>

          <h2 id="nyTitle" className="ny-title">
            {holiday.headline}
            <span className="ny-year">{ugandaNow.year}</span>
          </h2>

          <p className="ny-msg">{holiday.message}</p>
          <div className="ny-date mono">{ugandaNow.dateLabel} (Kampala, UG)</div>

          <div className="ny-stats">
            <div>
              <strong>{impact.schools}+</strong>
              <span>Schools</span>
            </div>
            <i aria-hidden="true" />
            <div>
              <strong>{impact.universities}</strong>
              <span>Universities</span>
            </div>
            <i aria-hidden="true" />
            <div>
              <strong>{(impact.pupils + impact.students).toLocaleString()}+</strong>
              <span>Learners</span>
            </div>
          </div>

          <div className="ny-timer-bar" aria-hidden="true">
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}
