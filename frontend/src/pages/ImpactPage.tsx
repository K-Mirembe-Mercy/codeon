import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { ImpactCounters } from '../components/ImpactCounters';
import { resolveUrl } from '../lib/api';
import { useSeo } from '../lib/seo';
import { useSiteData } from '../lib/siteData';

export function ImpactPage() {
  const { data } = useSiteData();
  const { impact, documents, settings } = data;
  useSeo('Impact & Charter', 'Verified reach across schools, universities, pupils and students plus The CodeOn Charter.', '/impact');

  return (
    <div className="page-stack">
      <section className="stage-panel">
        <div className="crumbs"><Link to="/">Home</Link> / <span>Impact</span></div>
        <div className="status-pill"><span className="dot" /> MEASURABLE IMPACT</div>
        <h1 className="subpage-headline">Every figure counted honestly, without overlap.</h1>
        <p className="hero-lead">
          Company-reported figures tracking the schools, universities, pupils and students reached through CodeOn’s
          outreach, chapters and hackathons.
        </p>

        <div className="section-block">
          <ImpactCounters />
        </div>

        <div className="section-block grid-2col">
          <div className="glass-card card-pad">
            <div className="eyebrow">Methodology</div>
            <h2>How these metrics are defined</h2>
            <p className="body-p">{impact.methodology}</p>
            <div className="badge">Last updated: {impact.last_updated || 'Current'}</div>
          </div>
          <div className="glass-card card-pad">
            <div className="eyebrow">Breakdown</div>
            <ul className="check-list">
              <li><Icon name="check" size={16} /> <strong>{impact.schools} Schools reached:</strong> distinct primary and secondary schools visited.</li>
              <li><Icon name="check" size={16} /> <strong>{impact.universities} Universities reached:</strong> distinct campus communities engaged.</li>
              <li><Icon name="check" size={16} /> <strong>{impact.pupils.toLocaleString()}+ Pupils reached:</strong> primary and secondary learners.</li>
              <li><Icon name="check" size={16} /> <strong>{impact.students.toLocaleString()}+ Students reached:</strong> university and tertiary builders.</li>
            </ul>
          </div>
        </div>

        <div className="section-block">
          <div className="eyebrow">Documents &amp; Reports</div>
          <h2 className="section-title" style={{ marginBottom: 16 }}>The CodeOn Charter &amp; Publications</h2>
          <div className="grid-2col">
            {documents.map((doc) => (
              <div key={doc.id} className="glass-card card-pad">
                <span className="badge" style={{ marginBottom: 10 }}>PDF Document</span>
                <h3>{doc.title}</h3>
                <p className="muted">{doc.description}</p>
                {doc.file_url ? (
                  <a href={resolveUrl(doc.file_url)} target="_blank" rel="noopener" className="btn-solid">
                    <Icon name="download" size={16} /> Download PDF
                  </a>
                ) : (
                  <a href={`mailto:${settings.contact_email}?subject=${encodeURIComponent(`Request: ${doc.title}`)}`} className="btn-glass">
                    <Icon name="mail" size={16} /> Request copy ({settings.contact_email})
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function PartnersPage() {
  const { data } = useSiteData();
  useSeo('Partners', `CodeOn's ${data.partners.total} past partnerships and how organisations collaborate with us.`, '/partners');

  return (
    <div className="page-stack">
      <section className="stage-panel">
        <div className="crumbs"><Link to="/">Home</Link> / <span>Partners</span></div>
        <div className="status-pill"><span className="dot" /> PAST PARTNERSHIPS · {data.partners.total} TOTAL</div>
        <h1 className="subpage-headline">Organisations and communities we’ve built alongside.</h1>
        <p className="hero-lead">
          These {data.partners.total} entries represent CodeOn’s past partnerships. Listing a past collaboration does not
          imply ongoing endorsement.
        </p>

        <div className="partners-grid section-block">
          {data.partners.items.map((p, idx) => (
            <article key={p.id} className="glass-card card-pad partner-card">
              <div className="partner-card__num mono">{String(idx + 1).padStart(2, '0')}</div>
              <h3>{p.name}</h3>
              {p.category && <span className="badge">{p.category}</span>}
              <p className="muted" style={{ marginTop: 10 }}>{p.description || 'Past partnership with the CodeOn community.'}</p>
              {p.website_url && (
                <a href={p.website_url} target="_blank" rel="noopener" className="link-inline">
                  Website <Icon name="external" size={14} />
                </a>
              )}
            </article>
          ))}
        </div>

        <div className="glass-card card-pad-lg section-block" style={{ textAlign: 'center' }}>
          <h2 className="section-title">Partner with CodeOn</h2>
          <p className="muted" style={{ maxWidth: 560, margin: '8px auto 18px' }}>
            Sponsor school coding visits, co-host a hackathon or commission software through the Student Dev Agency.
          </p>
          <Link to="/contact?type=Partners" className="btn-solid">
            Start a Partnership Conversation <Icon name="arrow" size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
