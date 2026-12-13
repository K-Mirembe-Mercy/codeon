import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Img } from '../components/Img';
import { Lightbox, type LightboxPhoto } from '../components/Lightbox';
import { Markdown } from '../lib/markdown';
import { useSeo } from '../lib/seo';
import { useSiteData } from '../lib/siteData';

export function ArticlesPage({ section }: { section: 'Insights' | 'Newsroom' }) {
  const { slug } = useParams();
  const { data } = useSiteData();
  const list = data.articles.filter((a) => a.section === section);
  const base = section === 'Insights' ? '/insights' : '/newsroom';
  const current = slug ? list.find((a) => a.slug === slug) : undefined;

  useSeo(
    current ? current.title : section === 'Insights' ? 'Insights & Research' : 'Newsroom',
    current ? current.summary : `Read ${section.toLowerCase()} from CodeOn Ventures Ltd.`,
    current ? `${base}/${current.slug}` : base,
  );

  if (slug) {
    if (!current) {
      return (
        <section className="stage-panel">
          <div className="crumbs"><Link to="/">Home</Link> / <Link to={base}>{section}</Link></div>
          <h1 className="subpage-headline">Article not found</h1>
          <Link to={base} className="btn-solid">Back to {section}</Link>
        </section>
      );
    }
    return (
      <section className="stage-panel">
        <div className="crumbs"><Link to="/">Home</Link> / <Link to={base}>{section}</Link> / <span>{current.title}</span></div>
        <span className="badge" style={{ marginBottom: 12 }}>{current.section}</span>
        <h1 className="subpage-headline">{current.title}</h1>
        {current.published_at && (
          <p className="mono muted" style={{ fontSize: '0.86rem' }}>
            Published {new Date(current.published_at).toLocaleDateString()}
          </p>
        )}
        {current.image_url && (
          <div className="article-hero-media">
            <Img src={current.image_url} alt={current.title} eager />
          </div>
        )}
        <div className="glass-card card-pad-lg" style={{ maxWidth: 820 }}>
          <Markdown source={current.content_md} />
        </div>
        <div style={{ marginTop: 24 }}>
          <Link to={base} className="btn-glass">← Back to {section}</Link>
        </div>
      </section>
    );
  }

  return (
    <div className="page-stack">
      <section className="stage-panel">
        <div className="crumbs"><Link to="/">Home</Link> / <span>{section}</span></div>
        <div className="status-pill"><span className="dot" /> {section.toUpperCase()}</div>
        <h1 className="subpage-headline">
          {section === 'Insights' ? 'Technical writing, ideas and field lessons.' : 'Announcements and milestones.'}
        </h1>
        <div className="grid-2col section-block">
          {list.map((a) => (
            <Link key={a.id} to={`${base}/${a.slug}`} className="glass-card work-card">
              <div className="work-card__media"><Img src={a.image_url} alt={a.title} /></div>
              <div className="card-pad">
                <div className="work-card__meta">
                  <span className="badge">{a.section}</span>
                  {a.published_at && <span className="muted mono" style={{ fontSize: '0.8rem' }}>{a.published_at.slice(0, 10)}</span>}
                </div>
                <h2>{a.title}</h2>
                <p className="muted">{a.summary}</p>
                <span className="link-inline">Read more <Icon name="arrow" size={14} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export function TeamPage() {
  const { data } = useSiteData();
  useSeo('Team', 'Founder Kafeero Mirembe Mercy and the collective leadership running CodeOn Ventures.', '/team');

  const founder = data.team.find((t) => t.is_founder);
  const leads = data.team.filter((t) => !t.is_founder);
  const teamPhotos = data.gallery.filter((g) => g.album === 'team');
  const lbPhotos: LightboxPhoto[] = teamPhotos.map((g) => ({ src: g.image_url, alt: g.caption || g.title, caption: g.title }));
  const [lbIdx, setLbIdx] = useState<number | null>(null);

  return (
    <div className="page-stack">
      <section className="stage-panel">
        <div className="crumbs"><Link to="/">Home</Link> / <span>Team</span></div>
        <div className="status-pill"><span className="dot" /> CODEON TEAM</div>
        <h1 className="subpage-headline">Founded in Kampala. Run by a collective team.</h1>
        <p className="hero-lead">
          CodeOn Ventures Ltd. keeps company identity central — uniting builders, outreach leads and event directors
          around one mission.
        </p>

        <div className="team-banner section-block">
          <Img src="/images/team_lineup.webp" alt="The CodeOn leadership and member team standing together" eager />
        </div>

        {founder && (
          <div className="glass-card card-pad-lg section-block">
            <div className="founder-grid">
              <div className="founder-media">
                <Img src={founder.image_url} alt={founder.name} label="[Official Founder Photo — Upload via /admin]" />
              </div>
              <div>
                <span className="badge badge-clay" style={{ marginBottom: 10 }}>{founder.role} · {founder.arm}</span>
                <h2 className="section-title">{founder.name}</h2>
                <p className="body-p">{founder.bio}</p>
                <Link to="/about" className="btn-glass">Read the full CodeOn story <Icon name="arrow" size={15} /></Link>
              </div>
            </div>
          </div>
        )}

        <div className="section-block">
          <div className="eyebrow">Day-to-Day Leadership</div>
          <h2 className="section-title" style={{ marginBottom: 20 }}>Leading the three arms day to day.</h2>
          <div className="grid-3col">
            {leads.map((m) => (
              <article key={m.id} className="glass-card card-pad">
                {m.image_url && (
                  <div className="team-avatar">
                    <Img src={m.image_url} alt={m.name} />
                  </div>
                )}
                <span className="badge" style={{ marginBottom: 8 }}>{m.arm}</span>
                <h3 style={{ margin: '0 0 4px' }}>{m.name}</h3>
                <div className="mono text-accent" style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: 10 }}>
                  {m.role.toUpperCase()}
                </div>
                <p className="muted" style={{ marginBottom: 0 }}>{m.bio}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="section-block">
          <div className="eyebrow">Culture</div>
          <h2 className="section-title" style={{ marginBottom: 16 }}>What being CodeOn looks like.</h2>
          <div className="gallery-grid">
            {teamPhotos.map((g, i) => (
              <button key={g.id} type="button" className="glass-card gallery-card-btn" onClick={() => setLbIdx(i)}>
                <div className="gallery-thumb">
                  <Img src={g.image_url} alt={g.caption || g.title} />
                </div>
                <div className="gallery-card-btn__cap">{g.title}</div>
              </button>
            ))}
          </div>
        </div>
      </section>
      <Lightbox photos={lbPhotos} index={lbIdx} onChange={setLbIdx} />
    </div>
  );
}
