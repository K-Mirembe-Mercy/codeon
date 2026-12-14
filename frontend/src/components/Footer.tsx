import { Link } from 'react-router-dom';
import { useSettings } from '../lib/siteData';
import { Icon } from './Icon';

export function Footer() {
  const s = useSettings();
  const year = Math.max(2027, new Date().getFullYear());
  return (
    <footer className="site-footer glass-chrome">
      <div className="site-footer__grid">
        <div className="site-footer__brand">
          <Link to="/" className="brand-lockup brand-lockup--footer" aria-label="CodeOn home">
            <img src="/images/logo-dark.png" className="brand-lockup__logo logo-dark" alt="CodeOn logo" width={40} height={40} loading="lazy" />
            <img src="/images/logo-light.png" className="brand-lockup__logo logo-light" alt="" width={40} height={40} loading="lazy" />
            <strong>CodeOn</strong>
          </Link>
          <p className="site-footer__tag">{s.tagline}</p>
          <p className="muted">{s.company_name} brings together technology solutions, innovation and community — based in {s.address}.</p>
        </div>
        <div>
          <h2 className="footer-heading">Organisation</h2>
          <ul className="footer-list">
            <li><Link to="/about">About CodeOn</Link></li>
            <li><Link to="/what-we-do">What We Do</Link></li>
            <li><Link to="/work">Our Work</Link></li>
            <li><Link to="/impact">Impact</Link></li>
            <li><Link to="/partners">Partners</Link></li>
            <li><Link to="/team">Team</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="footer-heading">Contact &amp; inboxes</h2>
          <ul className="footer-list">
            <li><a href={`mailto:${s.contact_email}`}><Icon name="mail" size={15} /> {s.contact_email}</a></li>
            <li><a href={`mailto:${s.schools_email}`}><Icon name="book" size={15} /> {s.schools_email}</a></li>
            <li><a href={`mailto:${s.partners_email}`}><Icon name="handshake" size={15} /> {s.partners_email}</a></li>
            <li><a href={s.whatsapp_url} target="_blank" rel="noopener"><Icon name="message" size={15} /> WhatsApp {s.phone}</a></li>
            <li><span><Icon name="pin" size={15} /> {s.address}</span></li>
          </ul>
        </div>
        <div>
          <h2 className="footer-heading">Registration &amp; social</h2>
          <div className="footer-reg">
            <div className="footer-reg__title"><Icon name="shield" size={15} /> URSB Registration</div>
            <div>{s.company_name?.toUpperCase()}</div>
            {s.ursb_reg_no && <div className="mono">Reg. No. {s.ursb_reg_no}</div>}
            <div className="footer-reg__note">Verified registered entity — certificate available on request.</div>
          </div>
          <div className="footer-socials-row">
            <a href={s.linkedin_url || 'https://www.linkedin.com/company/codeon-ventures/'} target="_blank" rel="noopener">LinkedIn</a>
            {s.youtube_url && <a href={s.youtube_url} target="_blank" rel="noopener">YouTube</a>}
            {s.x_url && <a href={s.x_url} target="_blank" rel="noopener">X</a>}
            {s.tiktok_url && <a href={s.tiktok_url} target="_blank" rel="noopener">TikTok</a>}
          </div>
        </div>
      </div>
      <div className="site-footer__bottom">
        <span>© {year} {s.company_name} All rights reserved.</span>
        <span className="site-footer__legal">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Use</Link>
          <Link to="/admin">Admin</Link>
        </span>
      </div>
    </footer>
  );
}
