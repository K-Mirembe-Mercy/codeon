import { Link } from 'react-router-dom';
import { useSeo } from '../lib/seo';
import { useSettings } from '../lib/siteData';

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const s = useSettings();
  const isPrivacy = kind === 'privacy';
  useSeo(isPrivacy ? 'Privacy Policy' : 'Terms of Use', `${s.company_name} ${isPrivacy ? 'Privacy Policy' : 'Terms of Use'}.`, `/${kind}`);

  return (
    <div className="page-stack">
      <section className="stage-panel">
        <div className="crumbs"><Link to="/">Home</Link> / <span>{isPrivacy ? 'Privacy Policy' : 'Terms of Use'}</span></div>
        <h1 className="subpage-headline">{isPrivacy ? 'Privacy Policy' : 'Terms of Use'}</h1>
        <div className="glass-card card-pad-lg prose" style={{ maxWidth: 820 }}>
          {isPrivacy ? (
            <>
              <p><strong>{s.company_name}</strong> ({s.address}) respects your privacy and collects only the information needed to respond to your enquiry or provide requested services.</p>
              <h2>What we collect</h2>
              <p>When you submit a contact form or event registration, we store your name, email address, optional phone/organisation, and message so the CodeOn team can reply.</p>
              <h2>AI Assistant</h2>
              <p>Your chat history stays in your browser session storage. Do not share passwords or sensitive personal data in the chat box.</p>
              <h2>Your rights</h2>
              <p>To request access to or deletion of your enquiry details, email <a href={`mailto:${s.contact_email}`}>{s.contact_email}</a>.</p>
            </>
          ) : (
            <>
              <p>By using <strong>codeondigital.com</strong>, operated by <strong>{s.company_name}</strong> (Reg. No. {s.ursb_reg_no}), you agree to use this website lawfully and respectfully.</p>
              <h2>Content &amp; Intellectual Property</h2>
              <p>The CodeOn name, logos, original photography and written materials belong to {s.company_name} unless stated otherwise.</p>
              <h2>Past Partnerships &amp; Impact Figures</h2>
              <p>Past partnerships listed on this site record historical collaborations and do not imply ongoing endorsement. Impact metrics are company-reported, non-overlapping figures.</p>
              <h2>Contact</h2>
              <p>Questions about these terms can be sent to <a href={`mailto:${s.contact_email}`}>{s.contact_email}</a>.</p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export function NotFoundPage() {
  useSeo('Page Not Found');
  return (
    <section className="stage-panel" style={{ textAlign: 'center', paddingBlock: '4rem' }}>
      <span className="badge">404</span>
      <h1 className="subpage-headline" style={{ marginTop: 12 }}>That page wasn’t found.</h1>
      <p className="muted" style={{ marginBottom: 24 }}>Try searching with Ctrl + K or head back home.</p>
      <Link to="/" className="btn-solid">Back to Home</Link>
    </section>
  );
}
