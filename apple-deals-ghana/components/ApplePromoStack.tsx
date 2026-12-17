'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Category, Product } from '@/lib/types';
import { formatGHS } from '@/lib/supabase';
import { useCart } from '@/components/CartProvider';
import { getCategoryHrefForProduct } from '@/lib/categoryRoute';

interface ApplePromoStackProps {
  products: Product[];
  categories: Category[];
  whatsappNumber: string;
  onSelectCategory: (slug: string) => void;
}

function AppleMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

function PromoImage({
  src,
  alt,
  fallbackLabel,
}: {
  src?: string;
  alt: string;
  fallbackLabel: string;
}) {
  const [loaded, setLoaded] = useState(false);

  if (!src) {
    return (
      <div className="mx-auto flex h-56 sm:h-72 w-full max-w-md items-center justify-center rounded-3xl border border-black/[0.06] dark:border-white/10 bg-white/70 dark:bg-white/[0.04] px-6 text-center">
        <span className="text-sm font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
          {fallbackLabel} — Upload product image in Admin to feature here
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
      className={`apple-img-reveal mx-auto max-h-[300px] sm:max-h-[380px] w-auto object-contain select-none ${
        loaded ? 'is-loaded' : ''
      }`}
    />
  );
}

export function ApplePromoStack({
  products,
  categories,
  whatsappNumber,
  onSelectCategory,
}: ApplePromoStackProps) {
  const { addToCart, openCart } = useCart();

  const cleanWa = whatsappNumber.replace(/\D/g, '');

  // Match real uploaded products from Supabase to each showcase slot
  const slots = useMemo(() => {
    const findMatch = (keywords: string[], fallbackIndex: number) => {
      const hit = products.find((p) => {
        const hay = `${p.title} ${p.model_name}`.toLowerCase();
        return keywords.some((kw) => hay.includes(kw));
      });
      return hit || products[fallbackIndex] || null;
    };

    return {
      iphone: findMatch(['iphone'], 0),
      airpods: findMatch(['airpods', 'beats', 'buds'], 1),
      ipad: findMatch(['ipad'], 2),
      watch: findMatch(['watch'], 3),
      macbook: findMatch(['macbook', 'imac', 'mac'], 4),
    };
  }, [products]);

  const handleBuy = (
    product: Product | null,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (!product) {
      onSelectCategory('all');
      return;
    }
    addToCart(product, 1, e.currentTarget);
    window.setTimeout(() => {
      openCart();
    }, 320);
  };

  const getCategoryHref = (
    product: Product | null,
    fallbackSlug: string
  ): string => {
    if (product) {
      return getCategoryHrefForProduct(product, categories);
    }
    const found = categories.find((c) =>
      `${c.name} ${c.slug}`.toLowerCase().includes(fallbackSlug.toLowerCase())
    );
    return `/category/${encodeURIComponent(found?.slug || fallbackSlug)}`;
  };

  return (
    <div className="w-full space-y-3 bg-white dark:bg-black">
      {/* MODULE 1: Flagship iPhone Hero */}
      <section className="adg-promo-colour-shift w-full pt-11 pb-8 sm:pt-14 sm:pb-12 px-4 text-center overflow-hidden">
        <div className="mx-auto max-w-2xl space-y-2">
          <h2 className="text-[34px] sm:text-[52px] font-semibold tracking-tight leading-[1.06] text-[#1d1d1f] dark:text-[#f5f5f7]">
            {slots.iphone ? slots.iphone.model_name : 'iPhone'}
          </h2>
          <p className="text-[17px] sm:text-[24px] font-normal tracking-tight text-[#1d1d1f] dark:text-[#d2d2d7]">
            {slots.iphone
              ? `${slots.iphone.condition === 'NEW' ? 'Brand New' : 'Verified Pre-Owned'} • Starting at ${formatGHS(
                  slots.iphone.discount_price_ghs ?? slots.iphone.price_ghs
                )}`
              : 'Pro power. Clean camera system. Ready in Accra.'}
          </p>

          <div className="pt-3 flex items-center justify-center gap-3.5">
            <Link
              href={getCategoryHref(slots.iphone, 'iphone')}
              className="rounded-full bg-[#0071e3] px-5 py-2 text-[14px] font-normal text-white hover:bg-[#0077ed] transition"
            >
              Learn more
            </Link>
            <button
              type="button"
              onClick={(e) => handleBuy(slots.iphone, e)}
              className="rounded-full border border-[#0071e3] dark:border-[#2997ff] px-5 py-2 text-[14px] font-normal text-[#0071e3] dark:text-[#2997ff] hover:bg-[#0071e3] hover:text-white transition cursor-pointer"
            >
              Buy
            </button>
          </div>
        </div>

        <div className="pt-8 sm:pt-10">
          <PromoImage
            src={slots.iphone?.images?.[0]}
            alt={slots.iphone?.title || 'iPhone'}
            fallbackLabel="iPhone Lineup"
          />
        </div>
      </section>

      {/* MODULE 2: AirPods Pro 3 / Audio */}
      <section className="adg-promo-colour-shift w-full pt-11 pb-8 sm:pt-14 sm:pb-12 px-4 text-center overflow-hidden">
        <div className="mx-auto max-w-2xl space-y-2">
          <h2 className="text-[34px] sm:text-[52px] font-semibold tracking-tight leading-[1.06] text-[#1d1d1f] dark:text-[#f5f5f7]">
            {slots.airpods ? slots.airpods.model_name : 'AirPods Pro'}
          </h2>
          <p className="text-[17px] sm:text-[24px] font-normal tracking-tight text-[#1d1d1f] dark:text-[#d2d2d7]">
            {slots.airpods
              ? `Active Noise Cancellation • ${formatGHS(
                  slots.airpods.discount_price_ghs ?? slots.airpods.price_ghs
                )}`
              : 'The world’s best in-ear Active Noise Cancellation.'}
          </p>

          <div className="pt-3 flex items-center justify-center gap-3.5">
            <Link
              href={getCategoryHref(slots.airpods, 'airpods')}
              className="rounded-full bg-[#0071e3] px-5 py-2 text-[14px] font-normal text-white hover:bg-[#0077ed] transition"
            >
              Learn more
            </Link>
            <button
              type="button"
              onClick={(e) => handleBuy(slots.airpods, e)}
              className="rounded-full border border-[#0071e3] dark:border-[#2997ff] px-5 py-2 text-[14px] font-normal text-[#0071e3] dark:text-[#2997ff] hover:bg-[#0071e3] hover:text-white transition cursor-pointer"
            >
              Buy
            </button>
          </div>
        </div>

        <div className="pt-8 sm:pt-10">
          <PromoImage
            src={slots.airpods?.images?.[0]}
            alt={slots.airpods?.title || 'AirPods'}
            fallbackLabel="AirPods & Audio"
          />
        </div>
      </section>

      {/* MODULE 3: iPad */}
      <section className="adg-promo-colour-shift w-full pt-11 pb-8 sm:pt-14 sm:pb-12 px-4 text-center overflow-hidden">
        <div className="mx-auto max-w-2xl space-y-2">
          <h2 className="text-[34px] sm:text-[52px] font-semibold tracking-tight leading-[1.06] text-[#1d1d1f] dark:text-[#f5f5f7]">
            {slots.ipad ? slots.ipad.model_name : 'iPad'}
          </h2>
          <p className="text-[17px] sm:text-[24px] font-normal tracking-tight text-[#1d1d1f] dark:text-[#d2d2d7]">
            {slots.ipad
              ? `Power and portability • ${formatGHS(
                  slots.ipad.discount_price_ghs ?? slots.ipad.price_ghs
                )}`
              : 'Now with blazing chip speed and double the starting storage.'}
          </p>

          <div className="pt-3 flex items-center justify-center gap-3.5">
            <Link
              href={getCategoryHref(slots.ipad, 'ipad')}
              className="rounded-full bg-[#0071e3] px-5 py-2 text-[14px] font-normal text-white hover:bg-[#0077ed] transition"
            >
              Learn more
            </Link>
            <button
              type="button"
              onClick={(e) => handleBuy(slots.ipad, e)}
              className="rounded-full border border-[#0071e3] dark:border-[#2997ff] px-5 py-2 text-[14px] font-normal text-[#0071e3] dark:text-[#2997ff] hover:bg-[#0071e3] hover:text-white transition cursor-pointer"
            >
              Buy
            </button>
          </div>
        </div>

        <div className="pt-8 sm:pt-10">
          <PromoImage
            src={slots.ipad?.images?.[0]}
            alt={slots.ipad?.title || 'iPad'}
            fallbackLabel="iPad Lineup"
          />
        </div>
      </section>

      {/* MODULE 4: WATCH */}
      <section className="w-full bg-[#000000] text-white pt-11 pb-8 sm:pt-14 sm:pb-12 px-4 text-center overflow-hidden">
        <div className="mx-auto max-w-2xl space-y-2">
          <h2 className="inline-flex items-center justify-center gap-1.5 text-[28px] sm:text-[44px] font-bold tracking-tight uppercase leading-none">
            <AppleMark className="h-7 w-7 sm:h-10 sm:w-10 -mt-1" />
            <span>{slots.watch ? slots.watch.model_name : 'WATCH SERIES'}</span>
          </h2>
          <p className="text-[17px] sm:text-[23px] font-normal tracking-tight text-[#d2d2d7]">
            {slots.watch
              ? `Health, fitness & connectivity • ${formatGHS(
                  slots.watch.discount_price_ghs ?? slots.watch.price_ghs
                )}`
              : 'The ultimate device for a healthy, connected life.'}
          </p>

          <div className="pt-3 flex items-center justify-center gap-3.5">
            <Link
              href={getCategoryHref(slots.watch, 'apple-watch')}
              className="rounded-full bg-[#0071e3] px-5 py-2 text-[14px] font-normal text-white hover:bg-[#0077ed] transition"
            >
              Learn more
            </Link>
            <button
              type="button"
              onClick={(e) => handleBuy(slots.watch, e)}
              className="rounded-full border border-[#2997ff] px-5 py-2 text-[14px] font-normal text-[#2997ff] hover:bg-[#2997ff] hover:text-black transition cursor-pointer"
            >
              Buy
            </button>
          </div>
        </div>

        <div className="pt-8 sm:pt-10">
          <PromoImage
            src={slots.watch?.images?.[0]}
            alt={slots.watch?.title || 'Apple Watch'}
            fallbackLabel="Apple Watch"
          />
        </div>
      </section>

      {/* MODULE 5: MacBook */}
      <section className="adg-promo-colour-shift w-full pt-11 pb-8 sm:pt-14 sm:pb-12 px-4 text-center overflow-hidden">
        <div className="mx-auto max-w-2xl space-y-2">
          <h2 className="text-[34px] sm:text-[52px] font-semibold tracking-tight leading-[1.06] text-[#1d1d1f] dark:text-[#f5f5f7]">
            {slots.macbook ? slots.macbook.model_name : 'MacBook Pro'}
          </h2>
          <p className="text-[17px] sm:text-[24px] font-normal tracking-tight text-[#1d1d1f] dark:text-[#d2d2d7]">
            {slots.macbook
              ? `Amazing Mac. ${formatGHS(
                  slots.macbook.discount_price_ghs ?? slots.macbook.price_ghs
                )}`
              : 'Amazing Mac. Surprising price.'}
          </p>

          <div className="pt-3 flex items-center justify-center gap-3.5">
            <Link
              href={getCategoryHref(slots.macbook, 'macbook')}
              className="rounded-full bg-[#0071e3] px-5 py-2 text-[14px] font-normal text-white hover:bg-[#0077ed] transition"
            >
              Learn more
            </Link>
            <button
              type="button"
              onClick={(e) => handleBuy(slots.macbook, e)}
              className="rounded-full border border-[#0071e3] dark:border-[#2997ff] px-5 py-2 text-[14px] font-normal text-[#0071e3] dark:text-[#2997ff] hover:bg-[#0071e3] hover:text-white transition cursor-pointer"
            >
              Buy
            </button>
          </div>
        </div>

        <div className="pt-8 sm:pt-10">
          <PromoImage
            src={slots.macbook?.images?.[0]}
            alt={slots.macbook?.title || 'MacBook'}
            fallbackLabel="MacBook Lineup"
          />
        </div>
      </section>

      {/* MODULE 6 & 7: Two-Column Grid — "Upgrade" & "Easy Pay" */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Card A: Apple Deals Upgrade / Trade-In */}
        <section className="adg-promo-colour-shift pt-11 pb-10 px-6 text-center flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="inline-flex items-center justify-center gap-1 text-[30px] sm:text-[38px] font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
              <AppleMark className="h-7 w-7 -mt-1" />
              <span>Upgrade</span>
            </h3>
            <p className="text-[16px] sm:text-[19px] text-[#1d1d1f] dark:text-[#d2d2d7]">
              Swap it. Upgrade it. Save on your next iPhone.
            </p>
            <div className="pt-2">
              <a
                href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
                  'Hello Apple Deals Ghana, I want to check an iPhone trade-in / upgrade quote.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-full bg-[#0071e3] px-5 py-2 text-[13px] font-normal text-white hover:bg-[#0077ed] transition"
              >
                Learn more
              </a>
            </div>
          </div>

          <div className="pt-8">
            <PromoImage
              src={slots.iphone?.images?.[0]}
              alt="Device Upgrade"
              fallbackLabel="Swap & Upgrade"
            />
          </div>
        </section>

        {/* Card B: Flexible Payment */}
        <section className="adg-promo-colour-shift pt-11 pb-10 px-6 text-center flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="inline-flex items-center justify-center gap-1 text-[30px] sm:text-[38px] font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
              <AppleMark className="h-7 w-7 -mt-1" />
              <span>Pay</span>
            </h3>
            <p className="mx-auto max-w-sm text-[16px] sm:text-[19px] text-[#1d1d1f] dark:text-[#d2d2d7]">
              Pay seamlessly with Visa, MTN MoMo, or WhatsApp order checkout.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <Link
                href="/cart"
                className="rounded-full bg-[#0071e3] px-5 py-2 text-[13px] font-normal text-white hover:bg-[#0077ed] transition"
              >
                Learn more
              </Link>
              <a
                href={`https://wa.me/${cleanWa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-[#0071e3] dark:border-[#2997ff] px-5 py-2 text-[13px] font-normal text-[#0071e3] dark:text-[#2997ff] hover:bg-[#0071e3] hover:text-white transition"
              >
                Order now
              </a>
            </div>
          </div>

          <div className="pt-8">
            <PromoImage
              src={slots.macbook?.images?.[0] || slots.airpods?.images?.[0]}
              alt="Flexible Checkout"
              fallbackLabel="Visa • MoMo • WhatsApp"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
