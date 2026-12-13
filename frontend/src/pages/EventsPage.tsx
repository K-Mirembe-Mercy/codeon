import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Img } from '../components/Img';
import { api, withSlowNotice } from '../lib/api';
import { useSeo } from '../lib/seo';
import { useSiteData } from '../lib/siteData';
import type { EventItem } from '../lib/types';

export function EventsPage() {
  const { data } = useSiteData();
  useSeo('Events & Hackathons', 'Hackathons, workshops and community events run by CodeOn Ventures in Kampala.', '/events');

  const upcoming = data.events.filter((e) => e.status === 'Upcoming');
  const past = data.events.filter((e) => e.status !== 'Upcoming');

  const [modalEvent, setModalEvent] = useState<EventItem | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [org, setOrg] = useState('');
  const [note, setNote] = useState('');
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  const openModal = (ev: EventItem) => {
    setModalEvent(ev);
    setDone(false);
    setErr('');
    setNote(`Registering for: ${ev.title} (${ev.date_str})`);
  };

  const submitReg = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setSlow(false);
    setErr('');
    try {
      await withSlowNotice(
        api('/api/lead', {
          method: 'POST',
          body: {
            enquiry_type: 'Events',
            full_name: name.trim(),
            email: email.trim(),
            organization: org.trim(),
            message: note.trim() || `Event registration: ${modalEvent?.title}`,
            website,
          },
        }),
        () => setSlow(true),
      );
      setDone(true);
      setName('');
      setEmail('');
      setOrg('');
    } catch (ex) {
      setErr((ex as Error).message);
    } finally {
      setBusy(false);
      setSlow(false);
    }
  };

  return (
    <div className="page-stack">
      <section className="stage-panel">
        <div className="crumbs"><Link to="/">Home</Link> / <span>Events</span></div>
        <div className="status-pill"><span className="dot" /> ARM 03 — TECH EVENTS &amp; HACKATHONS</div>
        <h1 className="subpage-headline">Where the whole community shows up.</h1>
        <p className="hero-lead">
          Led by Humphrey and Josephyne, our events bring student builders, schools, mentors and partners into one room.
        </p>

        <div className="glass-card card-pad-lg section-block">
          <div className="bento-pair">
            <div>
              <span className="badge" style={{ marginBottom: 12 }}>Community, code &amp; sprints</span>
              <h2 className="section-title">Sprints and workshops built around real problems.</h2>
              <p className="body-p">
                Student entry to CodeOn hackathons is free. Register with a team or show up solo — we help match solo
                builders into teams on-site.
              </p>
              <div className="cta-row">
                <Link to="/contact?type=Events" className="btn-solid">Host or Sponsor an Event <Icon name="arrow" size={16} /></Link>
              </div>
            </div>
            <div className="bento-photos">
              <div className="bento-photo-full"><Img src="/images/embassy1.webp" alt="CodeOn member speaking at a tech event" eager /></div>
              <div className="bento-photo-thumb"><Img src="/images/embassy2.webp" alt="CodeOn members at the American Center Kampala" /></div>
              <div className="bento-photo-thumb"><Img src="/images/events_hackathon_room.webp" alt="Participants working on laptops at a hackathon" /></div>
            </div>
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="section-block">
          <div className="eyebrow">Upcoming</div>
          <h2 className="section-title" style={{ marginBottom: 16 }}>Upcoming Events &amp; Hackathons</h2>
          {upcoming.length === 0 ? (
            <div className="glass-card card-pad">
              <h3 style={{ margin: '0 0 6px' }}>Upcoming dates in scoping</h3>
              <p className="muted" style={{ margin: '0 0 12px' }}>
                No upcoming dates are announced right now. Register your interest or follow us on X (@CodeOn_UG) to hear
                first when the next sprint opens.
              </p>
              <Link to="/contact?type=Events" className="btn-glass">Notify me about upcoming events</Link>
            </div>
          ) : (
            <div className="grid-2col">
              {upcoming.map((ev) => (
                <article key={ev.id} className="glass-card work-card">
                  <div className="work-card__media"><Img src={ev.image_url} alt={ev.title} /></div>
                  <div className="card-pad">
                    <div className="work-card__meta">
                      <span className="badge badge-clay">Upcoming</span>
                      <span className="badge">{ev.category}</span>
                    </div>
                    <h3>{ev.title}</h3>
                    {ev.subtitle && <p className="muted" style={{ fontWeight: 500 }}>{ev.subtitle}</p>}
                    <p className="muted">{ev.description}</p>
                    <p className="mono" style={{ fontSize: '0.84rem' }}>{ev.date_str} · {ev.location}</p>
                    <div className="cta-row">
                      {ev.registration_url ? (
                        <a href={ev.registration_url} target="_blank" rel="noopener" className="btn-solid">
                          Register <Icon name="external" size={15} />
                        </a>
                      ) : (
                        <button type="button" className="btn-solid" onClick={() => openModal(ev)}>
                          Register Now <Icon name="arrow" size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Past Events */}
        <div className="section-block">
          <div className="eyebrow">Archive</div>
          <h2 className="section-title" style={{ marginBottom: 16 }}>Past Events</h2>
          <div className="grid-2col">
            {past.map((ev) => (
              <article key={ev.id} className="glass-card work-card">
                <div className="work-card__media"><Img src={ev.image_url} alt={ev.title} /></div>
                <div className="card-pad">
                  <div className="work-card__meta">
                    <span className="badge">{ev.category}</span>
                    <span className="muted" style={{ fontSize: '0.84rem' }}>{ev.date_str} · {ev.location}</span>
                  </div>
                  <h3>{ev.title}</h3>
                  {ev.subtitle && <p className="muted" style={{ fontWeight: 500 }}>{ev.subtitle}</p>}
                  <p className="muted" style={{ marginBottom: 0 }}>{ev.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {modalEvent && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={`Register for ${modalEvent.title}`}
          onClick={(e) => { if (e.target === e.currentTarget) setModalEvent(null); }}>
          <div className="modal-card glass-chrome card-pad-lg">
            <div className="section-head" style={{ marginBottom: 12 }}>
              <div>
                <div className="eyebrow">Event Registration</div>
                <h2 style={{ margin: 0, fontSize: '1.35rem' }}>{modalEvent.title}</h2>
              </div>
              <button type="button" className="icon-btn" onClick={() => setModalEvent(null)} aria-label="Close modal">
                <Icon name="close" size={18} />
              </button>
            </div>
            {done ? (
              <div className="form-status is-success">
                <p><strong>You’re registered!</strong> Our events team has received your registration and will follow up by email.</p>
                <button type="button" className="btn-solid" onClick={() => setModalEvent(null)}>Done</button>
              </div>
            ) : (
              <form onSubmit={submitReg} className="form-stack">
                <div style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true">
                  <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                </div>
                <label className="form-group">
                  <span className="form-label">Full name *</span>
                  <input className="form-input" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <label className="form-group">
                  <span className="form-label">Email address *</span>
                  <input className="form-input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <label className="form-group">
                  <span className="form-label">School, university or team</span>
                  <input className="form-input" value={org} onChange={(e) => setOrg(e.target.value)} />
                </label>
                <label className="form-group">
                  <span className="form-label">Notes</span>
                  <textarea className="form-textarea" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
                </label>
                {err && <div className="field-error">{err}</div>}
                {slow && <div className="muted" style={{ fontSize: '0.88rem' }}>Waking up server…</div>}
                <div className="cta-row" style={{ marginTop: 6 }}>
                  <button type="submit" className="btn-solid" disabled={busy}>{busy ? 'Submitting…' : 'Confirm Registration'}</button>
                  <button type="button" className="btn-glass" onClick={() => setModalEvent(null)}>Cancel</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
