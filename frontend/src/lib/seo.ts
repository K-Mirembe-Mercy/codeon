import { useEffect } from 'react';

const SITE = 'CodeOn Ventures';

/** Sets a per-page <title>, meta description and canonical URL. */
export function useSeo(title: string, description?: string, path?: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${SITE}` : `${SITE} — Build. Solve. Belong.`;
    if (description) {
      let m = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (!m) { m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); }
      m.content = description;
      document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    }
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = `https://codeondigital.com${path ?? window.location.pathname}`;
  }, [title, description, path]);
}
