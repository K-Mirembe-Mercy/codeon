import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { api, ApiError, resolveUrl, tokenStore, withSlowNotice } from '../lib/api';
import { useSeo } from '../lib/seo';
import { useSiteData } from '../lib/siteData';
import type {
  Article,
  DocumentItem,
  EventItem,
  GalleryPhoto,
  Impact,
  Partner,
  Project,
  TeamMember,
} from '../lib/types';

interface LeadRow {
  id: number;
  enquiry_type: string;
  full_name: string;
  email: string;
  phone: string;
  organization: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface MediaRow {
  id: number;
  filename: string;
  content_type: string;
  size: number;
  created_at: string;
  url: string;
}

interface Summary {
  partners: number;
  projects: number;
  events: number;
  articles: number;
  pending_articles?: number;
  team: number;
  gallery: number;
  documents: number;
  leads: number;
  unread_leads: number;
  media: number;
}

type Tab =
  | 'overview'
  | 'impact'
  | 'partners'
  | 'projects'
  | 'events'
  | 'articles'
  | 'team'
  | 'gallery'
  | 'documents'
  | 'media'
  | 'leads'
  | 'settings';

const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'impact', label: 'Impact' },
  { id: 'partners', label: 'Partners' },
  { id: 'projects', label: 'Work / Projects' },
  { id: 'events', label: 'Events' },
  { id: 'articles', label: 'Articles' },
  { id: 'team', label: 'Team' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'documents', label: 'Documents' },
  { id: 'media', label: 'Media Library' },
  { id: 'leads', label: 'Enquiries' },
  { id: 'settings', label: 'Settings & Account' },
];

function UploadField({ label, value, accept, onChange }: { label: string; value: string; accept?: string; onChange: (v: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    setErr('');
    try {
      const fd = new FormData();
      fd.append('file', f);
      const res = await api<MediaRow>('/api/admin/upload', { method: 'POST', body: fd, auth: true });
      onChange(res.url);
    } catch (ex) {
      setErr((ex as Error).message);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const isImage = /\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(value) || value.startsWith('/api/media/');

  return (
    <div className="form-group">
      <span className="form-label">{label}</span>
      <div className="upload-row">
        <input className="form-input" value={value} onChange={(e) => onChange(e.target.value)} placeholder="/images/... or upload a file" />
        <label className="btn-glass upload-btn">
          <Icon name="upload" size={16} /> {busy ? 'Uploading…' : 'Upload'}
          <input type="file" accept={accept || 'image/*,application/pdf'} hidden onChange={handleFile} disabled={busy} />
        </label>
        {value && (
          <button type="button" className="btn-glass" onClick={() => onChange('')} aria-label="Clear file">
            <Icon name="close" size={15} />
          </button>
        )}
      </div>
      {value && isImage && (
        <div className="upload-thumb">
          <img src={resolveUrl(value)} alt="Preview" />
          <span className="muted mono" style={{ fontSize: '0.78rem' }}>{value}</span>
        </div>
      )}
      {err && <span className="field-error">{err}</span>}
    </div>
  );
}

export function AdminPage() {
  useSeo('Admin CMS', 'Manage CodeOn Ventures content, impact numbers, partners, work, events, media and enquiries.', '/admin');
  const { refresh: refreshPublic } = useSiteData();

  const [user, setUser] = useState<{ email: string; role: string } | null>(null);
  const [checking, setChecking] = useState(true);
  const [loginEmail, setLoginEmail] = useState('admin@codeondigital.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginSlow, setLoginSlow] = useState(false);
  const [loginErr, setLoginErr] = useState('');

  const [tab, setTab] = useState<Tab>('overview');
  const [notice, setNotice] = useState('');
  const [err, setErr] = useState('');

  const [summary, setSummary] = useState<Summary | null>(null);
  const [impact, setImpact] = useState<Impact>({ schools: 27, universities: 6, pupils: 4500, students: 700, last_updated: '', methodology: '' });
  const [partners, setPartners] = useState<Partner[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [gallery, setGallery] = useState<GalleryPhoto[]>([]);
  const [docs, setDocs] = useState<DocumentItem[]>([]);
  const [media, setMedia] = useState<MediaRow[]>([]);
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [settingsMap, setSettingsMap] = useState<Record<string, string>>({});

  // Editor drafts
  const [partnerDraft, setPartnerDraft] = useState<Partial<Partner> | null>(null);
  const [projectDraft, setProjectDraft] = useState<Partial<Project> | null>(null);
  const [eventDraft, setEventDraft] = useState<Partial<EventItem> | null>(null);
  const [articleDraft, setArticleDraft] = useState<Partial<Article> | null>(null);
  const [teamDraft, setTeamDraft] = useState<Partial<TeamMember> | null>(null);
  const [galleryDraft, setGalleryDraft] = useState<Partial<GalleryPhoto> | null>(null);
  const [docDraft, setDocDraft] = useState<Partial<DocumentItem> | null>(null);
  const [leadFilter, setLeadFilter] = useState('All');
  const [articleFilter, setArticleFilter] = useState<'All' | 'Pending' | 'Approved' | 'Flagged'>('All');
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '' });

  const flash = (msg: string) => {
    setErr('');
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 4000);
  };

  const handleApiError = useCallback((ex: unknown) => {
    if (ex instanceof ApiError && ex.status === 401) {
      tokenStore.clear();
      setUser(null);
      setLoginErr('Your session expired. Please sign in again.');
      return;
    }
    setErr((ex as Error).message);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [sum, imp, pt, pr, ev, ar, tm, ga, dc, md, ld, st] = await Promise.all([
        api<Summary>('/api/admin/summary', { auth: true }),
        api<Impact>('/api/impact'),
        api<Partner[]>('/api/admin/partners', { auth: true }),
        api<Project[]>('/api/admin/projects', { auth: true }),
        api<EventItem[]>('/api/admin/events', { auth: true }),
        api<Article[]>('/api/admin/articles', { auth: true }),
        api<TeamMember[]>('/api/admin/team', { auth: true }),
        api<GalleryPhoto[]>('/api/admin/gallery', { auth: true }),
        api<DocumentItem[]>('/api/admin/documents', { auth: true }),
        api<MediaRow[]>('/api/admin/media', { auth: true }),
        api<LeadRow[]>('/api/admin/leads', { auth: true }),
        api<Record<string, string>>('/api/admin/settings', { auth: true }),
      ]);
      setSummary(sum);
      setImpact(imp);
      setPartners(pt);
      setProjects(pr);
      setEvents(ev);
      setArticles(ar);
      setTeam(tm);
      setGallery(ga);
      setDocs(dc);
      setMedia(md);
      setLeads(ld);
      setSettingsMap(st);
    } catch (ex) {
      handleApiError(ex);
    }
  }, [handleApiError]);

  useEffect(() => {
    const t = tokenStore.get();
    if (!t) {
      setChecking(false);
      return;
    }
    api<{ email: string; role: string }>('/api/auth/me', { auth: true })
      .then((u) => {
        setUser(u);
        return loadAll();
      })
      .catch(() => tokenStore.clear())
      .finally(() => setChecking(false));
  }, [loadAll]);

  const signIn = async (e: FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginSlow(false);
    setLoginErr('');
    try {
      const res = await withSlowNotice(
        api<{ access_token: string; email: string; role: string }>('/api/auth/login', {
          method: 'POST',
          body: { email: loginEmail.trim(), password: loginPassword },
        }),
        () => setLoginSlow(true),
      );
      tokenStore.set(res.access_token);
      setUser({ email: res.email, role: res.role });
      setLoginPassword('');
      await loadAll();
    } catch (ex) {
      setLoginErr((ex as Error).message);
    } finally {
      setLoginBusy(false);
      setLoginSlow(false);
    }
  };

  const signOut = () => {
    tokenStore.clear();
    setUser(null);
  };

  const syncAfter = async (msg: string) => {
    await Promise.all([loadAll(), refreshPublic()]);
    flash(msg);
  };

  const saveCrud = async (endpoint: string, draft: Record<string, unknown>, label: string, clear: () => void) => {
    try {
      const id = draft.id as number | undefined;
      const body = { ...draft };
      delete body.id;
      await api(id ? `/api/admin/${endpoint}/${id}` : `/api/admin/${endpoint}`, {
        method: id ? 'PUT' : 'POST',
        body,
        auth: true,
      });
      clear();
      await syncAfter(`${label} saved.`);
    } catch (ex) {
      handleApiError(ex);
    }
  };

  const removeCrud = async (endpoint: string, id: number, label: string) => {
    if (!window.confirm(`Delete this ${label}?`)) return;
    try {
      await api(`/api/admin/${endpoint}/${id}`, { method: 'DELETE', auth: true });
      await syncAfter(`${label} deleted.`);
    } catch (ex) {
      handleApiError(ex);
    }
  };

  if (checking) {
    return (
      <section className="stage-panel" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <p className="muted">Checking session…</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="stage-panel admin-login-wrap">
        <div className="glass-card card-pad-lg admin-login-card">
          <div className="eyebrow">CodeOn CMS</div>
          <h1 style={{ margin: '4px 0 8px', fontSize: '1.75rem' }}>Admin Sign In</h1>
          <p className="muted" style={{ marginBottom: 20 }}>
            Upload photos, update impact numbers, manage partners, projects, events, articles and enquiries.
          </p>
          <form onSubmit={signIn} className="form-stack">
            <label className="form-group">
              <span className="form-label">Admin email</span>
              <input className="form-input" type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
            </label>
            <label className="form-group">
              <span className="form-label">Password</span>
              <input className="form-input" type="password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
            </label>
            {loginErr && <div className="field-error" role="alert">{loginErr}</div>}
            {loginSlow && <div className="muted" style={{ fontSize: '0.88rem' }}>Waking up server…</div>}
            <button type="submit" className="btn-solid" disabled={loginBusy}>
              {loginBusy ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
          <p className="muted" style={{ marginTop: 16, fontSize: '0.84rem' }}>
            <Link to="/">← Back to website</Link>
          </p>
        </div>
      </section>
    );
  }

  const activePartnerCount = partners.filter((p) => p.is_active).length;

  return (
    <div className="page-stack">
      <section className="stage-panel">
        <div className="section-head">
          <div>
            <div className="eyebrow">CodeOn Content Manager</div>
            <h1 style={{ margin: '2px 0 4px', fontSize: '1.9rem' }}>Website Admin</h1>
            <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
              Signed in as <strong>{user.email}</strong> ({user.role})
            </p>
          </div>
          <div className="cta-row" style={{ margin: 0 }}>
            <Link to="/" className="btn-glass"><Icon name="eye" size={16} /> View Site</Link>
            <button type="button" className="btn-glass" onClick={signOut}><Icon name="logout" size={16} /> Sign Out</button>
          </div>
        </div>

        <div className="admin-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`filter-pill ${tab === t.id ? 'is-active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
              {t.id === 'leads' && summary && summary.unread_leads > 0 ? ` (${summary.unread_leads})` : ''}
              {t.id === 'articles' && summary && (summary.pending_articles || 0) > 0 ? ` (${summary.pending_articles} pending)` : ''}
            </button>
          ))}
        </div>

        {notice && <div className="form-status is-success" style={{ marginBottom: 16 }}>{notice}</div>}
        {err && <div className="field-error" role="alert" style={{ marginBottom: 16 }}>{err}</div>}

        {/* OVERVIEW */}
        {tab === 'overview' && summary && (
          <div className="grid-3col">
            {[
              ['Impact Counters', `${impact.schools} schools · ${impact.universities} unis`, 'impact'],
              ['Past Partners (Active)', `${activePartnerCount} active`, 'partners'],
              ['Work / Projects', `${summary.projects} items`, 'projects'],
              ['Events', `${summary.events} events`, 'events'],
              ['Articles', `${summary.articles} stories${(summary.pending_articles || 0) > 0 ? ` (${summary.pending_articles} pending review)` : ''}`, 'articles'],
              ['Team Profiles', `${summary.team} profiles`, 'team'],
              ['Gallery Photos', `${summary.gallery} photos`, 'gallery'],
              ['Documents', `${summary.documents} files`, 'documents'],
              ['Enquiries', `${summary.leads} total (${summary.unread_leads} unread)`, 'leads'],
            ].map(([title, sub, target]) => (
              <button key={title} type="button" className="glass-card card-pad admin-tile" onClick={() => setTab(target as Tab)}>
                <div className="eyebrow">{title}</div>
                <strong style={{ fontSize: '1.25rem' }}>{sub}</strong>
                <span className="link-inline" style={{ marginTop: 8 }}>Manage <Icon name="arrow" size={14} /></span>
              </button>
            ))}
          </div>
        )}

        {/* IMPACT */}
        {tab === 'impact' && (
          <form
            className="glass-card card-pad-lg form-stack"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await api('/api/admin/impact', { method: 'PUT', body: impact, auth: true });
                await syncAfter('Impact counters updated.');
              } catch (ex) {
                handleApiError(ex);
              }
            }}
          >
            <h2 style={{ margin: 0 }}>Edit Verified Impact Counters</h2>
            <div className="form-grid">
              <label className="form-group">
                <span className="form-label">Schools reached</span>
                <input className="form-input" type="number" min={0} value={impact.schools}
                  onChange={(e) => setImpact({ ...impact, schools: Number(e.target.value) })} />
              </label>
              <label className="form-group">
                <span className="form-label">Universities reached</span>
                <input className="form-input" type="number" min={0} value={impact.universities}
                  onChange={(e) => setImpact({ ...impact, universities: Number(e.target.value) })} />
              </label>
              <label className="form-group">
                <span className="form-label">Pupils reached (+)</span>
                <input className="form-input" type="number" min={0} value={impact.pupils}
                  onChange={(e) => setImpact({ ...impact, pupils: Number(e.target.value) })} />
              </label>
              <label className="form-group">
                <span className="form-label">Students reached (+)</span>
                <input className="form-input" type="number" min={0} value={impact.students}
                  onChange={(e) => setImpact({ ...impact, students: Number(e.target.value) })} />
              </label>
            </div>
            <label className="form-group">
              <span className="form-label">Last updated (YYYY-MM-DD)</span>
              <input className="form-input" value={impact.last_updated}
                onChange={(e) => setImpact({ ...impact, last_updated: e.target.value })} />
            </label>
            <label className="form-group">
              <span className="form-label">Methodology note</span>
              <textarea className="form-textarea" rows={3} value={impact.methodology}
                onChange={(e) => setImpact({ ...impact, methodology: e.target.value })} />
            </label>
            <div><button type="submit" className="btn-solid">Save Impact Metrics</button></div>
          </form>
        )}

        {/* PARTNERS */}
        {tab === 'partners' && (
          <div className="admin-section">
            <div className="section-head">
              <div>
                <h2 style={{ margin: 0 }}>Past Partnerships ({activePartnerCount} active shown on site)</h2>
                <p className="muted" style={{ margin: 0 }}>Note: Keep “AWS SBG - Victoria University” as a single combined entry.</p>
              </div>
              <button type="button" className="btn-solid" onClick={() => setPartnerDraft({ name: '', category: '', description: '', website_url: '', logo_url: '', display_order: partners.length + 1, is_active: true })}>
                <Icon name="plus" size={16} /> Add Partner
              </button>
            </div>
            {partnerDraft && (
              <form className="glass-card card-pad form-stack admin-editor" onSubmit={(e) => { e.preventDefault(); void saveCrud('partners', partnerDraft, 'Partner', () => setPartnerDraft(null)); }}>
                <div className="form-grid">
                  <label className="form-group"><span className="form-label">Name *</span><input className="form-input" required value={partnerDraft.name || ''} onChange={(e) => setPartnerDraft({ ...partnerDraft, name: e.target.value })} /></label>
                  <label className="form-group"><span className="form-label">Category</span><input className="form-input" value={partnerDraft.category || ''} onChange={(e) => setPartnerDraft({ ...partnerDraft, category: e.target.value })} /></label>
                  <label className="form-group"><span className="form-label">Website URL</span><input className="form-input" value={partnerDraft.website_url || ''} onChange={(e) => setPartnerDraft({ ...partnerDraft, website_url: e.target.value })} /></label>
                  <label className="form-group"><span className="form-label">Order</span><input className="form-input" type="number" value={partnerDraft.display_order ?? 0} onChange={(e) => setPartnerDraft({ ...partnerDraft, display_order: Number(e.target.value) })} /></label>
                </div>
                <UploadField label="Logo URL (optional)" value={partnerDraft.logo_url || ''} accept="image/*" onChange={(v) => setPartnerDraft({ ...partnerDraft, logo_url: v })} />
                <label className="form-group"><span className="form-label">Description</span><textarea className="form-textarea" rows={2} value={partnerDraft.description || ''} onChange={(e) => setPartnerDraft({ ...partnerDraft, description: e.target.value })} /></label>
                <label className="check-inline"><input type="checkbox" checked={partnerDraft.is_active ?? true} onChange={(e) => setPartnerDraft({ ...partnerDraft, is_active: e.target.checked })} /> Active (visible on site)</label>
                <div className="cta-row"><button type="submit" className="btn-solid">Save</button><button type="button" className="btn-glass" onClick={() => setPartnerDraft(null)}>Cancel</button></div>
              </form>
            )}
            <div className="admin-list">
              {partners.map((p) => (
                <div key={p.id} className="glass-card card-pad admin-row">
                  <div><strong>{p.name}</strong> <span className="badge">{p.category || 'Partner'}</span> {!p.is_active && <span className="badge badge-clay">Hidden</span>}</div>
                  <div className="admin-row__actions">
                    <button type="button" className="btn-glass" onClick={() => setPartnerDraft(p)}><Icon name="edit" size={15} /> Edit</button>
                    <button type="button" className="btn-glass" onClick={() => void removeCrud('partners', p.id, 'partner')}><Icon name="trash" size={15} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROJECTS */}
        {tab === 'projects' && (
          <div className="admin-section">
            <div className="section-head">
              <h2 style={{ margin: 0 }}>Work &amp; Case Studies ({projects.length})</h2>
              <button type="button" className="btn-solid" onClick={() => setProjectDraft({ title: '', category: 'Web Platform', challenge: '', role: '', solution: '', technologies: '', outcome: '', status: 'Completed', image_url: '', featured: false, is_published: true, display_order: projects.length + 1 })}>
                <Icon name="plus" size={16} /> Add Project
              </button>
            </div>
            {projectDraft && (
              <form className="glass-card card-pad form-stack admin-editor" onSubmit={(e) => { e.preventDefault(); void saveCrud('projects', projectDraft, 'Project', () => setProjectDraft(null)); }}>
                <div className="form-grid">
                  <label className="form-group"><span className="form-label">Title *</span><input className="form-input" required value={projectDraft.title || ''} onChange={(e) => setProjectDraft({ ...projectDraft, title: e.target.value })} /></label>
                  <label className="form-group"><span className="form-label">Category</span><input className="form-input" value={projectDraft.category || ''} onChange={(e) => setProjectDraft({ ...projectDraft, category: e.target.value })} /></label>
                  <label className="form-group">
                    <span className="form-label">Status</span>
                    <select className="form-select" value={projectDraft.status || 'Completed'} onChange={(e) => setProjectDraft({ ...projectDraft, status: e.target.value as Project['status'] })}>
                      {['Live', 'Completed', 'In Progress', 'Prototype', 'Concept'].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </label>
                  <label className="form-group"><span className="form-label">Technologies</span><input className="form-input" value={projectDraft.technologies || ''} onChange={(e) => setProjectDraft({ ...projectDraft, technologies: e.target.value })} /></label>
                </div>
                <UploadField label="Cover image" value={projectDraft.image_url || ''} accept="image/*" onChange={(v) => setProjectDraft({ ...projectDraft, image_url: v })} />
                <label className="form-group"><span className="form-label">Challenge</span><textarea className="form-textarea" rows={2} value={projectDraft.challenge || ''} onChange={(e) => setProjectDraft({ ...projectDraft, challenge: e.target.value })} /></label>
                <label className="form-group"><span className="form-label">CodeOn’s Role</span><textarea className="form-textarea" rows={2} value={projectDraft.role || ''} onChange={(e) => setProjectDraft({ ...projectDraft, role: e.target.value })} /></label>
                <label className="form-group"><span className="form-label">Solution</span><textarea className="form-textarea" rows={2} value={projectDraft.solution || ''} onChange={(e) => setProjectDraft({ ...projectDraft, solution: e.target.value })} /></label>
                <label className="form-group"><span className="form-label">Measurable Outcome</span><textarea className="form-textarea" rows={2} value={projectDraft.outcome || ''} onChange={(e) => setProjectDraft({ ...projectDraft, outcome: e.target.value })} /></label>
                <div className="cta-row">
                  <label className="check-inline"><input type="checkbox" checked={projectDraft.featured ?? false} onChange={(e) => setProjectDraft({ ...projectDraft, featured: e.target.checked })} /> Featured on Home</label>
                  <label className="check-inline"><input type="checkbox" checked={projectDraft.is_published ?? true} onChange={(e) => setProjectDraft({ ...projectDraft, is_published: e.target.checked })} /> Published</label>
                </div>
                <div className="cta-row"><button type="submit" className="btn-solid">Save</button><button type="button" className="btn-glass" onClick={() => setProjectDraft(null)}>Cancel</button></div>
              </form>
            )}
            <div className="admin-list">
              {projects.map((p) => (
                <div key={p.id} className="glass-card card-pad admin-row">
                  <div><strong>{p.title}</strong> <span className="badge">{p.status}</span> {p.featured && <span className="badge badge-clay">Featured</span>}</div>
                  <div className="admin-row__actions">
                    <button type="button" className="btn-glass" onClick={() => setProjectDraft(p)}><Icon name="edit" size={15} /> Edit</button>
                    <button type="button" className="btn-glass" onClick={() => void removeCrud('projects', p.id, 'project')}><Icon name="trash" size={15} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EVENTS */}
        {tab === 'events' && (
          <div className="admin-section">
            <div className="section-head">
              <h2 style={{ margin: 0 }}>Events ({events.length})</h2>
              <button type="button" className="btn-solid" onClick={() => setEventDraft({ title: '', subtitle: '', category: 'Hackathon', date_str: '', location: 'Kampala, Uganda', description: '', status: 'Upcoming', image_url: '', registration_url: '', is_published: true, display_order: events.length + 1 })}>
                <Icon name="plus" size={16} /> Add Event
              </button>
            </div>
            {eventDraft && (
              <form className="glass-card card-pad form-stack admin-editor" onSubmit={(e) => { e.preventDefault(); void saveCrud('events', eventDraft, 'Event', () => setEventDraft(null)); }}>
                <div className="form-grid">
                  <label className="form-group"><span className="form-label">Title *</span><input className="form-input" required value={eventDraft.title || ''} onChange={(e) => setEventDraft({ ...eventDraft, title: e.target.value })} /></label>
                  <label className="form-group"><span className="form-label">Subtitle</span><input className="form-input" value={eventDraft.subtitle || ''} onChange={(e) => setEventDraft({ ...eventDraft, subtitle: e.target.value })} /></label>
                  <label className="form-group"><span className="form-label">Date</span><input className="form-input" value={eventDraft.date_str || ''} onChange={(e) => setEventDraft({ ...eventDraft, date_str: e.target.value })} /></label>
                  <label className="form-group"><span className="form-label">Location</span><input className="form-input" value={eventDraft.location || ''} onChange={(e) => setEventDraft({ ...eventDraft, location: e.target.value })} /></label>
                  <label className="form-group"><span className="form-label">Category</span><input className="form-input" value={eventDraft.category || ''} onChange={(e) => setEventDraft({ ...eventDraft, category: e.target.value })} /></label>
                  <label className="form-group">
                    <span className="form-label">Status</span>
                    <select className="form-select" value={eventDraft.status || 'Upcoming'} onChange={(e) => setEventDraft({ ...eventDraft, status: e.target.value as 'Upcoming' | 'Past' })}>
                      <option>Upcoming</option><option>Past</option>
                    </select>
                  </label>
                </div>
                <UploadField label="Event image" value={eventDraft.image_url || ''} accept="image/*" onChange={(v) => setEventDraft({ ...eventDraft, image_url: v })} />
                <label className="form-group"><span className="form-label">External registration URL (leave blank for on-site modal)</span><input className="form-input" value={eventDraft.registration_url || ''} onChange={(e) => setEventDraft({ ...eventDraft, registration_url: e.target.value })} /></label>
                <label className="form-group"><span className="form-label">Description</span><textarea className="form-textarea" rows={3} value={eventDraft.description || ''} onChange={(e) => setEventDraft({ ...eventDraft, description: e.target.value })} /></label>
                <label className="check-inline"><input type="checkbox" checked={eventDraft.is_published ?? true} onChange={(e) => setEventDraft({ ...eventDraft, is_published: e.target.checked })} /> Published</label>
                <div className="cta-row"><button type="submit" className="btn-solid">Save</button><button type="button" className="btn-glass" onClick={() => setEventDraft(null)}>Cancel</button></div>
              </form>
            )}
            <div className="admin-list">
              {events.map((ev) => (
                <div key={ev.id} className="glass-card card-pad admin-row">
                  <div><strong>{ev.title}</strong> <span className="badge">{ev.status}</span> <span className="muted">{ev.date_str}</span></div>
                  <div className="admin-row__actions">
                    <button type="button" className="btn-glass" onClick={() => setEventDraft(ev)}><Icon name="edit" size={15} /> Edit</button>
                    <button type="button" className="btn-glass" onClick={() => void removeCrud('events', ev.id, 'event')}><Icon name="trash" size={15} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ARTICLES & COMMUNITY MODERATION */}
        {tab === 'articles' && (
          <div className="admin-section">
            <div className="section-head">
              <div>
                <h2 style={{ margin: 0 }}>Insights &amp; Newsroom ({articles.length})</h2>
                <p className="muted" style={{ margin: 0, fontSize: '0.88rem' }}>
                  Review community submissions — approve to publish, flag inappropriate posts, or delete.
                </p>
              </div>
              <button type="button" className="btn-solid" onClick={() => setArticleDraft({ title: '', section: 'Insights', author_name: 'CodeOn Editorial', review_status: 'Approved', flag_reason: '', summary: '', content_md: '', image_url: '', is_published: true })}>
                <Icon name="plus" size={16} /> Write Article
              </button>
            </div>
            <div className="filter-pills" style={{ margin: 0 }}>
              {(['All', 'Pending', 'Approved', 'Flagged'] as const).map((st) => (
                <button key={st} type="button" className={`filter-pill ${articleFilter === st ? 'is-active' : ''}`} onClick={() => setArticleFilter(st)}>
                  {st} ({st === 'All' ? articles.length : articles.filter((a) => (a.review_status || 'Approved') === st).length})
                </button>
              ))}
            </div>
            {articleDraft && (
              <form className="glass-card card-pad form-stack admin-editor" onSubmit={(e) => { e.preventDefault(); void saveCrud('articles', articleDraft, 'Article', () => setArticleDraft(null)); }}>
                <div className="form-grid">
                  <label className="form-group"><span className="form-label">Title *</span><input className="form-input" required value={articleDraft.title || ''} onChange={(e) => setArticleDraft({ ...articleDraft, title: e.target.value })} /></label>
                  <label className="form-group"><span className="form-label">Author Name</span><input className="form-input" value={articleDraft.author_name || ''} onChange={(e) => setArticleDraft({ ...articleDraft, author_name: e.target.value })} placeholder="CodeOn Editorial" /></label>
                  <label className="form-group">
                    <span className="form-label">Section</span>
                    <select className="form-select" value={articleDraft.section || 'Insights'} onChange={(e) => setArticleDraft({ ...articleDraft, section: e.target.value as 'Insights' | 'Newsroom' })}>
                      <option>Insights</option><option>Newsroom</option>
                    </select>
                  </label>
                  <label className="form-group">
                    <span className="form-label">Moderation Status</span>
                    <select className="form-select" value={articleDraft.review_status || 'Approved'} onChange={(e) => setArticleDraft({ ...articleDraft, review_status: e.target.value as 'Pending' | 'Approved' | 'Flagged' })}>
                      <option value="Pending">Pending Review</option>
                      <option value="Approved">Approved</option>
                      <option value="Flagged">Flagged</option>
                    </select>
                  </label>
                </div>
                {articleDraft.review_status === 'Flagged' && (
                  <label className="form-group"><span className="form-label">Flag reason (internal note)</span><input className="form-input" value={articleDraft.flag_reason || ''} onChange={(e) => setArticleDraft({ ...articleDraft, flag_reason: e.target.value })} /></label>
                )}
                <UploadField label="Cover image" value={articleDraft.image_url || ''} accept="image/*" onChange={(v) => setArticleDraft({ ...articleDraft, image_url: v })} />
                <label className="form-group"><span className="form-label">Summary</span><textarea className="form-textarea" rows={2} value={articleDraft.summary || ''} onChange={(e) => setArticleDraft({ ...articleDraft, summary: e.target.value })} /></label>
                <label className="form-group"><span className="form-label">Body (Markdown)</span><textarea className="form-textarea" rows={8} value={articleDraft.content_md || ''} onChange={(e) => setArticleDraft({ ...articleDraft, content_md: e.target.value })} /></label>
                <label className="check-inline"><input type="checkbox" checked={articleDraft.is_published ?? true} onChange={(e) => setArticleDraft({ ...articleDraft, is_published: e.target.checked })} /> Published (visible when Approved)</label>
                <div className="cta-row"><button type="submit" className="btn-solid">Save</button><button type="button" className="btn-glass" onClick={() => setArticleDraft(null)}>Cancel</button></div>
              </form>
            )}
            <div className="admin-list">
              {articles.filter((a) => articleFilter === 'All' || (a.review_status || 'Approved') === articleFilter).length === 0 ? (
                <div className="glass-card card-pad muted">No articles under “{articleFilter}”.</div>
              ) : (
                articles
                  .filter((a) => articleFilter === 'All' || (a.review_status || 'Approved') === articleFilter)
                  .map((a) => {
                    const st = a.review_status || 'Approved';
                    return (
                      <div key={a.id} className="glass-card card-pad admin-row">
                        <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 0 }}>
                          {a.image_url && (
                            <img src={resolveUrl(a.image_url)} alt="" style={{ width: 56, height: 42, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
                          )}
                          <div>
                            <strong>{a.title}</strong>{' '}
                            <span className="badge">{a.section}</span>{' '}
                            <span className={`badge ${st === 'Flagged' || st === 'Pending' ? 'badge-clay' : ''}`}>{st}</span>{' '}
                            {!a.is_published && <span className="badge">Unpublished</span>}
                            <div className="muted" style={{ fontSize: '0.82rem', marginTop: 3 }}>
                              By <strong>{a.author_name || 'CodeOn Editorial'}</strong>
                              {a.author_email ? ` (${a.author_email})` : ''}
                              {a.flag_reason ? ` · Flag: ${a.flag_reason}` : ''}
                            </div>
                          </div>
                        </div>
                        <div className="admin-row__actions">
                          {(st !== 'Approved' || !a.is_published) && (
                            <button
                              type="button"
                              className="btn-solid"
                              onClick={async () => {
                                try {
                                  await api(`/api/admin/articles/${a.id}`, {
                                    method: 'PUT',
                                    body: { review_status: 'Approved', is_published: true, flag_reason: '' },
                                    auth: true,
                                  });
                                  await syncAfter('Article approved and published.');
                                } catch (ex) {
                                  handleApiError(ex);
                                }
                              }}
                            >
                              <Icon name="check" size={15} /> Approve
                            </button>
                          )}
                          {st !== 'Flagged' && (
                            <button
                              type="button"
                              className="btn-glass"
                              onClick={async () => {
                                const reason = window.prompt('Reason for flagging this post (optional):', 'Inappropriate content') ?? '';
                                try {
                                  await api(`/api/admin/articles/${a.id}`, {
                                    method: 'PUT',
                                    body: { review_status: 'Flagged', is_published: false, flag_reason: reason.trim() },
                                    auth: true,
                                  });
                                  await syncAfter('Article flagged and hidden.');
                                } catch (ex) {
                                  handleApiError(ex);
                                }
                              }}
                            >
                              Flag
                            </button>
                          )}
                          <button type="button" className="btn-glass" onClick={() => setArticleDraft(a)}><Icon name="edit" size={15} /> Edit</button>
                          <button type="button" className="btn-glass" onClick={() => void removeCrud('articles', a.id, 'article')}><Icon name="trash" size={15} /></button>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        )}

        {/* TEAM */}
        {tab === 'team' && (
          <div className="admin-section">
            <div className="section-head">
              <h2 style={{ margin: 0 }}>Team Profiles ({team.length})</h2>
              <button type="button" className="btn-solid" onClick={() => setTeamDraft({ name: '', role: '', arm: '', bio: '', image_url: '', is_founder: false, display_order: team.length + 1, is_active: true })}>
                <Icon name="plus" size={16} /> Add Member
              </button>
            </div>
            {teamDraft && (
              <form className="glass-card card-pad form-stack admin-editor" onSubmit={(e) => { e.preventDefault(); void saveCrud('team', teamDraft, 'Team member', () => setTeamDraft(null)); }}>
                <div className="form-grid">
                  <label className="form-group"><span className="form-label">Name *</span><input className="form-input" required value={teamDraft.name || ''} onChange={(e) => setTeamDraft({ ...teamDraft, name: e.target.value })} /></label>
                  <label className="form-group"><span className="form-label">Role</span><input className="form-input" value={teamDraft.role || ''} onChange={(e) => setTeamDraft({ ...teamDraft, role: e.target.value })} /></label>
                  <label className="form-group"><span className="form-label">Arm / Area</span><input className="form-input" value={teamDraft.arm || ''} onChange={(e) => setTeamDraft({ ...teamDraft, arm: e.target.value })} /></label>
                  <label className="form-group"><span className="form-label">Order</span><input className="form-input" type="number" value={teamDraft.display_order ?? 0} onChange={(e) => setTeamDraft({ ...teamDraft, display_order: Number(e.target.value) })} /></label>
                </div>
                <UploadField label="Portrait photo" value={teamDraft.image_url || ''} accept="image/*" onChange={(v) => setTeamDraft({ ...teamDraft, image_url: v })} />
                <label className="form-group"><span className="form-label">Bio</span><textarea className="form-textarea" rows={3} value={teamDraft.bio || ''} onChange={(e) => setTeamDraft({ ...teamDraft, bio: e.target.value })} /></label>
                <div className="cta-row">
                  <label className="check-inline"><input type="checkbox" checked={teamDraft.is_founder ?? false} onChange={(e) => setTeamDraft({ ...teamDraft, is_founder: e.target.checked })} /> Founder</label>
                  <label className="check-inline"><input type="checkbox" checked={teamDraft.is_active ?? true} onChange={(e) => setTeamDraft({ ...teamDraft, is_active: e.target.checked })} /> Active</label>
                </div>
                <div className="cta-row"><button type="submit" className="btn-solid">Save</button><button type="button" className="btn-glass" onClick={() => setTeamDraft(null)}>Cancel</button></div>
              </form>
            )}
            <div className="admin-list">
              {team.map((m) => (
                <div key={m.id} className="glass-card card-pad admin-row">
                  <div><strong>{m.name}</strong> <span className="badge">{m.role}</span></div>
                  <div className="admin-row__actions">
                    <button type="button" className="btn-glass" onClick={() => setTeamDraft(m)}><Icon name="edit" size={15} /> Edit</button>
                    <button type="button" className="btn-glass" onClick={() => void removeCrud('team', m.id, 'team member')}><Icon name="trash" size={15} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GALLERY */}
        {tab === 'gallery' && (
          <div className="admin-section">
            <div className="section-head">
              <h2 style={{ margin: 0 }}>Photo Gallery ({gallery.length})</h2>
              <button type="button" className="btn-solid" onClick={() => setGalleryDraft({ album: 'outreach', title: '', caption: '', image_url: '', display_order: gallery.length + 1, is_active: true })}>
                <Icon name="plus" size={16} /> Add Photo
              </button>
            </div>
            {galleryDraft && (
              <form className="glass-card card-pad form-stack admin-editor" onSubmit={(e) => { e.preventDefault(); void saveCrud('gallery', galleryDraft, 'Photo', () => setGalleryDraft(null)); }}>
                <div className="form-grid">
                  <label className="form-group">
                    <span className="form-label">Album</span>
                    <select className="form-select" value={galleryDraft.album || 'outreach'} onChange={(e) => setGalleryDraft({ ...galleryDraft, album: e.target.value })}>
                      {['outreach', 'team', 'events', 'agency', 'community'].map((a) => <option key={a}>{a}</option>)}
                    </select>
                  </label>
                  <label className="form-group"><span className="form-label">Title</span><input className="form-input" value={galleryDraft.title || ''} onChange={(e) => setGalleryDraft({ ...galleryDraft, title: e.target.value })} /></label>
                </div>
                <UploadField label="Photo *" value={galleryDraft.image_url || ''} accept="image/*" onChange={(v) => setGalleryDraft({ ...galleryDraft, image_url: v })} />
                <label className="form-group"><span className="form-label">Alt caption</span><input className="form-input" value={galleryDraft.caption || ''} onChange={(e) => setGalleryDraft({ ...galleryDraft, caption: e.target.value })} /></label>
                <div className="cta-row"><button type="submit" className="btn-solid">Save</button><button type="button" className="btn-glass" onClick={() => setGalleryDraft(null)}>Cancel</button></div>
              </form>
            )}
            <div className="gallery-grid">
              {gallery.map((g) => (
                <div key={g.id} className="glass-card card-pad">
                  <div className="gallery-thumb" style={{ marginBottom: 8 }}>
                    <img src={resolveUrl(g.image_url)} alt={g.caption || g.title} loading="lazy" />
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{g.title}</div>
                  <div className="muted mono" style={{ fontSize: '0.75rem', marginBottom: 8 }}>{g.album}</div>
                  <div className="admin-row__actions">
                    <button type="button" className="btn-glass" onClick={() => setGalleryDraft(g)}><Icon name="edit" size={14} /></button>
                    <button type="button" className="btn-glass" onClick={() => void removeCrud('gallery', g.id, 'photo')}><Icon name="trash" size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DOCUMENTS */}
        {tab === 'documents' && (
          <div className="admin-section">
            <div className="section-head">
              <h2 style={{ margin: 0 }}>Documents &amp; Charter PDFs ({docs.length})</h2>
              <button type="button" className="btn-solid" onClick={() => setDocDraft({ title: '', description: '', file_url: '', display_order: docs.length + 1, is_active: true })}>
                <Icon name="plus" size={16} /> Add Document
              </button>
            </div>
            {docDraft && (
              <form className="glass-card card-pad form-stack admin-editor" onSubmit={(e) => { e.preventDefault(); void saveCrud('documents', docDraft, 'Document', () => setDocDraft(null)); }}>
                <label className="form-group"><span className="form-label">Title *</span><input className="form-input" required value={docDraft.title || ''} onChange={(e) => setDocDraft({ ...docDraft, title: e.target.value })} /></label>
                <UploadField label="PDF file" value={docDraft.file_url || ''} accept="application/pdf" onChange={(v) => setDocDraft({ ...docDraft, file_url: v })} />
                <label className="form-group"><span className="form-label">Description</span><textarea className="form-textarea" rows={2} value={docDraft.description || ''} onChange={(e) => setDocDraft({ ...docDraft, description: e.target.value })} /></label>
                <div className="cta-row"><button type="submit" className="btn-solid">Save</button><button type="button" className="btn-glass" onClick={() => setDocDraft(null)}>Cancel</button></div>
              </form>
            )}
            <div className="admin-list">
              {docs.map((d) => (
                <div key={d.id} className="glass-card card-pad admin-row">
                  <div><strong>{d.title}</strong> <span className="muted">{d.file_url ? 'PDF attached' : 'No file yet'}</span></div>
                  <div className="admin-row__actions">
                    <button type="button" className="btn-glass" onClick={() => setDocDraft(d)}><Icon name="edit" size={15} /> Edit</button>
                    <button type="button" className="btn-glass" onClick={() => void removeCrud('documents', d.id, 'document')}><Icon name="trash" size={15} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MEDIA LIBRARY */}
        {tab === 'media' && (
          <div className="admin-section">
            <div className="section-head">
              <h2 style={{ margin: 0 }}>Uploaded Media Library ({media.length})</h2>
              <label className="btn-solid upload-btn">
                <Icon name="upload" size={16} /> Upload File
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  hidden
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try {
                      const fd = new FormData();
                      fd.append('file', f);
                      await api('/api/admin/upload', { method: 'POST', body: fd, auth: true });
                      await syncAfter('File uploaded.');
                    } catch (ex) {
                      setErr((ex as Error).message);
                    } finally {
                      e.target.value = '';
                    }
                  }}
                />
              </label>
            </div>
            <div className="admin-list">
              {media.length === 0 && <div className="glass-card card-pad muted">No uploaded files yet. Upload images or PDFs here.</div>}
              {media.map((m) => (
                <div key={m.id} className="glass-card card-pad admin-row">
                  <div>
                    <strong>{m.filename}</strong> <span className="badge">{m.content_type}</span>{' '}
                    <span className="mono muted" style={{ fontSize: '0.82rem' }}>{Math.round(m.size / 1024)} KB · {m.url}</span>
                  </div>
                  <div className="admin-row__actions">
                    <a href={resolveUrl(m.url)} target="_blank" rel="noopener" className="btn-glass"><Icon name="external" size={15} /></a>
                    <button type="button" className="btn-glass" onClick={() => void removeCrud('media', m.id, 'file')}><Icon name="trash" size={15} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LEADS */}
        {tab === 'leads' && (
          <div className="admin-section">
            <div className="section-head">
              <h2 style={{ margin: 0 }}>Contact Enquiries ({leads.length})</h2>
              <div className="filter-pills" style={{ margin: 0 }}>
                {['All', 'Clients', 'Schools', 'Partners', 'Events', 'General'].map((f) => (
                  <button key={f} type="button" className={`filter-pill ${leadFilter === f ? 'is-active' : ''}`} onClick={() => setLeadFilter(f)}>{f}</button>
                ))}
              </div>
            </div>
            <div className="admin-list">
              {leads.filter((l) => leadFilter === 'All' || l.enquiry_type === leadFilter).length === 0 ? (
                <div className="glass-card card-pad muted">
                  No enquiries under “{leadFilter}” yet.
                </div>
              ) : (
                leads
                  .filter((l) => leadFilter === 'All' || l.enquiry_type === leadFilter)
                  .map((l) => (
                    <div key={l.id} className="glass-card card-pad">
                      <div className="section-head" style={{ marginBottom: 6 }}>
                        <div>
                          <strong>{l.full_name}</strong> · <a href={`mailto:${l.email}`}>{l.email}</a>
                          {l.organization && <span className="muted"> · {l.organization}</span>}
                        </div>
                        <div className="admin-row__actions">
                          <span className="badge">{l.enquiry_type}</span>
                          {!l.is_read && <span className="badge badge-clay">Unread</span>}
                          <button
                            type="button"
                            className="btn-glass"
                            onClick={async () => {
                              try {
                                await api(`/api/admin/leads/${l.id}`, { method: 'PUT', body: { is_read: !l.is_read }, auth: true });
                                await loadAll();
                              } catch (ex) {
                                handleApiError(ex);
                              }
                            }}
                          >
                            {l.is_read ? 'Mark unread' : 'Mark read'}
                          </button>
                          <button type="button" className="btn-glass" onClick={() => void removeCrud('leads', l.id, 'enquiry')}><Icon name="trash" size={15} /></button>
                        </div>
                      </div>
                      <p style={{ margin: '6px 0 4px' }}>{l.message}</p>
                      <div className="mono muted" style={{ fontSize: '0.78rem' }}>{new Date(l.created_at).toLocaleString()}</div>
                    </div>
                  ))
              )}
            </div>
          </div>
        )}

        {/* SETTINGS & ACCOUNT */}
        {tab === 'settings' && (
          <div className="admin-section">
            <form
              className="glass-card card-pad-lg form-stack"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await api('/api/admin/settings', { method: 'PUT', body: settingsMap, auth: true });
                  await syncAfter('Site settings saved.');
                } catch (ex) {
                  handleApiError(ex);
                }
              }}
            >
              <h2 style={{ margin: 0 }}>Site Copy &amp; Contact Settings</h2>
              {[
                ['hero_headline', 'Hero Headline'],
                ['hero_subheadline', 'Hero Subheadline'],
                ['announcement', 'Top Announcement Banner (leave blank to hide)'],
                ['contact_email', 'Agency & General Email'],
                ['schools_email', 'Schools Email'],
                ['partners_email', 'Partners & Events Email'],
                ['phone', 'Phone / WhatsApp Display'],
                ['whatsapp_url', 'WhatsApp URL'],
                ['linkedin_url', 'LinkedIn Company URL'],
                ['ursb_reg_no', 'URSB Registration Number'],
                ['ursb_note', 'URSB Verification Note'],
              ].map(([key, label]) => (
                <label key={key} className="form-group">
                  <span className="form-label">{label}</span>
                  <input
                    className="form-input"
                    value={settingsMap[key] || ''}
                    onChange={(e) => setSettingsMap({ ...settingsMap, [key]: e.target.value })}
                  />
                </label>
              ))}
              <div><button type="submit" className="btn-solid">Save Site Settings</button></div>
            </form>

            <form
              className="glass-card card-pad-lg form-stack"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await api('/api/admin/password', { method: 'POST', body: pwForm, auth: true });
                  setPwForm({ current_password: '', new_password: '' });
                  flash('Password changed.');
                } catch (ex) {
                  handleApiError(ex);
                }
              }}
            >
              <h2 style={{ margin: 0 }}>Change Admin Password</h2>
              <div className="form-grid">
                <label className="form-group">
                  <span className="form-label">Current password</span>
                  <input className="form-input" type="password" required value={pwForm.current_password}
                    onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })} />
                </label>
                <label className="form-group">
                  <span className="form-label">New password (min 10 chars)</span>
                  <input className="form-input" type="password" required minLength={10} value={pwForm.new_password}
                    onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })} />
                </label>
              </div>
              <div><button type="submit" className="btn-solid">Update Password</button></div>
            </form>
          </div>
        )}
      </section>
    </div>
  );
}
