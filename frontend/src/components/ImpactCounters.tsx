import { useEffect, useRef, useState } from 'react';
import { useSiteData } from '../lib/siteData';

interface CounterSpec {
  key: 'schools' | 'universities' | 'pupils' | 'students';
  label: string;
  suffix: string;
  target: number;
  note: string;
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

export function ImpactCounters({ compact = false }: { compact?: boolean }) {
  const { data } = useSiteData();
  const { impact } = data;
  const reduced = usePrefersReducedMotion();
  const [triggered, setTriggered] = useState(false);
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
    { key: 'schools', label: 'Schools reached', suffix: '', target: impact.schools, note: 'Primary & secondary schools visited' },
    { key: 'universities', label: 'Universities reached', suffix: '', target: impact.universities, note: 'Campus chapters & hackathons' },
    { key: 'pupils', label: 'Pupils reached', suffix: '+', target: impact.pupils, note: 'Primary & secondary learners' },
    { key: 'students', label: 'Students reached', suffix: '+', target: impact.students, note: 'University & tertiary builders' },
  ];

  return (
    <div className="impact-block">
      <div className="impact-grid" ref={gridRef}>
        {specs.map((s) => (
          <div key={s.key} className="glass-card stat-tile impact-card">
            <AnimatedNumber target={s.target} suffix={s.suffix} active={triggered} reduced={reduced} />
            <div className="impact-label">{s.label}</div>
            {!compact && <div className="impact-sub">{s.note}</div>}
          </div>
        ))}
      </div>
      <div className="impact-footnote">
        <span>
          Company-reported figures. Each counter tracks a separate, non-overlapping group.
        </span>
        {impact.last_updated && <span className="badge">Last updated: {impact.last_updated}</span>}
      </div>
    </div>
  );
}
