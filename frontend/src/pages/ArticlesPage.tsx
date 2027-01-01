import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Img } from '../components/Img';
import { BotanicalDecor } from '../components/BotanicalDecor';
import { Lightbox, type LightboxPhoto } from '../components/Lightbox';
import { api, withSlowNotice } from '../lib/api';
import { Markdown } from '../lib/markdown';
import { useSeo } from '../lib/seo';
import { useSiteData } from '../lib/siteData';

export function ArticlesPage({ section }: { section: 'Insights' | 'Newsroom' }) {
  const { slug } = useParams();
  const { data } = useSiteData();
  const list = data.articles.filter((a) => a.section === section);
  const base = section === 'Insights' ? '/insights' : '/newsroom';
  const current = slug ? list.find((a) => a.slug === slug) : undefined;

  const [showForm, setShowForm] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [postSection, setPostSection] = useState<'Insights' | 'Newsroom'>(section);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [err, setErr] = useState('');
  const [submittedBy, setSubmittedBy] = useState('');

  useSeo(
    current ? current.title : section === 'Insights' ? 'Insights & Research' : 'Newsroom',
    current ? current.summary : `Read ${section.toLowerCase()} from CodeOn Ventures Ltd.`,
    current ? `${base}/${current.slug}` : base,
  );

  const onPickImage = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(f);
    setImagePreview(f ? URL.createObjectURL(f) : '');
  };

  const submitPost = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setSlow(false);
    setErr('');
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('author_name', authorName.trim());
      fd.append('author_email', authorEmail.trim());
      fd.append('section', postSection);
      fd.append('summary', summary.trim());
      fd.append('content_md', body.trim());
      fd.append('website', website);
      if (imageFile) fd.append('image', imageFile);

      await withSlowNotice(
        api('/api/articles/submit', { method: 'POST', body: fd }),
        () => setSlow(true),
      );
      setSubmittedBy(authorName.trim());
      setTitle('');
      setSummary('');
      setBody('');
      setAuthorEmail('');
      setImageFile(null);
      if (imagePreview) URL.revokeObjectURL(imagePreview);
      setImagePreview('');
    } catch (ex) {
      setErr((ex as Error).message);
    } finally {
      setBusy(false);
      setSlow(false);
    }
  };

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
        <p className="mono muted" style={{ fontSize: '0.86rem' }}>
          By <strong>{current.author_name || 'CodeOn Editorial'}</strong>
          {current.published_at ? ` · Published ${new Date(current.published_at).toLocaleDateString()}` : ''}
        </p>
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
        <div className="section-head" style={{ marginBottom: 12 }}>
          <div>
            <div className="status-pill"><span className="dot" /> {section.toUpperCase()}</div>
            <h1 className="subpage-headline">
              {section === 'Insights' ? 'Technical writing, ideas and field lessons.' : 'Announcements and milestones.'}
            </h1>
          </div>
          <button
            type="button"
            className="btn-solid"
            onClick={() => {
              setPostSection(section);
              setSubmittedBy('');
              setErr('');
              setShowForm((v) => !v);
            }}
          >
            <Icon name={showForm ? 'close' : 'edit'} size={16} />
            {showForm ? 'Close Submission Form' : 'Write & Submit an Article'}
          </button>
        </div>

        {showForm && (
          <div className="glass-card card-pad-lg section-block" style={{ marginTop: 12 }}>
            <div className="eyebrow">Community Contributor</div>
            <h2 className="section-title" style={{ marginBottom: 6 }}>Submit a post for editorial review</h2>
            <p className="muted" style={{ marginBottom: 18 }}>
              Share your story, technical guide, or community update with a cover photo and your author name. All
              submissions are reviewed by our admin team before going live.
            </p>
            {submittedBy ? (
              <div className="form-status is-success">
                <h3>Submitted for review!</h3>
                <p>
                  Thank you, <strong>{submittedBy}</strong>! Your article and image have been sent to the CodeOn admin
                  team for review and will appear once approved.
                </p>
                <button type="button" className="btn-solid" onClick={() => setSubmittedBy('')}>Submit another post</button>
              </div>
            ) : (
              <form onSubmit={submitPost} className="form-stack">
                <div style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true">
                  <label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
                </div>
                <div className="form-grid">
                  <label className="form-group">
                    <span className="form-label">Your Name (Author) *</span>
                    <input className="form-input" required minLength={2} maxLength={160} placeholder="e.g. Sarah Namono"
                      value={authorName} onChange={(e) => setAuthorName(e.target.value)} />
                  </label>
                  <label className="form-group">
                    <span className="form-label">Your Email (optional, private)</span>
                    <input className="form-input" type="email" placeholder="you@example.com"
                      value={authorEmail} onChange={(e) => setAuthorEmail(e.target.value)} />
                  </label>
                  <label className="form-group">
                    <span className="form-label">Article Title *</span>
                    <input className="form-input" required minLength={4} maxLength={250} placeholder="Clear, descriptive headline"
                      value={title} onChange={(e) => setTitle(e.target.value)} />
                  </label>
                  <label className="form-group">
                    <span className="form-label">Section</span>
                    <select className="form-select" value={postSection} onChange={(e) => setPostSection(e.target.value as 'Insights' | 'Newsroom')}>
                      <option value="Insights">Insights &amp; Research</option>
                      <option value="Newsroom">Newsroom</option>
                    </select>
                  </label>
                </div>
                <label className="form-group">
                  <span className="form-label">Short Summary *</span>
                  <textarea className="form-textarea" rows={2} required minLength={10} maxLength={600}
                    placeholder="One or two sentences summarizing what readers will learn…"
                    value={summary} onChange={(e) => setSummary(e.target.value)} />
                </label>
                <div className="form-group">
                  <span className="form-label">Cover Image (optional — PNG, JPG, or WEBP)</span>
                  <div className="upload-row">
                    <label className="btn-glass upload-btn">
                      <Icon name="upload" size={16} /> {imageFile ? 'Change Image' : 'Choose Image'}
                      <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" hidden onChange={onPickImage} />
                    </label>
                    {imageFile && (
                      <>
                        <span className="muted mono" style={{ fontSize: '0.82rem' }}>{imageFile.name}</span>
                        <button type="button" className="btn-glass" onClick={() => { setImageFile(null); if (imagePreview) URL.revokeObjectURL(imagePreview); setImagePreview(''); }}>
                          <Icon name="close" size={14} />
                        </button>
                      </>
                    )}
                  </div>
                  {imagePreview && (
                    <div className="upload-thumb">
                      <img src={imagePreview} alt="Cover preview" />
                    </div>
                  )}
                </div>
                <label className="form-group">
                  <span className="form-label">Article Content (Markdown supported) *</span>
                  <textarea className="form-textarea" rows={7} required minLength={20}
                    placeholder="Write your article here… You can use ## headings, **bold**, and - bullet points."
                    value={body} onChange={(e) => setBody(e.target.value)} />
                </label>
                {err && <div className="field-error" role="alert">{err}</div>}
                {slow && <div className="muted" style={{ fontSize: '0.88rem' }}>Connecting to server…</div>}
                <div className="cta-row">
                  <button type="submit" className="btn-solid" disabled={busy}>
                    {busy ? 'Submitting…' : 'Submit for Admin Review'} <Icon name="send" size={16} />
                  </button>
                  <button type="button" className="btn-glass" onClick={() => setShowForm(false)}>Cancel</button>
                </div>
              </form>
            )}
          </div>
        )}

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
                <p className="muted" style={{ fontSize: '0.85rem', marginBottom: 8 }}>
                  By <strong>{a.author_name || 'CodeOn Editorial'}</strong>
                </p>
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

interface DeveloperProfile {
  name: string;
  role: string;
  badge: string;
  image: string;
  bio: string;
  isStaff?: boolean;
}

const DEVELOPERS: DeveloperProfile[] = [
  {
    name: 'Kafeero Mirembe Mercy',
    role: 'Staff · Founder & Core Developer',
    badge: 'Staff · Engineering & Leadership',
    image: '/images/founder_mercy.jpg',
    bio: 'One of the core builders and staff at CodeOn Ventures—leading architecture, Python/JS/C engineering, cybersecurity, and mentorship.',
    isStaff: true,
  },
  {
    name: 'Juuko Adinan',
    role: 'Software Developer',
    badge: 'CodeOn Engineering',
    image: '/images/dev_juuko_adinan.jpg',
    bio: 'Contributes to full-stack product engineering, frontend craft, and shipping reliable community and client platforms.',
  },
  {
    name: 'Kukiriza Samuel',
    role: 'Software Developer',
    badge: 'CodeOn Engineering',
    image: '/images/dev_kukiriza_samuel.jpg',
    bio: 'Builds and refines CodeOn web applications, interactive systems, and technical problem-solving across projects.',
  },
  {
    name: 'Arinde Maurice',
    role: 'Software Developer',
    badge: 'CodeOn Engineering',
    image: '/images/dev_arinde_maurice.jpg',
    bio: 'Collaborates on core platform development, UI implementation, and delivering practical software solutions.',
  },
];

export function TeamPage() {
  const { data } = useSiteData();
  useSeo('Team', 'Founder & Staff Kafeero Mirembe Mercy, CodeOn Developers, and the collective leadership running CodeOn Ventures.', '/team');

  const founder = data.team.find((t) => t.is_founder);
  const leads = data.team
    .filter((t) => !t.is_founder)
    .map((m) => {
      if (m.name === 'Evelyne' || m.name === 'NALIPO EVERLYNE') {
        return { ...m, name: 'NALIPO EVERLYNE', image_url: m.image_url || '/images/team_nalipo_everlyne.jpg' };
      }
      if (m.name === 'Ramathan') {
        return { ...m, name: 'Ramathan Nsubuga' };
      }
      if (m.name === 'Josephyne' || m.name === 'Nakangu Josephine') {
        return { ...m, name: 'Nakangu Josephine', image_url: m.image_url || '/images/team_nakangu_josephine.jpg' };
      }
      return m;
    });
  const teamPhotos = data.gallery.filter((g) => g.album === 'team');
  const lbPhotos: LightboxPhoto[] = teamPhotos.map((g) => ({ src: g.image_url, alt: g.caption || g.title, caption: g.title }));
  const [lbIdx, setLbIdx] = useState<number | null>(null);
  const [teamTab, setTeamTab] = useState<'all' | 'developers' | 'leadership'>('all');

  return (
    <div className="page-stack">
      <section className="stage-panel">
        <BotanicalDecor variant="butterfly-blue" className="co-decor--stage-butterfly" />
        <div className="crumbs"><Link to="/">Home</Link> / <span>Team</span></div>
        <div className="eyebrow-row">
          <div className="status-pill"><span className="dot" /> CODEON TEAM &amp; STAFF</div>
          <BotanicalDecor variant="butterfly-sm" className="co-decor--inline-butterfly" />
        </div>
        <h1 className="subpage-headline">Founded in Kampala. Run by a collective team.</h1>
        <p className="hero-lead">
          CodeOn Ventures Ltd. keeps company identity central — uniting staff, developers, outreach leads and event
          directors around one mission.
        </p>

        <div className="filter-pills" role="tablist" aria-label="Team sections" style={{ marginTop: 18 }}>
          <button
            type="button"
            role="tab"
            aria-selected={teamTab === 'all'}
            className={`filter-pill ${teamTab === 'all' ? 'is-active' : ''}`}
            onClick={() => setTeamTab('all')}
          >
            All Team &amp; Staff
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={teamTab === 'developers'}
            className={`filter-pill ${teamTab === 'developers' ? 'is-active' : ''}`}
            onClick={() => setTeamTab('developers')}
          >
            Developers ({DEVELOPERS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={teamTab === 'leadership'}
            className={`filter-pill ${teamTab === 'leadership' ? 'is-active' : ''}`}
            onClick={() => setTeamTab('leadership')}
          >
            Leadership &amp; Staff
          </button>
        </div>

        {(teamTab === 'all' || teamTab === 'leadership') && (
          <div className="co-tab-panel">
            <div className="team-banner section-block">
              <Img src="/images/team_lineup.webp" alt="The CodeOn leadership and member team standing together" eager />
            </div>

            {founder && (
              <div className="glass-card card-pad-lg section-block">
                <div className="founder-grid">
                  <div className="founder-media">
                    <Img src={founder.image_url || '/images/founder_mercy.jpg'} alt={founder.name} eager />
                  </div>
                  <div>
                    <span className="badge badge-clay" style={{ marginBottom: 10 }}>
                      Staff · {founder.role} · {founder.arm}
                    </span>
                    <h2 className="section-title">{founder.name}</h2>
                    <p className="body-p">{founder.bio}</p>
                    <Link to="/about" className="btn-glass">Read the full CodeOn story <Icon name="arrow" size={15} /></Link>
                  </div>
                </div>
              </div>
            )}

            <div className="section-block">
              <div className="eyebrow">Day-to-Day Leadership &amp; Staff</div>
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
          </div>
        )}

        {(teamTab === 'all' || teamTab === 'developers') && (
          <div className="section-block co-tab-panel">
            <div className="eyebrow">Engineering &amp; Builders</div>
            <h2 className="section-title" style={{ marginBottom: 8 }}>Developers behind CodeOn.</h2>
            <p className="muted" style={{ marginBottom: 20 }}>
              Acknowledging the developers and staff who design, build, and maintain CodeOn’s digital platforms and engineering work.
            </p>
            <div className="grid-2col">
              {DEVELOPERS.map((dev, idx) => {
                const decors = ['card-rose', 'card-daisy', 'card-blossom', 'card-morpho'] as const;
                return (
                  <article key={dev.name} className="glass-card card-pad dev-card">
                    <BotanicalDecor variant={decors[idx % decors.length]} />
                    <div className="dev-card__head">
                      <div className="dev-avatar">
                        <Img src={dev.image} alt={dev.name} />
                      </div>
                      <div>
                        <span className={`badge ${dev.isStaff ? 'badge-clay' : ''}`} style={{ marginBottom: 8 }}>
                          {dev.badge}
                        </span>
                        <h3 style={{ margin: '0 0 4px' }}>{dev.name}</h3>
                        <div className="mono text-accent" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                          {dev.role.toUpperCase()}
                        </div>
                      </div>
                    </div>
                    <p className="muted" style={{ marginTop: 12, marginBottom: 0 }}>{dev.bio}</p>
                  </article>
                );
              })}
            </div>
          </div>
        )}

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
