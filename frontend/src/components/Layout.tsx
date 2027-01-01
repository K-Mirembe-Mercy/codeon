import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../lib/siteData';
import { ChatWidget } from './ChatWidget';
import { CommandPalette } from './CommandPalette';
import { Footer } from './Footer';
import { Header } from './Header';
import { MotionBackground } from './MotionBackground';
import { BotanicalDecor } from './BotanicalDecor';

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const s = useSettings();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <>
      <MotionBackground />
      <div className="flora-frame" aria-hidden="true">
        <BotanicalDecor variant="card-rose" className="flora-frame__left" />
        <BotanicalDecor variant="card-blossom" className="flora-frame__right" />
      </div>
      <a href="#main" className="skip-link">Skip to main content</a>
      <div className="site-shell">
        {s.announcement && (
          <div className="site-announcement glass-chrome" role="status">
            <span>{s.announcement}</span>
          </div>
        )}
        <Header />
        <main id="main" className="site-main">
          {children}
        </main>
        <Footer />
      </div>
      <CommandPalette />
      <ChatWidget />
    </>
  );
}
