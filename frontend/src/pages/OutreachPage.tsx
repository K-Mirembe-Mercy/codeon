import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Img } from '../components/Img';
import { Lightbox, type LightboxPhoto } from '../components/Lightbox';
import { PRINCIPLES } from '../data/fallbackData';
import { useSeo } from '../lib/seo';
import { useSiteData } from '../lib/siteData';

export function OutreachPage() {
  const { data } = useSiteData();
  const s = data.settings;
  useSeo('Education & Outreach', 'Build. Solve. Belong. — hands-on coding and laptops taken directly into classrooms across Uganda.', '/outreach');

  const photos = data.gallery.filter((g) => g.album === 'outreach');
  const lbPhotos: LightboxPhoto[] = photos.map((g) => ({ src: g.image_url, alt: g.caption || g.title, caption: g.title }));
  const [lbIdx, setLbIdx] = useState<number | null>(null);

  return (
    <div className="page-stack">
      <section className="stage-panel">
        <div className="crumbs"><Link to="/">Home</Link> / <span>Education &amp; Outreach</span></div>
        <div className="status-pill"><span className="dot" /> ARM 02 — BUILD. SOLVE. BELONG.</div>
        <h1 className="subpage-headline">Coding literacy, taken directly into the classroom.</h1>
        <p className="hero-lead">
          Led by Evelyne and Ramathan, our schools and certification programme brings real laptops, real code and a real
          sense of belonging to classrooms across Uganda.
        </p>

        <div className="glass-card card-pad-lg section-block">
          <div className="bento-pair">
            <div>
              <span className="badge badge-clay" style={{ marginBottom: 12 }}>Led by Evelyne &amp; Ramathan</span>
              <h2 className="section-title">Built around belonging, not just curriculum.</h2>
              <p className="body-p">
                Schools do not need a computer lab to welcome CodeOn — our outreach team brings laptops directly to your
                classrooms, funded through our Student Dev Agency and partners.
              </p>
              <ul className="check-list">
                <li><Icon name="check" size={16} /> Hands-on sessions — real laptops, real code, real small wins</li>
                <li><Icon name="check" size={16} /> Structured CodeOn Mastery Certification learners carry forward</li>
                <li><Icon name="check" size={16} /> Primary &amp; secondary classrooms across Kampala and upcountry Uganda</li>
              </ul>
              <blockquote className="quote-box">“{s.mission}”</blockquote>
              <Link to="/contact?type=Schools" className="btn-solid btn-clay-solid">
                Request a School Session <Icon name="arrow" size={16} />
              </Link>
            </div>
            <div className="bento-photos">
              <div className="bento-photo-full"><Img src="/images/outreach_classroom.webp" alt="A packed classroom during a CodeOn outreach session" eager /></div>
              <div className="bento-photo-thumb"><Img src="/images/outreach_laptop_kids.webp" alt="Young students gathered around a laptop with CodeOn banner" /></div>
              <div className="bento-photo-thumb"><Img src="/images/outreach_showing_laptop.webp" alt="CodeOn volunteer showing code to students" /></div>
            </div>
          </div>
        </div>

        <div className="section-block">
          <div className="section-head">
            <div>
              <div className="eyebrow">In the Field</div>
              <h2 className="section-title">From classrooms across Uganda</h2>
              <p className="muted" style={{ margin: '4px 0 0' }}>Click any photo to view in full size.</p>
            </div>
            <Link to="/impact" className="btn-glass">See Impact Numbers</Link>
          </div>
          <div className="gallery-grid">
            {photos.map((g, i) => (
              <button key={g.id} type="button" className="glass-card gallery-card-btn" onClick={() => setLbIdx(i)}>
                <div className="gallery-thumb">
                  <Img src={g.image_url} alt={g.caption || g.title} sizes="(min-width: 1024px) 28vw, 45vw" />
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

export function CommunityPage() {
  useSeo('Community', 'Developer chapters, open membership and peer-learning across Ugandan universities and schools.', '/community');
  return (
    <div className="page-stack">
      <section className="stage-panel">
        <div className="crumbs"><Link to="/">Home</Link> / <span>Community</span></div>
        <div className="status-pill"><span className="dot" /> CODEON COMMUNITY</div>
        <h1 className="subpage-headline">No builder left alone.</h1>
        <p className="hero-lead">
          Community membership is free and open to learners across all universities and schools — no degree or prior
          experience required.
        </p>

        <div className="glass-card card-pad-lg section-block">
          <div className="bento-pair">
            <div>
              <div className="eyebrow">Chapters &amp; Peer Learning</div>
              <h2 className="section-title">Learn together, build together, lift as you climb.</h2>
              <p className="body-p">
                Through campus chapters, weekend sessions and hackathons, beginners sit next to experienced builders. Top
                builders are invited into the Student Dev Agency where they work on real client systems.
              </p>
              <div className="cta-row">
                <Link to="/contact?type=General" className="btn-solid">Join as a Member <Icon name="arrow" size={16} /></Link>
                <Link to="/contact?type=Partners" className="btn-glass">Start a Campus Chapter</Link>
              </div>
            </div>
            <div className="bento-photos">
              <div className="bento-photo-full"><Img src="/images/team_four_named.webp" alt="Isaac, James, Emmanuelle and Mirembe at a CodeOn event" eager /></div>
              <div className="bento-photo-thumb"><Img src="/images/outreach_blue_wave.webp" alt="Students excited to learn" /></div>
              <div className="bento-photo-thumb"><Img src="/images/team_river_dock.webp" alt="CodeOn team retreat" /></div>
            </div>
          </div>
        </div>

        <div className="section-block grid-2col">
          {PRINCIPLES.map((p, i) => (
            <div key={p.title} className="glass-card card-pad">
              <span className="badge" style={{ marginBottom: 8 }}>Principle 0{i + 1}</span>
              <h3>{p.title}</h3>
              <p className="muted" style={{ marginBottom: 0 }}>{p.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
