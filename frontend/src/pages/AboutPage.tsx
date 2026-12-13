import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Img } from '../components/Img';
import { FLYWHEEL, PRINCIPLES } from '../data/fallbackData';
import { useSeo } from '../lib/seo';
import { useSettings } from '../lib/siteData';

export function AboutPage() {
  const s = useSettings();
  useSeo('About CodeOn', 'Origin story, philosophy, four principles and URSB registration for CodeOn Ventures Ltd.', '/about');

  return (
    <div className="page-stack">
      <section className="stage-panel">
        <div className="crumbs"><Link to="/">Home</Link> / <span>About CodeOn</span></div>
        <div className="status-pill"><span className="dot" /> ABOUT CODEON VENTURES LTD.</div>
        <h1 className="subpage-headline">Local minds solve local problems best.</h1>
        <p className="hero-lead">{s.philosophy_text}</p>

        <div className="glass-card card-pad-lg section-block">
          <div className="bento-pair">
            <div>
              <div className="eyebrow">Origin Story</div>
              <h2 className="section-title">From a secondhand Toshiba laptop in Kampala.</h2>
              <p className="body-p">
                CodeOn Ventures Ltd. was founded in Kampala, Uganda by <strong>Kafeero Mirembe Mercy</strong>, who taught
                herself programming — Python, HTML, CSS, JavaScript and C — on a secondhand Toshiba laptop before
                studying Cyber Security and Digital Forensics at Victoria University.
              </p>
              <p className="body-p">
                Self-taught builders in Uganda too often learn in isolation without hardware, mentors or a pathway into real
                engineering work. CodeOn was built to eliminate that isolation and bridge the gap between raw talent and
                meaningful opportunity.
              </p>
              <blockquote className="quote-box">
                “{s.mission}”
              </blockquote>
            </div>
            <div className="bento-photos">
              <div className="bento-photo-full">
                <Img src="/images/team_lineup.webp" alt="CodeOn Ventures builders and leaders in Kampala" eager />
              </div>
              <div className="bento-photo-thumb">
                <Img src="/images/outreach_classroom.webp" alt="Classroom coding session in Uganda" />
              </div>
              <div className="bento-photo-thumb">
                <Img src="/images/agency3.webp" alt="Student Dev Agency planning session" />
              </div>
            </div>
          </div>
        </div>

        <div className="section-block grid-2col">
          <div className="glass-card card-pad">
            <div className="eyebrow">Mission</div>
            <h3>Bound by code, driven by purpose</h3>
            <p className="muted">{s.mission}</p>
          </div>
          <div className="glass-card card-pad">
            <div className="eyebrow">Vision</div>
            <h3>Skills, community &amp; opportunity</h3>
            <p className="muted">{s.vision}</p>
          </div>
        </div>

        <div className="section-block">
          <div className="eyebrow">Non-Negotiable Culture</div>
          <h2 className="section-title" style={{ marginBottom: 20 }}>Our Four Principles</h2>
          <div className="grid-2col">
            {PRINCIPLES.map((pr, i) => (
              <div key={pr.title} className="glass-card card-pad">
                <span className="badge" style={{ marginBottom: 10 }}>0{i + 1}</span>
                <h3>{pr.title}</h3>
                <p className="muted" style={{ marginBottom: 0 }}>{pr.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="section-block">
          <div className="eyebrow">Sustainability</div>
          <h2 className="section-title" style={{ marginBottom: 20 }}>How commercial work funds school outreach</h2>
          <div className="grid-3col">
            {FLYWHEEL.map((p) => (
              <Link key={p.key} to={p.to} className="glass-card card-pad">
                <div className="badge" style={{ marginBottom: 10 }}>{p.kicker}</div>
                <h3>{p.title}</h3>
                <p className="muted">{p.text}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="section-block glass-card card-pad-lg">
          <div className="section-head" style={{ marginBottom: 12 }}>
            <div>
              <div className="eyebrow">Corporate Registration</div>
              <h2 className="section-title" style={{ marginBottom: 6 }}>Uganda Registration Services Bureau (URSB)</h2>
            </div>
            <span className="badge"><Icon name="shield" size={14} /> Reg. {s.ursb_reg_no}</span>
          </div>
          <p className="body-p" style={{ marginBottom: 12 }}>{s.ursb_note}</p>
          <div className="cta-row" style={{ marginTop: 8 }}>
            <Link to="/contact?type=Partners" className="btn-solid">Partner With Us <Icon name="arrow" size={16} /></Link>
            <Link to="/team" className="btn-glass">Meet the Team</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
