import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Img } from '../components/Img';
import { FLYWHEEL } from '../data/fallbackData';
import { useSeo } from '../lib/seo';

export function WhatWeDoPage() {
  useSeo('What We Do', 'Software development, innovation consulting and school/university coding education.', '/what-we-do');
  return (
    <div className="page-stack">
      <section className="stage-panel">
        <div className="crumbs"><Link to="/">Home</Link> / <span>What We Do</span></div>
        <div className="status-pill"><span className="dot" /> THREE INTERLOCKING ARMS</div>
        <h1 className="subpage-headline">Software engineering, innovation, and education under one roof.</h1>
        <p className="hero-lead">
          CodeOn Ventures Ltd. connects commercial software delivery with grassroots coding access so every project builds
          real talent and funds the next classroom.
        </p>

        <div className="grid-3col section-block">
          {FLYWHEEL.map((p, i) => (
            <div key={p.key} className="glass-card card-pad">
              <div className="flywheel-card__top">
                <span className="arm-tile"><Icon name={p.icon} size={24} /></span>
                <span className="badge">Arm 0{i + 1}</span>
              </div>
              <h3>{p.title}</h3>
              <p className="muted">{p.text}</p>
              <Link to={p.to} className="btn-solid" style={{ marginTop: 8 }}>
                Explore <Icon name="arrow" size={15} />
              </Link>
            </div>
          ))}
        </div>

        <div className="grid-3col section-block">
          <div className="glass-card card-pad">
            <div className="eyebrow">01 · Commercial Software</div>
            <h3>Production Platforms &amp; MVPs</h3>
            <p className="muted">Web applications, mobile apps (Flutter), internal tools, REST APIs, and local payment integrations (MTN MoMo &amp; Airtel Money).</p>
          </div>
          <div className="glass-card card-pad">
            <div className="eyebrow">02 · Innovation &amp; AI</div>
            <h3>Applied Problem Solving</h3>
            <p className="muted">Rapid prototyping, AI assistants grounded in verified knowledge, and hackathon sprints focused on Ugandan mobility, education and services.</p>
          </div>
          <div className="glass-card card-pad">
            <div className="eyebrow">03 · Digital Education</div>
            <h3>Schools &amp; University Chapters</h3>
            <p className="muted">Hands-on coding with our own laptops, mentorship, mastery certificates, and peer-led university chapters.</p>
          </div>
        </div>

        <div className="glass-card card-pad-lg section-block">
          <div className="bento-pair">
            <div>
              <div className="eyebrow">Case Studies</div>
              <h2 className="section-title">See what we have shipped.</h2>
              <p className="body-p">Explore production platforms, prototypes and education programmes with transparent challenge, role and outcome breakdowns.</p>
              <div className="cta-row">
                <Link to="/work" className="btn-solid">Our Work <Icon name="arrow" size={16} /></Link>
                <Link to="/contact?type=Clients" className="btn-glass">Start a Project</Link>
              </div>
            </div>
            <div className="bento-photos">
              <div className="bento-photo-full"><Img src="/images/agency1.webp" alt="CodeOn developers collaborating" /></div>
              <div className="bento-photo-thumb"><Img src="/images/outreach_showing_laptop.webp" alt="School outreach session" /></div>
              <div className="bento-photo-thumb"><Img src="/images/events_hackathon_room.webp" alt="Hackathon sprint room" /></div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function AgencyPage() {
  useSeo('Student Dev Agency', 'Hire CodeOn student developers in Kampala for web platforms, mobile apps and internal tools.', '/agency');
  return (
    <div className="page-stack">
      <section className="stage-panel">
        <div className="crumbs"><Link to="/">Home</Link> / <span>Student Dev Agency</span></div>
        <div className="status-pill"><span className="dot" /> ARM 01 — STUDENT DEV AGENCY</div>
        <h1 className="subpage-headline">A dev studio, run by students who already ship.</h1>
        <p className="hero-lead">Real clients. Real deadlines. Real code in production — built by CodeOn’s strongest developers in Kampala.</p>

        <div className="glass-card card-pad-lg section-block">
          <div className="bento-pair">
            <div>
              <span className="badge" style={{ marginBottom: 12 }}>Client Process · Led by Justin</span>
              <h2 className="section-title">Client work, run the way a studio should.</h2>
              <p className="body-p">
                The CodeOn agency takes on real client work — from web platforms to internal tools — under the same
                discovery-to-delivery process a professional studio runs, staffed by our vetted university developers.
              </p>
              <ul className="check-list">
                <li><Icon name="check" size={16} /> Discovery, sprint build, and documented handover — full source-code ownership</li>
                <li><Icon name="check" size={16} /> Architectural reviews and QA overseen by Justin, Agency Manager</li>
                <li><Icon name="check" size={16} /> MTN MoMo, Airtel Money, Stripe, WhatsApp bots, React, Flutter &amp; Python</li>
              </ul>
              <div className="cta-row">
                <Link to="/contact?type=Clients" className="btn-solid">Start a Project <Icon name="arrow" size={16} /></Link>
                <Link to="/work" className="btn-glass">View Case Studies</Link>
              </div>
            </div>
            <div className="bento-photos">
              <div className="bento-photo-full"><Img src="/images/agency3.webp" alt="Agency planning session around a boardroom table" eager /></div>
              <div className="bento-photo-thumb"><Img src="/images/agency2.webp" alt="Agency team members together after a session" /></div>
              <div className="bento-photo-thumb"><Img src="/images/team_screen.webp" alt="Agency team reviewing CodeOn platform on screen" /></div>
            </div>
          </div>
        </div>

        <div className="section-block">
          <div className="eyebrow">How We Work</div>
          <h2 className="section-title" style={{ marginBottom: 20 }}>A three-step process built for real deadlines.</h2>
          <div className="grid-3col">
            <div className="glass-card card-pad">
              <span className="badge" style={{ marginBottom: 10 }}>Step 01</span>
              <h3>Discovery</h3>
              <p className="muted">We scope the real problem with you — requirements, constraints, integrations and success metrics before writing a single line of code.</p>
            </div>
            <div className="glass-card card-pad">
              <span className="badge" style={{ marginBottom: 10 }}>Step 02</span>
              <h3>Build</h3>
              <p className="muted">Short, reviewed sprint cycles with Justin overseeing architecture, code quality, security and pace.</p>
            </div>
            <div className="glass-card card-pad">
              <span className="badge" style={{ marginBottom: 10 }}>Step 03</span>
              <h3>Deliver</h3>
              <p className="muted">A working, well-documented product with full source-code ownership and optional ongoing maintenance.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
