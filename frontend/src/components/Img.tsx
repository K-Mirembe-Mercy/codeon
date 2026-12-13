import type { CSSProperties } from 'react';
import { resolveUrl } from '../lib/api';

interface Props {
  src?: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
  sizes?: string;
  label?: string;
}

/**
 * Real CodeOn photography with WebP + JPG fallback for the bundled /images set.
 * Empty sources render a neutral geometric card instead of stock imagery.
 */
export function Img({ src, alt, className, style, eager, sizes, label }: Props) {
  if (!src) {
    return (
      <div className={`photo-placeholder ${className ?? ''}`} style={style} role="img" aria-label={alt}>
        <span>{label ?? '[Official CodeOn Photo Required]'}</span>
      </div>
    );
  }
  const url = resolveUrl(src);
  const loading = eager ? 'eager' : 'lazy';
  const local = /^\/images\/[\w-]+\.webp$/.test(src);
  if (local) {
    return (
      <picture className={className} style={style}>
        <source srcSet={url} type="image/webp" />
        <img src={url.replace(/\.webp$/, '.jpg')} alt={alt} loading={loading} decoding="async" sizes={sizes}
          fetchPriority={eager ? 'high' : 'auto'} />
      </picture>
    );
  }
  return (
    <picture className={className} style={style}>
      <img src={url} alt={alt} loading={loading} decoding="async" sizes={sizes} />
    </picture>
  );
}
