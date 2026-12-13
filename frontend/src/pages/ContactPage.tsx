import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { api, withSlowNotice } from '../lib/api';
import { useSeo } from '../lib/seo';
import { useSettings } from '../lib/siteData';
import type { EnquiryType } from '../lib/types';

const PATHS: { type: EnquiryType; title: string; hint: string; placeholder: string }[] = [
  { type: 'Clients', title: 'Clients / Project', hint: 'Web platforms, mobile apps, MVPs, internal tools', placeholder: 'What are you building, what is your timeline and budget range?' },
  { type: 'Schools', title: 'Schools', hint: 'Request a Build. Solve. Belong. visit or donate laptops', placeholder: 'School name, district, age group and preferred school term…' },
  { type: 'Partners', title: 'Partners', hint: 'Institutional, NGO, university or CSR partnerships', placeholder: 'Tell us about your organisation and how you’d like to partner…' },
  { type: 'Events', title: 'Events', hint: 'Host, sponsor or join a hackathon / workshop', placeholder: 'Event idea, venue or hackathon enquiry…' },
  { type: 'General', title: 'General', hint: 'Community membership, certificates, press or other enquiries', placeholder: 'How can the CodeOn team help?' },
];

export function ContactPage() {
  const s = useSettings();
  const [params, setParams] = useSearchParams();
  useSeo('Contact CodeOn', 'Reach CodeOn Ventures for client software projects, school visits, partnerships or events.', '/contact');

  const initial = (PATHS.find((p) => p.type.toLowerCase() === (params.get('type') || '').toLowerCase())?.type) || 'Clients';
  const [type, setType] = useState<EnquiryType>(initial);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [org, setOrg] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const qType = params.get('type');
    const found = PATHS.find((p) => p.type.toLowerCase() === (qType || '').toLowerCase());
    if (found) setType(found.type);
  }, [params]);

  const activePath = PATHS.find((p) => p.type === type) || PATHS[0];

  const selectPath = (t: EnquiryType) => {
    setType(t);
    setParams({ type: t });
    setSent(false);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setSlow(false);
    setError('');
    try {
      await withSlowNotice(
        api('/api/lead', {
          method: 'POST',
          body: {
            enquiry_type: type,
            full_name: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            organization: org.trim(),
            message: message.trim(),
            website,
          },
        }),
        () => setSlow(true),
      );
      setSent(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setOrg('');
      setMessage('');
    } catch (ex) {
      setError((ex as Error).message);
    } finally {
      setBusy(false);
      setSlow(false);
    }
  };

  return (
    <div className="page-stack">
      <section className="stage-panel">
        <div className="crumbs"><Link to="/">Home</Link> / <span>Contact</span></div>
        <div className="status-pill"><span className="dot" /> REACH THE CODEON TEAM</div>
        <h1 className="subpage-headline">Let’s build something together.</h1>
        <p className="hero-lead">Choose your path below — every message goes straight into CodeOn’s inbox.</p>

        <div className="contact-layout section-block">
          <div className="glass-card card-pad-lg">
            <div className="enquiry-tabs" role="tablist" aria-label="Enquiry type">
              {PATHS.map((p) => (
                <button
                  key={p.type}
                  type="button"
                  role="tab"
                  aria-selected={type === p.type}
                  className={`filter-pill ${type === p.type ? 'is-active' : ''}`}
                  onClick={() => selectPath(p.type)}
                >
                  {p.title}
                </button>
              ))}
            </div>
            <p className="muted" style={{ margin: '12px 0 18px' }}>{activePath.hint}</p>

            {sent ? (
              <div className="form-status is-success">
                <h3>Message received!</h3>
                <p>Thank you for reaching out under <strong>{type}</strong>. Our team will reply to your email shortly.</p>
                <button type="button" className="btn-solid" onClick={() => setSent(false)}>Send another message</button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="form-stack">
                <div style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true">
                  <label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
                </div>
                <div className="form-grid">
                  <label className="form-group">
                    <span className="form-label">Full name *</span>
                    <input className="form-input" required minLength={2} value={fullName} onChange={(e) => setFullName(e.target.value)} />
                  </label>
                  <label className="form-group">
                    <span className="form-label">Email address *</span>
                    <input className="form-input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                  </label>
                  <label className="form-group">
                    <span className="form-label">Phone / WhatsApp</span>
                    <input className="form-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+256 …" />
                  </label>
                  <label className="form-group">
                    <span className="form-label">Organisation / School</span>
                    <input className="form-input" value={org} onChange={(e) => setOrg(e.target.value)} />
                  </label>
                </div>
                <label className="form-group">
                  <span className="form-label">Message *</span>
                  <textarea className="form-textarea" rows={5} required minLength={5} placeholder={activePath.placeholder}
                    value={message} onChange={(e) => setMessage(e.target.value)} />
                </label>
                {error && <div className="field-error" role="alert">{error}</div>}
                {slow && <div className="muted" style={{ fontSize: '0.9rem' }}>Connecting to server…</div>}
                <div>
                  <button type="submit" className="btn-solid" disabled={busy}>
                    {busy ? 'Sending…' : `Send ${activePath.type} Enquiry`} <Icon name="send" size={16} />
                  </button>
                </div>
              </form>
            )}
          </div>

          <aside className="contact-aside">
            <div className="glass-card card-pad">
              <div className="eyebrow">Direct Inboxes</div>
              <ul className="footer-list">
                <li><a href={`mailto:${s.contact_email}`}><Icon name="mail" size={16} /> <span><strong>Agency &amp; General:</strong> {s.contact_email}</span></a></li>
                <li><a href={`mailto:${s.schools_email}`}><Icon name="book" size={16} /> <span><strong>School Outreach:</strong> {s.schools_email}</span></a></li>
                <li><a href={`mailto:${s.partners_email}`}><Icon name="handshake" size={16} /> <span><strong>Partners &amp; Events:</strong> {s.partners_email}</span></a></li>
              </ul>
            </div>
            <div className="glass-card card-pad">
              <div className="eyebrow">Instant Chat</div>
              <h3>WhatsApp Direct</h3>
              <p className="muted">Fastest response from our Kampala team during working hours.</p>
              <a href={s.whatsapp_url} target="_blank" rel="noopener" className="btn-solid">
                <Icon name="message" size={16} /> {s.phone}
              </a>
            </div>
            <div className="glass-card card-pad">
              <div className="eyebrow">Base of Operations</div>
              <h3>{s.address}</h3>
              <p className="muted" style={{ marginBottom: 0 }}>
                Working across university chapters, partner hubs and schools nationwide.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
