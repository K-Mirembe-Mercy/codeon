import type { CSSProperties } from 'react';

export type BotanicalVariant =
  | 'card-daisy'
  | 'card-rose'
  | 'card-morpho'
  | 'card-blossom'
  | 'butterfly-sm'
  | 'butterfly-blue';

interface DecorProps {
  variant?: BotanicalVariant;
  className?: string;
  style?: CSSProperties;
}

const ASSETS: Record<BotanicalVariant, string> = {
  'card-daisy': '/images/flora/daisies.webp',
  'card-rose': '/images/flora/rose-bouquet.webp',
  'card-morpho': '/images/flora/monarch-butterfly.webp',
  'card-blossom': '/images/flora/wildflowers-bottom-right.webp',
  'butterfly-sm': '/images/flora/monarch-butterfly.webp',
  'butterfly-blue': '/images/flora/blue-butterfly.webp',
};

/**
 * Realistic watercolor botanical cut-outs from /images/flora/*.webp.
 * Purely decorative (aria-hidden, pointer-events: none).
 */
export function BotanicalDecor({ variant = 'card-daisy', className = '', style }: DecorProps) {
  const isButterfly = variant.startsWith('butterfly');
  return (
    <img
      src={ASSETS[variant]}
      className={`co-decor ${isButterfly ? 'co-decor--butterfly' : 'co-decor--card'} ${className}`.trim()}
      style={style}
      alt=""
      aria-hidden="true"
      draggable={false}
      loading="lazy"
      decoding="async"
    />
  );
}
