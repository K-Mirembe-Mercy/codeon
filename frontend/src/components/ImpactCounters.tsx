import { useEffect, useRef, useState } from 'react';
import { useSiteData } from '../lib/siteData';
import { BotanicalDecor } from './BotanicalDecor';
import { Icon } from './Icon';

type ImpactTab = 'overview' | 'schools' | 'universities' | 'map' | 'timeline';

interface CounterSpec {
  key: 'schools' | 'universities' | 'pupils' | 'students';
  label: string;
  suffix: string;
  target: number;
  note: string;
  pill: string;
  pillTone?: 'blue' | 'green';
  progress?: number;
  chart: 'spark' | 'donut' | 'bars' | 'trend';
  decor: 'card-rose' | 'card-morpho' | 'card-daisy' | 'card-blossom';
  icon: string;
  breakdown: {
    heading: string;
    summary: string;
    bullets: string[];
  };
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function AnimatedNumber({ target, suffix, active, reduced }: { target: number; suffix: string; active: boolean; reduced: boolean }) {
  const [val, setVal] = useState(() => (reduced ? target : 0));

  useEffect(() => {
    if (reduced) {
      setVal(target);
      return;
    }
    if (!active) return;
    let raf = 0;
    const start = performance.now();
    const duration = 1500;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active, target, reduced]);

  const showSuffix = suffix && (reduced || val >= target);
  return (
    <span className="impact-num tabular-nums">
      {val.toLocaleString()}
      <span className={`impact-suffix ${showSuffix ? 'is-shown' : ''}`} aria-hidden={!showSuffix}>
        {suffix || '\u00A0'}
      </span>
    </span>
  );
}

function MiniChart({ type }: { type: CounterSpec['chart'] }) {
  if (type === 'spark') {
    return (
      <svg className="impact-mini-chart" viewBox="0 0 76 28" fill="none" aria-hidden="true">
        <path
          d="M3 22 C13 20, 18 14, 28 16 C38 18, 44 10, 54 9 C62 8, 67 4, 73 3"
          stroke="url(#sparkGrad)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M3 22 C13 20, 18 14, 28 16 C38 18, 44 10, 54 9 C62 8, 67 4, 73 3 L73 27 L3 27 Z"
          fill="url(#sparkFill)"
        />
        <defs>
          <linearGradient id="sparkGrad" x1="3" y1="22" x2="73" y2="3" gradientUnits="userSpaceOnUse">
            <stop stopColor="#69a5e6" />
            <stop offset="1" stopColor="#2b64b3" />
          </linearGradient>
          <linearGradient id="sparkFill" x1="38" y1="3" x2="38" y2="27" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4f92db" stopOpacity="0.24" />
            <stop offset="1" stopColor="#4f92db" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (type === 'donut') {
    return (
      <svg className="impact-mini-chart impact-mini-chart--donut" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="13" stroke="rgba(72,130,192,0.22)" strokeWidth="4.5" />
        <circle
          cx="18"
          cy="18"
          r="13"
          stroke="#2f6cb8"
          strokeWidth="4.5"
          strokeDasharray="62 82"
          strokeLinecap="round"
          transform="rotate(-90 18 18)"
        />
      </svg>
    );
  }
  if (type === 'bars') {
    const heights = [7, 11, 9, 15, 19, 23];
    return (
      <svg className="impact-mini-chart" viewBox="0 0 66 28" fill="none" aria-hidden="true">
        {heights.map((h, i) => (
          <rect
            key={i}
            x={4 + i * 10}
            y={26 - h}
            width="6"
            height={h}
            rx="2.5"
            fill={i >= 4 ? '#3574c4' : '#8fbce8'}
          />
        ))}
      </svg>
    );
  }
  return (
    <svg className="impact-mini-chart" viewBox="0 0 76 28" fill="none" aria-hidden="true">
      <path
        d="M4 23 L20 15 L34 19 L50 8 L63 11 L73 4"
        stroke="#2f6cb8"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="73" cy="4" r="2.8" fill="#2459a8" />
    </svg>
  );
}

const HUBS = [
  { name: 'Kampala Central', schools: 11, unis: 3, learners: '2,100+', x: 48, y: 58, focus: 'HQ, Student Dev Agency & flagship school coding clubs' },
  { name: 'Wakiso & Entebbe', schools: 7, unis: 1, learners: '1,150+', x: 38, y: 66, focus: 'Weekend bootcamps & primary STEM labs' },
  { name: 'Mukono', schools: 4, unis: 1, learners: '680+', x: 60, y: 56, focus: 'University chapter & secondary workshops' },
  { name: 'Jinja', schools: 3, unis: 0, learners: '420+', x: 72, y: 54, focus: 'Regional school outreach & teacher mentorship' },
  { name: 'Mbarara & Gulu', schools: 2, unis: 1, learners: '850+', x: 25, y: 42, focus: 'Inter-university hackathons & remote cohorts' },
];

const TIMELINE = [
  { year: '2023', title: 'First School Coding Clubs', detail: 'Launched hands-on HTML/CSS & Python sessions across 6 Kampala schools.' },
  { year: '2024', title: 'Student Dev Agency & Chapters', detail: 'Formed university builder chapters and shipped first client web platforms.' },
  { year: '2025', title: 'National Hackathons & Charter', detail: 'Expanded to 15+ schools, 4 universities, and published The CodeOn Charter.' },
  { year: '2026', title: 'Verified Reach & Self-Funding Flywheel', detail: 'Reached 27 schools, 6 universities, 4,500+ pupils, and 700+ tertiary builders.' },
];

export function ImpactCounters({ compact = false }: { compact?: boolean }) {
  const { data } = useSiteData();
  const { impact } = data;
  const reduced = usePrefersReducedMotion();
  const [triggered, setTriggered] = useState(false);
  const [activeTab, setActiveTab] = useState<ImpactTab>('overview');
  const [expandedKey, setExpandedKey] = useState<CounterSpec['key'] | null>(null);
  const [selectedHub, setSelectedHub] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced || triggered) return;
    const el = gridRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setTriggered(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setTriggered(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduced, triggered]);

  const specs: CounterSpec[] = [
    {
      key: 'schools',
      label: 'Schools reached',
      suffix: '',
      target: impact.schools,
      note: 'Primary & secondary schools visited',
      pill: '+12 new in 2026',
      pillTone: 'blue',
      progress: 78,
      chart: 'spark',
      decor: 'card-rose',
      icon: 'building',
      breakdown: {
        heading: 'Primary & Secondary School Outreach',
        summary: 'Practical coding workshops, Scratch & Python clubs, and career mentorship delivered directly in classrooms.',
        bullets: ['18 secondary schools with active coding clubs', '9 primary schools introduced to foundational logic', '100% free access for partner schools via the flywheel'],
      },
    },
    {
      key: 'universities',
      label: 'Universities reached',
      suffix: '',
      target: impact.universities,
      note: 'Campus chapters & hackathons',
      pill: '4 active chapters',
      pillTone: 'blue',
      chart: 'donut',
      decor: 'card-morpho',
      icon: 'award',
      breakdown: {
        heading: 'University Chapters & Hackathons',
        summary: 'Peer-led engineering communities bridging lecture theory with production software delivery.',
        bullets: ['4 active campus chapters running weekly build nights', 'Cross-campus hackathons solving local civic & business challenges', 'Direct mentorship pipeline into the Student Dev Agency'],
      },
    },
    {
      key: 'pupils',
      label: 'Pupils reached',
      suffix: '+',
      target: impact.pupils,
      note: 'Primary & secondary learners',
      pill: '↗ +22% YoY',
      pillTone: 'green',
      chart: 'bars',
      decor: 'card-daisy',
      icon: 'users',
      breakdown: {
        heading: 'Primary & Secondary Learners',
        summary: 'Young learners building their first websites, games, and problem-solving projects with CodeOn mentors.',
        bullets: ['22% year-over-year growth in learner participation', 'Balanced gender participation across outreach cohorts', 'Hands-on project showcases at the end of every term'],
      },
    },
    {
      key: 'students',
      label: 'Students reached',
      suffix: '+',
      target: impact.students,
      note: 'University & tertiary builders',
      pill: '120+ projects built',
      pillTone: 'blue',
      chart: 'trend',
      decor: 'card-blossom',
      icon: 'code',
      breakdown: {
        heading: 'University & Tertiary Builders',
        summary: 'Student developers shipping real client software, open-source tools, and community platforms.',
        bullets: ['120+ software prototypes and production projects built', 'Paid agency apprenticeships funded by client work', 'Open code reviews, design sprints, and technical writing'],
      },
    },
  ];

  const expandedSpec = specs.find((s) => s.key === expandedKey) || null;

  const tabs: { id: ImpactTab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Live Overview', icon: 'sparkles' },
    { id: 'schools', label: 'Schools', icon: 'building' },
    { id: 'universities', label: 'Universities', icon: 'award' },
    { id: 'map', label: 'Impact Map', icon: 'globe' },
    { id: 'timeline', label: 'Timeline', icon: 'calendar' },
  ];

  return (
    <div className="impact-block">
      {!compact && (
        <div className="impact-toolbar">
          <div className="impact-tabs filter-pills" role="tablist" aria-label="Impact data views">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={activeTab === t.id}
                className={`filter-pill ${activeTab === t.id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                <Icon name={t.icon} size={15} />
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`btn-glass impact-map-toggle ${activeTab === 'map' ? 'is-active' : ''}`}
            onClick={() => setActiveTab(activeTab === 'map' ? 'overview' : 'map')}
          >
            <span>{activeTab === 'map' ? 'Back to Overview' : 'Interactive Map View'}</span>
            <Icon name="globe" size={15} />
          </button>
        </div>
      )}

      {(compact || activeTab === 'overview') && (
        <div key="overview" className="co-tab-panel">
          <div className="impact-grid" ref={gridRef}>
            {specs.map((s) => {
              const isSelected = expandedKey === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  className={`glass-card stat-tile impact-card ${isSelected ? 'is-expanded' : ''}`}
                  onClick={() => !compact && setExpandedKey(isSelected ? null : s.key)}
                  aria-expanded={!compact ? isSelected : undefined}
                >
                  <BotanicalDecor variant={s.decor} />
                  <div className="impact-card__top">
                    <span className="impact-icon-badge" aria-hidden="true">
                      <Icon name={s.icon} size={18} />
                    </span>
                    <AnimatedNumber target={s.target} suffix={s.suffix} active={triggered} reduced={reduced} />
                  </div>
                  <div className="impact-label">{s.label}</div>
                  {!compact && <div className="impact-sub">{s.note}</div>}
                  {!compact && (
                    <div className="impact-card__foot">
                      <div className="impact-pill-col">
                        <span className={`impact-mini-pill ${s.pillTone === 'green' ? 'is-green' : ''}`}>
                          {s.pill}
                        </span>
                        {s.progress !== undefined && (
                          <span className="impact-progress" aria-hidden="true">
                            <span style={{ width: `${s.progress}%` }} />
                          </span>
                        )}
                      </div>
                      <MiniChart type={s.chart} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {!compact && expandedSpec && (
            <div className="glass-card card-pad impact-breakdown" role="region" aria-label={expandedSpec.breakdown.heading}>
              <div className="impact-breakdown__head">
                <div>
                  <div className="eyebrow">Detailed Breakdown</div>
                  <h3>{expandedSpec.breakdown.heading}</h3>
                </div>
                <button type="button" className="btn-glass" onClick={() => setExpandedKey(null)}>
                  Close <Icon name="close" size={14} />
                </button>
              </div>
              <p className="muted" style={{ margin: '8px 0 14px' }}>{expandedSpec.breakdown.summary}</p>
              <ul className="check-list">
                {expandedSpec.breakdown.bullets.map((b) => (
                  <li key={b}><Icon name="check" size={15} /> {b}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {!compact && activeTab === 'schools' && (
        <div key="schools" className="co-tab-panel glass-card card-pad impact-subview">
          <div className="impact-subview__grid">
            <div>
              <div className="eyebrow">School Outreach · {impact.schools} Institutions</div>
              <h3>Primary &amp; Secondary Coding Labs</h3>
              <p className="muted">
                CodeOn mentors visit partner schools weekly to run practical web, Python, and computational thinking sessions.
              </p>
              <ul className="check-list">
                <li><Icon name="check" size={15} /> 18 Secondary schools with active coding clubs</li>
                <li><Icon name="check" size={15} /> 9 Primary schools in foundational Scratch &amp; logic tracks</li>
                <li><Icon name="check" size={15} /> +12 new schools onboarded in 2026</li>
              </ul>
            </div>
            <div className="impact-bars-list">
              {[
                { label: 'Web Foundations (HTML/CSS)', pct: 86 },
                { label: 'Python & Problem Solving', pct: 72 },
                { label: 'Scratch & Visual Logic', pct: 64 },
                { label: 'Teacher Co-Mentorship', pct: 58 },
              ].map((row) => (
                <div key={row.label} className="impact-bar-row">
                  <div className="impact-bar-row__meta">
                    <span>{row.label}</span>
                    <span className="mono">{row.pct}%</span>
                  </div>
                  <div className="impact-progress"><span style={{ width: `${row.pct}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!compact && activeTab === 'universities' && (
        <div key="universities" className="co-tab-panel glass-card card-pad impact-subview">
          <div className="impact-subview__grid">
            <div>
              <div className="eyebrow">Campus Network · {impact.universities} Universities</div>
              <h3>Student Builders &amp; Chapters</h3>
              <p className="muted">
                Four active campus chapters host peer code reviews, design critiques, and inter-university hackathons feeding directly into our Student Dev Agency.
              </p>
              <ul className="check-list">
                <li><Icon name="check" size={15} /> {impact.students.toLocaleString()}+ university &amp; tertiary builders engaged</li>
                <li><Icon name="check" size={15} /> 120+ student-built software projects shipped</li>
                <li><Icon name="check" size={15} /> Paid client apprenticeships through CodeOn Agency</li>
              </ul>
            </div>
            <div className="impact-chapter-cards">
              {[
                { title: 'Weekly Build Nights', stat: '4 chapters', note: 'Peer mentorship & live shipping' },
                { title: 'Campus Hackathons', stat: '12+ sprints', note: 'Civic, fintech & edtech prototypes' },
                { title: 'Agency Pipeline', stat: '100% real', note: 'Production client deployments' },
              ].map((c) => (
                <div key={c.title} className="glass-card card-pad">
                  <span className="badge">{c.stat}</span>
                  <h4 style={{ margin: '8px 0 4px' }}>{c.title}</h4>
                  <p className="muted" style={{ margin: 0, fontSize: '0.88rem' }}>{c.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!compact && activeTab === 'map' && (
        <div key="map" className="co-tab-panel glass-card card-pad impact-subview">
          <div className="impact-subview__grid">
            <div className="impact-map-canvas" role="img" aria-label="Interactive Uganda community footprint map">
              <svg viewBox="0 0 100 90" className="impact-map-svg">
                <path
                  d="M28 16 C44 10, 68 14, 78 28 C86 42, 82 64, 68 74 C52 84, 30 80, 20 66 C12 52, 16 26, 28 16 Z"
                  fill="rgba(217, 237, 255, 0.72)"
                  stroke="rgba(56, 114, 178, 0.35)"
                  strokeWidth="1.2"
                />
                {HUBS.map((h, i) => (
                  <g
                    key={h.name}
                    className={`impact-map-node ${selectedHub === i ? 'is-active' : ''}`}
                    onClick={() => setSelectedHub(i)}
                    style={{ cursor: 'pointer' }}
                  >
                    <circle cx={h.x} cy={h.y} r={selectedHub === i ? 5.5 : 3.8} fill={selectedHub === i ? '#2459a8' : '#5394d8'} />
                    <circle cx={h.x} cy={h.y} r={selectedHub === i ? 9 : 6} fill="rgba(36, 89, 168, 0.16)" />
                    <text x={h.x} y={h.y - 7} textAnchor="middle" fontSize="3.4" fill="#102b52" fontWeight="600">
                      {h.name.split(' ')[0]}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            <div>
              <div className="eyebrow">Regional Footprint</div>
              <h3>{HUBS[selectedHub].name}</h3>
              <p className="muted">{HUBS[selectedHub].focus}</p>
              <div className="impact-hub-stats">
                <span className="badge">{HUBS[selectedHub].schools} Schools</span>
                <span className="badge">{HUBS[selectedHub].unis} Universities</span>
                <span className="badge">{HUBS[selectedHub].learners} Learners</span>
              </div>
              <div className="filter-pills" style={{ marginTop: 14 }}>
                {HUBS.map((h, i) => (
                  <button
                    key={h.name}
                    type="button"
                    className={`filter-pill ${selectedHub === i ? 'is-active' : ''}`}
                    onClick={() => setSelectedHub(i)}
                  >
                    {h.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {!compact && activeTab === 'timeline' && (
        <div key="timeline" className="co-tab-panel glass-card card-pad impact-subview">
          <div className="eyebrow">Growth Trajectory</div>
          <h3 style={{ marginBottom: 14 }}>From first classroom visits to a nationwide builder community</h3>
          <div className="impact-timeline">
            {TIMELINE.map((item) => (
              <div key={item.year} className="impact-timeline__item">
                <span className="impact-timeline__year mono">{item.year}</span>
                <div>
                  <strong>{item.title}</strong>
                  <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.92rem' }}>{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="impact-footnote">
        <span>
          Company-reported figures. Interactive counters update in real-time. {!compact && 'Click any card to expand.'}
        </span>
        {impact.last_updated && (
          <span className="badge impact-live-badge">
            <span className="dot" aria-hidden="true" />
            LAST UPDATED: {impact.last_updated} · LIVE DATA
          </span>
        )}
      </div>
    </div>
  );
}
