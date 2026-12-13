import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { SiteDataProvider } from './lib/siteData';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ArticlesPage, TeamPage } from './pages/ArticlesPage';
import { ContactPage } from './pages/ContactPage';
import { EventsPage } from './pages/EventsPage';
import { HomePage } from './pages/HomePage';
import { ImpactPage, PartnersPage } from './pages/ImpactPage';
import { LegalPage, NotFoundPage } from './pages/LegalPage';
import { CommunityPage, OutreachPage } from './pages/OutreachPage';
import { AgencyPage, WhatWeDoPage } from './pages/WhatWeDoPage';
import { WorkPage } from './pages/WorkPage';

export function App() {
  return (
    <SiteDataProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/what-we-do" element={<WhatWeDoPage />} />
            <Route path="/agency" element={<AgencyPage />} />
            <Route path="/work" element={<WorkPage />} />
            <Route path="/outreach" element={<OutreachPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/impact" element={<ImpactPage />} />
            <Route path="/partners" element={<PartnersPage />} />
            <Route path="/insights" element={<ArticlesPage section="Insights" />} />
            <Route path="/insights/:slug" element={<ArticlesPage section="Insights" />} />
            <Route path="/newsroom" element={<ArticlesPage section="Newsroom" />} />
            <Route path="/newsroom/:slug" element={<ArticlesPage section="Newsroom" />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/privacy" element={<LegalPage kind="privacy" />} />
            <Route path="/terms" element={<LegalPage kind="terms" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </SiteDataProvider>
  );
}

export default App;
