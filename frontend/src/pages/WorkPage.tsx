import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Img } from '../components/Img';
import { useSeo } from '../lib/seo';
import { useSiteData } from '../lib/siteData';
import type { ProjectStatus } from '../lib/types';

const STATUSES: ('All' | ProjectStatus)[] = ['All', 'Live', 'Completed', 'In Progress', 'Prototype', 'Concept'];

export function WorkPage() {
  const { data } = useSiteData();
  const [filter, setFilter] = useState<'All' | ProjectStatus>('All');
  useSeo('Our Work', 'Filterable case studies from CodeOn Ventures: challenge, role, solution, stack and outcomes.', '/work');

  const items = useMemo(
    () => (filter === 'All' ? data.projects : data.projects.filter((p) => p.status === filter)),
    [data.projects, filter],
  );

  return (
    <div className="page-stack">
      <section className="stage-panel">
        <div className="crumbs"><Link to="/">Home</Link> / <span>Our Work</span></div>
        <div className="status-pill"><span className="dot" /> CASE STUDIES &amp; PROTOTYPES</div>
        <h1 className="subpage-headline">Software shipped and problems tackled.</h1>
        <p className="hero-lead">
          Every case study clearly distinguishes between live production platforms, completed projects, ongoing work and
          prototypes.
        </p>

        <div className="filter-pills" role="tablist" aria-label="Filter projects by status">
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              role="tab"
              aria-selected={filter === st}
              className={`filter-pill ${filter === st ? 'is-active' : ''}`}
              onClick={() => setFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="case-list">
          {items.length === 0 ? (
            <div className="glass-card card-pad muted">No projects under “{filter}” right now.</div>
          ) : (
            items.map((p) => (
              <article key={p.id} className="glass-card card-pad-lg case-card">
                <div className="case-card__media">
                  <Img src={p.image_url} alt={p.title} sizes="(min-width: 900px) 34vw, 92vw" />
                </div>
                <div className="case-card__body">
                  <div className="work-card__meta">
                    <span className={`status-badge status-badge--${p.status.toLowerCase().replace(/\s+/g, '-')}`}>
                      {p.status}
                    </span>
                    {p.category && <span className="badge">{p.category}</span>}
                  </div>
                  <h2>{p.title}</h2>
                  <dl className="case-dl">
                    <div><dt>Challenge</dt><dd>{p.challenge}</dd></div>
                    <div><dt>CodeOn’s Role</dt><dd>{p.role}</dd></div>
                    <div><dt>Solution</dt><dd>{p.solution}</dd></div>
                    <div><dt>Technologies</dt><dd className="mono" style={{ fontSize: '0.88rem' }}>{p.technologies}</dd></div>
                    <div><dt>Measurable Outcome</dt><dd><strong>{p.outcome}</strong></dd></div>
                  </dl>
                </div>
              </article>
            ))
          )}
        </div>

        <div className="glass-card card-pad-lg section-block" style={{ textAlign: 'center' }}>
          <h2 className="section-title">Have a software challenge?</h2>
          <p className="muted" style={{ maxWidth: 560, margin: '8px auto 18px' }}>
            Send us your idea and our Student Dev Agency will scope it with you from discovery to handover.
          </p>
          <Link to="/contact?type=Clients" className="btn-solid">
            Start a Project <Icon name="arrow" size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
