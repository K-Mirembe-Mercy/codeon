import { useState } from 'react';
import { Link } from 'react-router-dom';
import { openGuide } from '../components/ChatWidget';
import { openPalette } from '../components/CommandPalette';
import { Icon } from '../components/Icon';
import { Img } from '../components/Img';
import { ImpactCounters } from '../components/ImpactCounters';
import { BotanicalDecor } from '../components/BotanicalDecor';
import { HolidayPopup } from '../components/HolidayPopup';
import { Lightbox, type LightboxPhoto } from '../components/Lightbox';
import { FLYWHEEL } from '../data/fallbackData';
import { useSeo } from '../lib/seo';
import { useSiteData } from '../lib/siteData';

export function HomePage() {
  const { data } = useSiteData();
  const s = data.settings;
  useSeo('', s.hero_subheadline, '/');

  const [codeOut, setCodeOut] = useState(false);
  const [lbIdx, setLbIdx] = useState<number | null>(null);

  const outreachPhotos = data.gallery.filter((g) => g.album === 'outreach').slice(0, 6);
  const lbPhotos: LightboxPhoto[] = outreachPhotos.map((g) => ({
    src: g.image_url,
    alt: g.caption || g.title,
    caption: g.title,
  }));

  const featuredProjects = data.projects.filter((p) => p.featured).slice(0, 3);
  const latestUpdates = data.articles.slice(0, 3);
  const upcomingEvents = data.events.filter((e) => e.status === 'Upcoming').slice(0, 2);

  return (
    <div className="page-stack">
      <HolidayPopup />
      {/* Hero */}
      <section className="stage-panel hero-panel">
        <div className="hero-grid-layout">
          <div className="hero-copy">
            <div className="status-pill">
              <span className="dot" />
              <span>{s.tagline || 'Build. Solve. Belong.'} · {s.address || 'Kampala, Uganda'}</span>
            </div>

            <h1 className="hero-headline hero-headline--balanced">
              {s.hero_headline || 'Building technology. Solving real problems. Creating opportunities.'}
            </h1>

            <p className="hero-lead">{s.hero_subheadline}</p>

            <div className="cta-row">
              <Link to="/work" className="btn-solid">
                Explore Our Work <Icon name="arrow" size={17} />
              </Link>
              <Link to="/contact?type=Partners" className="btn-glass">
                Partner With Us <Icon name="handshake" size={17} />
              </Link>
              <button type="button" className="btn-glass" onClick={() => openGuide()}>
                <Icon name="sparkles" size={17} /> Ask CodeOn Assistant
              </button>
            </div>

            <button
              type="button"
              className="hero-search-bar"
              onClick={() => openPalette()}
              aria-label="Search CodeOn pages, projects, or ask AI"
            >
              <Icon name="search" size={19} />
              <span>Search CodeOn pages, work, events, or ask AI…</span>
              <kbd className="kbd">Ctrl + K</kbd>
            </button>

            <div className="hero-chips">
              <Link to="/contact?type=Clients">#start-a-project</Link>
              <Link to="/events">#events</Link>
              <Link to="/contact?type=Schools">#school-visits</Link>
              <Link to="/team">#meet-the-team</Link>
            </div>
          </div>

          <div className="hero-aside">
            <div className="code-card glass-card">
              <div className="code-card__head">
                <span className="code-card__dots" aria-hidden="true">
                  <i /><i /><i />
                </span>
                <span className="mono">codeon.ts</span>
                <button type="button" className="code-run-btn" onClick={() => setCodeOut((o) => !o)}>
                  {codeOut ? 'Code' : '▶ Run'}
                </button>
              </div>
              {codeOut ? (
                <pre className="code-card__pre code-card__out" aria-live="polite">
                  {`> We build software\n> We solve problems\n> We belong to each other\n\n// Kampala · ${data.impact.schools} schools · ${data.impact.universities} universities`}
                </pre>
              ) : (
                <pre className="code-card__pre">
                  <code>
                    <span className="tok-k">const</span> we = {'{\n'}
                    {'  '}build: <span className="tok-s">"software"</span>,{'\n'}
                    {'  '}solve: <span className="tok-s">"problems"</span>,{'\n'}
                    {'  '}belong: <span className="tok-s">"to each other"</span>{'\n'}
                    {'}'};{'\n'}
                    <span className="tok-k">for</span> (<span className="tok-k">const</span> k <span className="tok-k">in</span> we){'\n'}
                    {'  '}console.<span className="tok-b">log</span>(<span className="tok-s">"We"</span>, k, we[k]);
                  </code>
                </pre>
              )}
            </div>

            <div className="glass-card card-pad hero-quote-card">
              <div className="eyebrow">Core Philosophy</div>
              <p className="hero-quote-title">“{s.philosophy || 'Local Minds Solve Local Problems Best'}”</p>
              <p className="muted" style={{ fontSize: '0.95rem', margin: 0 }}>{s.hero_note}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Counters */}
      <section className="stage-panel impact-stage">
        <BotanicalDecor variant="butterfly-blue" className="co-decor--stage-butterfly" />
        <div className="section-head">
          <div>
            <div className="eyebrow-row">
              <div className="eyebrow">Verified Reach &amp; Outreach</div>
              <span className="impact-live-pill">
                <span className="dot" aria-hidden="true" /> LIVE
              </span>
              <BotanicalDecor variant="butterfly-sm" className="co-decor--inline-butterfly" />
            </div>
            <h2 className="section-title">Real classrooms. Real builders. Real impact.</h2>
            <p className="muted impact-lead">
              Explore our interactive community footprint across Uganda. Click on any card for detailed breakdowns.
            </p>
          </div>
          <Link to="/impact" className="btn-glass">
            Full Impact &amp; Charter <Icon name="arrow" size={16} />
          </Link>
        </div>
        <ImpactCounters />
      </section>

      {/* 3-Pillar Self-Funding Flywheel */}
      <section className="stage-panel">
        <div className="section-head">
          <div>
            <div className="eyebrow">The Self-Funding Flywheel</div>
            <h2 className="section-title">Three pillars that power each other.</h2>
          </div>
          <Link to="/what-we-do" className="btn-glass">
            What We Do <Icon name="arrow" size={16} />
          </Link>
        </div>
        <div className="grid-3col">
          {FLYWHEEL.map((p, idx) => (
            <Link key={p.key} to={p.to} className="glass-card card-pad flywheel-card">
              <div className="flywheel-card__top">
                <span className="arm-tile">
                  <Icon name={p.icon} size={24} />
                </span>
                <span className="badge">Pillar 0{idx + 1} · {p.kicker}</span>
              </div>
              <h3>{p.title}</h3>
              <p className="muted">{p.text}</p>
              <span className="link-inline">Explore {p.title} <Icon name="arrow" size={15} /></span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Work */}
      <section className="stage-panel">
        <div className="section-head">
          <div>
            <div className="eyebrow">Featured Work</div>
            <h2 className="section-title">Production software and prototypes shipped by CodeOn.</h2>
          </div>
          <Link to="/work" className="btn-glass">
            View All Case Studies <Icon name="arrow" size={16} />
          </Link>
        </div>
        <div className="grid-3col">
          {featuredProjects.map((proj) => (
            <article key={proj.id} className="glass-card work-card">
              <div className="work-card__media">
                <Img src={proj.image_url} alt={proj.title} sizes="(min-width: 960px) 30vw, 92vw" />
              </div>
              <div className="card-pad">
                <div className="work-card__meta">
                  <span className={`status-badge status-badge--${proj.status.toLowerCase().replace(/\s+/g, '-')}`}>
                    {proj.status}
                  </span>
                  <span className="muted" style={{ fontSize: '0.82rem' }}>{proj.category}</span>
                </div>
                <h3>{proj.title}</h3>
                <p className="muted">{proj.solution}</p>
                <div className="tech-line">{proj.technologies}</div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Community & Outreach Photo Strip */}
      <section className="stage-panel">
        <div className="section-head">
          <div>
            <div className="eyebrow">Education &amp; Community</div>
            <h2 className="section-title">Inside classrooms and chapters across Uganda.</h2>
          </div>
          <div className="cta-row" style={{ margin: 0 }}>
            <Link to="/outreach" className="btn-glass">Outreach Programme</Link>
            <Link to="/community" className="btn-glass">Community</Link>
          </div>
        </div>
        <div className="gallery-grid">
          {outreachPhotos.map((g, i) => (
            <button key={g.id} type="button" className="glass-card gallery-card-btn" onClick={() => setLbIdx(i)}>
              <div className="gallery-thumb">
                <Img src={g.image_url} alt={g.caption || g.title} sizes="(min-width: 1024px) 28vw, 45vw" />
              </div>
              <div className="gallery-card-btn__cap">{g.title}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Past Partnerships (strict total dynamically computed) */}
      <section className="stage-panel">
        <div className="section-head">
          <div>
            <div className="eyebrow">Past Partnerships · {data.partners.total} Total</div>
            <h2 className="section-title">Organisations and communities we have worked with.</h2>
            <p className="muted" style={{ marginTop: 6 }}>
              Past partnerships do not imply ongoing endorsement. Want to collaborate next?
            </p>
          </div>
          <Link to="/partners" className="btn-glass">
            All {data.partners.total} Partners <Icon name="arrow" size={16} />
          </Link>
        </div>
        <div className="partners-grid">
          {data.partners.items.map((partner, i) => (
            <div key={partner.id} className="glass-card card-pad partner-card">
              <div className="partner-card__num mono">0{i + 1}</div>
              <h3>{partner.name}</h3>
              {partner.category && <span className="badge">{partner.category}</span>}
              {partner.website_url && (
                <a href={partner.website_url} target="_blank" rel="noopener" className="link-inline" style={{ marginTop: 8 }}>
                  Visit <Icon name="external" size={14} />
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Latest Updates (Newsroom + Events) */}
      <section className="stage-panel">
        <div className="section-head">
          <div>
            <div className="eyebrow">Latest Updates</div>
            <h2 className="section-title">Newsroom stories &amp; community events.</h2>
          </div>
          <div className="cta-row" style={{ margin: 0 }}>
            <Link to="/newsroom" className="btn-glass">Newsroom</Link>
            <Link to="/events" className="btn-glass">Events</Link>
          </div>
        </div>
        {upcomingEvents.length > 0 && (
          <div className="glass-card card-pad" style={{ marginBottom: 20 }}>
            <div className="badge badge-clay" style={{ marginBottom: 8 }}>Upcoming Event</div>
            <div className="section-head" style={{ marginBottom: 0 }}>
              <div>
                <h3 style={{ margin: '0 0 4px' }}>{upcomingEvents[0].title}</h3>
                <p className="muted" style={{ margin: 0 }}>{upcomingEvents[0].date_str} · {upcomingEvents[0].location}</p>
              </div>
              <Link to="/events" className="btn-solid">Register <Icon name="arrow" size={15} /></Link>
            </div>
          </div>
        )}
        <div className="grid-3col">
          {latestUpdates.map((art) => {
            const base = art.section === 'Insights' ? '/insights' : '/newsroom';
            return (
              <Link key={art.id} to={`${base}/${art.slug}`} className="glass-card work-card">
                <div className="work-card__media">
                  <Img src={art.image_url} alt={art.title} />
                </div>
                <div className="card-pad">
                  <span className="badge" style={{ marginBottom: 10 }}>{art.section}</span>
                  <h3>{art.title}</h3>
                  <p className="muted">{art.summary}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <Lightbox photos={lbPhotos} index={lbIdx} onChange={setLbIdx} />
    </div>
  );
}
