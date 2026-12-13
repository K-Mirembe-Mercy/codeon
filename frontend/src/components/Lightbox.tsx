import { useEffect } from 'react';
import { resolveUrl } from '../lib/api';
import { Icon } from './Icon';

export interface LightboxPhoto {
  src: string;
  alt: string;
  caption?: string;
}

interface Props {
  photos: LightboxPhoto[];
  index: number | null;
  onChange: (next: number | null) => void;
}

export function Lightbox({ photos, index, onChange }: Props) {
  const open = index !== null && index >= 0 && index < photos.length;

  useEffect(() => {
    if (!open || index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onChange(null);
      else if (e.key === 'ArrowRight') onChange((index + 1) % photos.length);
      else if (e.key === 'ArrowLeft') onChange((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, index, photos.length, onChange]);

  if (!open || index === null) return null;
  const item = photos[index];

  return (
    <div className="lightbox-backdrop" role="dialog" aria-modal="true" aria-label={item.caption || item.alt}
      onClick={(e) => { if (e.target === e.currentTarget) onChange(null); }}>
      <button type="button" className="lightbox-close-btn" onClick={() => onChange(null)} aria-label="Close photo">
        <Icon name="close" size={22} />
      </button>
      {photos.length > 1 && (
        <button type="button" className="lightbox-nav lightbox-prev" aria-label="Previous photo"
          onClick={() => onChange((index - 1 + photos.length) % photos.length)}>
          ‹
        </button>
      )}
      <figure className="lightbox-figure">
        <img src={resolveUrl(item.src)} alt={item.alt} />
        {(item.caption || item.alt) && (
          <figcaption>{item.caption || item.alt} ({index + 1}/{photos.length})</figcaption>
        )}
      </figure>
      {photos.length > 1 && (
        <button type="button" className="lightbox-nav lightbox-next" aria-label="Next photo"
          onClick={() => onChange((index + 1) % photos.length)}>
          ›
        </button>
      )}
    </div>
  );
}
