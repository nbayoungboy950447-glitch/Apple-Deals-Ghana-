'use client';

import React, { useMemo } from 'react';

interface AnimatedProductCardProps {
  children: React.ReactNode;
  index?: number;
  totalCount?: number;
  isPostedProduct?: boolean;
  seedKey?: string;
  className?: string;
}

interface CardThemeVariant {
  surfaceTint: string;
  petals: Array<{
    style: React.CSSProperties;
    color: string;
  }>;
}

const CARD_THEMES: CardThemeVariant[] = [
  {
    // Rose / Amber / Violet / Sky bloom
    surfaceTint: 'rgba(255, 241, 245, 0.72)',
    petals: [
      { style: { width: 118, height: 118, top: '28%', left: '24%', borderRadius: '36px 9999px 36px 9999px', transform: 'rotate(-16deg)' }, color: '#fb7185' },
      { style: { width: 112, height: 112, top: '26%', right: '22%', borderRadius: '9999px 36px 9999px 36px', transform: 'rotate(28deg)' }, color: '#fb923c' },
      { style: { width: 114, height: 114, bottom: '20%', left: '25%', borderRadius: '9999px 36px 9999px 36px', transform: 'rotate(-50deg)' }, color: '#a855f7' },
      { style: { width: 116, height: 116, bottom: '18%', right: '24%', borderRadius: '36px 9999px 36px 9999px', transform: 'rotate(18deg)' }, color: '#38bdf8' },
    ],
  },
  {
    // Mint / Emerald / Gold / Cyan diagonal sweep
    surfaceTint: 'rgba(240, 253, 250, 0.74)',
    petals: [
      { style: { width: 140, height: 84, top: '24%', left: '18%', borderRadius: '9999px', transform: 'rotate(-24deg)' }, color: '#2dd4bf' },
      { style: { width: 130, height: 92, top: '34%', right: '18%', borderRadius: '36px 9999px 36px 9999px', transform: 'rotate(22deg)' }, color: '#facc15' },
      { style: { width: 120, height: 88, bottom: '22%', left: '34%', borderRadius: '9999px', transform: 'rotate(12deg)' }, color: '#34d399' },
    ],
  },
  {
    // Indigo / Fuchsia / Sunset dual-arc composition
    surfaceTint: 'rgba(245, 243, 255, 0.74)',
    petals: [
      { style: { width: 136, height: 136, top: '22%', left: '22%', borderRadius: '9999px 24px 9999px 24px', transform: 'rotate(-12deg)' }, color: '#818cf8' },
      { style: { width: 126, height: 126, bottom: '22%', right: '20%', borderRadius: '24px 9999px 24px 9999px', transform: 'rotate(32deg)' }, color: '#e879f9' },
      { style: { width: 96, height: 96, top: '42%', right: '32%', borderRadius: '9999px', transform: 'rotate(0deg)' }, color: '#fb7185' },
    ],
  },
  {
    // Warm Peach / Coral / Teal modern cluster
    surfaceTint: 'rgba(255, 251, 235, 0.75)',
    petals: [
      { style: { width: 128, height: 96, top: '25%', left: '20%', borderRadius: '9999px 9999px 28px 28px', transform: 'rotate(-28deg)' }, color: '#f97316' },
      { style: { width: 122, height: 122, top: '30%', right: '22%', borderRadius: '9999px', transform: 'rotate(10deg)' }, color: '#14b8a6' },
      { style: { width: 116, height: 86, bottom: '22%', left: '30%', borderRadius: '28px 9999px 28px 9999px', transform: 'rotate(20deg)' }, color: '#f43f5e' },
    ],
  },
];

function computeHash(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function AnimatedProductCard({
  children,
  index = 0,
  totalCount = 1,
  isPostedProduct = false,
  seedKey = '',
  className = '',
}: AnimatedProductCardProps) {
  const safeTotal = Math.max(totalCount, 1);
  const middleIndex = Math.floor(safeTotal / 2);
  const shouldAnimate =
    index === 0 || index === 1 || index === middleIndex || isPostedProduct;

  const theme = useMemo(() => {
    const rawSeed = seedKey ? `${seedKey}-${index}` : `card-${index}`;
    const variantIndex = computeHash(rawSeed) % CARD_THEMES.length;
    return CARD_THEMES[variantIndex];
  }, [index, seedKey]);

  return (
    <div
      style={
        shouldAnimate
          ? { backgroundColor: theme.surfaceTint }
          : undefined
      }
      className={`adg-varied-card-wrap ${className}`}
    >
      {shouldAnimate && (
        <span aria-hidden="true" className="adg-varied-motion-layer">
          {theme.petals.map((petal, idx) => (
            <span
              key={idx}
              className="adg-varied-petal"
              style={{
                ...petal.style,
                backgroundColor: petal.color,
              }}
            />
          ))}
        </span>
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
