'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { Category, Product } from '@/lib/types';
import { formatGHS, supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';
import { useCart } from '@/components/CartProvider';
import { AppleNavbar } from '@/components/AppleNavbar';
import { ApplePromoStack } from '@/components/ApplePromoStack';
import { IntroVideoCard } from '@/components/IntroVideoCard';
import { DeviceIllustration } from '@/components/ProductCard';
import { AppleProductQuickLook } from '@/components/AppleProductQuickLook';
import { AnimatedProductCard } from '@/components/AnimatedProductCard';
import { ThemeToggleButton } from '@/components/ThemeProvider';
import { getCategoryHrefForProduct } from '@/lib/categoryRoute';

interface ReviewItem {
  name: string;
  location: string;
  initials: string;
  quote: string;
}

interface FaqItem {
  question: string;
  answer: string;
}

const CUSTOMER_REVIEWS: ReviewItem[] = [
  {
    name: 'Ama K.',
    location: 'Accra',
    initials: 'AK',
    quote:
      'Super fast delivery and genuine product. Customer service is top notch!',
  },
  {
    name: 'Kwame B.',
    location: 'East Legon',
    initials: 'KB',
    quote:
      'Picked up a clean iPhone Pro unit and verified everything in person. Smooth WhatsApp ordering.',
  },
  {
    name: 'Nana Y.',
    location: 'Osu',
    initials: 'NY',
    quote:
      'Clear GHS pricing, neat packaging, and quick dispatch across Accra without stress.',
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Do you offer warranty?',
    answer:
      'Yes—every device listing is clearly marked NEW or USED with transparent specs so you know exact condition and coverage terms before ordering.',
  },
  {
    question: 'Do you deliver nationwide?',
    answer:
      'We dispatch rapidly around Accra (including East Legon, Cantonments, Airport, and Osu) and arrange nationwide delivery across Ghana.',
  },
  {
    question: 'Is payment on delivery available?',
    answer:
      'Yes, available on eligible local Accra deliveries or when visiting our East Legon location—confirm exact terms directly via WhatsApp checkout.',
  },
];

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function productMatchesCategory(product: Product, category: Category): boolean {
  const hay = normalizeText(`${product.model_name} ${product.title}`);
  const catName = normalizeText(category.name);
  const catSlug = normalizeText(category.slug);

  // Prevent MacBooks/iPads/Watches from ever being pulled into iPhone
  if (catName.includes('iphone')) {
    if (
      hay.includes('macbook') ||
      hay.includes('imac') ||
      hay.includes('ipad') ||
      hay.includes('watch') ||
      hay.includes('airpods')
    ) {
      return false;
    }
    return (
      hay.includes('iphone') ||
      /\biphone\b/.test(hay) ||
      (product.category_id === category.id && !hay.includes('mac'))
    );
  }

  if (product.category_id && product.category_id === category.id) {
    return true;
  }

  if (catName.length > 1 && hay.includes(catName)) {
    return true;
  }
  if (catSlug.length > 1 && hay.includes(catSlug)) {
    return true;
  }

  if (
    (catName.includes('mac') || catName.includes('laptop')) &&
    (hay.includes('macbook') || hay.includes('imac') || hay.includes('mac'))
  ) {
    return true;
  }
  if (catName.includes('ipad') && hay.includes('ipad')) {
    return true;
  }
  if (catName.includes('watch') && hay.includes('watch')) {
    return true;
  }
  if (
    (catName.includes('airpods') || catName.includes('audio')) &&
    (hay.includes('airpods') || hay.includes('beats') || hay.includes('buds'))
  ) {
    return true;
  }

  return false;
}

function DarkModeSwitch() {
  const [isDark, setIsDark] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const syncThemeState = () => {
      const htmlDark = document.documentElement.classList.contains('dark');
      const attrDark =
        document.documentElement.getAttribute('data-theme') === 'dark';
      setIsDark(htmlDark || attrDark);
    };

    syncThemeState();
    const observer = new MutationObserver(syncThemeState);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    return () => observer.disconnect();
  }, []);

  const triggerThemeToggle = () => {
    const btn = containerRef.current?.querySelector('button');
    if (btn) {
      btn.click();
    } else {
      const nextDark = !document.documentElement.classList.contains('dark');
      document.documentElement.classList.toggle('dark', nextDark);
      setIsDark(nextDark);
    }
  };

  return (
    <div className="relative flex items-center shrink-0">
      <div
        ref={containerRef}
        aria-hidden="true"
        className="sr-only pointer-events-none"
      >
        <ThemeToggleButton />
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label="Toggle Dark Mode"
        onClick={triggerThemeToggle}
        className={`group relative inline-flex h-5.5 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${
          isDark ? 'bg-[#34c759]' : 'bg-[#d2d2d7] dark:bg-white/25'
        }`}
      >
        <span
          className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform duration-200 ${
            isDark ? 'translate-x-4.5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export default function StorefrontHomePage() {
  const router = useRouter();
  const { user, displayName, signInWithGoogle } = useAuth();
  const { totalItems, openCart, addToCart, settings } = useCart();

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState<number>(2026);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [quickLookProduct, setQuickLookProduct] = useState<Product | null>(
    null
  );

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    let active = true;

    async function loadStorefront() {
      setLoading(true);
      const [{ data: cats }, { data: prods }] = await Promise.all([
        supabase
          .from('categories')
          .select('*')
          .order('sort_order', { ascending: true }),
        supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false }),
      ]);

      if (!active) return;
      if (cats) setCategories(cats as Category[]);
      if (prods) setProducts(prods as Product[]);
      setLoading(false);
    }

    loadStorefront();
    return () => {
      active = false;
    };
  }, []);

  const syncCarouselProgress = () => {
    const el = carouselRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setScrollProgress(0);
      return;
    }
    setScrollProgress(Math.min(1, Math.max(0, el.scrollLeft / maxScroll)));
  };

  useEffect(() => {
    syncCarouselProgress();
    window.addEventListener('resize', syncCarouselProgress);
    return () => window.removeEventListener('resize', syncCarouselProgress);
  }, [products, loading]);

  const variantsByModel = useMemo(() => {
    const map = new Map<string, Product[]>();
    for (const p of products) {
      const key = p.model_name.toLowerCase().trim();
      if (!key) continue;
      const existing = map.get(key) || [];
      existing.push(p);
      map.set(key, existing);
    }
    return map;
  }, [products]);

  const getVariantsForProduct = (prod: Product): Product[] => {
    const key = prod.model_name.toLowerCase().trim();
    return variantsByModel.get(key) || [prod];
  };

  const featuredModels = useMemo(() => {
    const seen = new Set<string>();
    const list: Product[] = [];
    for (const p of products) {
      const key = p.model_name.toLowerCase().trim();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      list.push(p);
      if (list.length >= 10) break;
    }
    return list;
  }, [products]);

  const cleanWhatsapp = (settings.whatsapp_number || '233592404472').replace(
    /\D/g,
    ''
  );

  const shopName = settings.business_name || 'Apple Deals Ghana';
  const shopLocation = settings.address || 'East Legon, Accra';

  const navigateToCategory = (slug: string) => {
    if (!slug || slug === 'all') {
      const firstSlug = categories[0]?.slug || 'iphone';
      router.push(`/category/${encodeURIComponent(firstSlug)}`);
      return;
    }
    router.push(`/category/${encodeURIComponent(slug)}`);
  };

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const offset = direction === 'left' ? -360 : 360;
    carouselRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = carouselRef.current;
    const track = trackRef.current;
    if (!el || !track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.min(
      1,
      Math.max(0, (e.clientX - rect.left) / rect.width)
    );
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: ratio * maxScroll, behavior: 'smooth' });
  };

  const handleBuyNow = (
    product: Product,
    sourceEl?: HTMLElement | null
  ) => {
    addToCart(product, 1, sourceEl);
    window.setTimeout(() => {
      openCart();
    }, 300);
  };

  const markImageBroken = (key: string) => {
    setBrokenImages((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-white text-[#1d1d1f] dark:bg-black dark:text-[#f5f5f7] antialiased selection:bg-[#0071e3] selection:text-white transition-colors">
      {/* Apple.com Frosted Top Bar + 2-Line Hamburger */}
      <AppleNavbar
        shopName={shopName}
        categories={categories}
        selectedCategorySlug="all"
        onSelectCategory={navigateToCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalItems={totalItems}
        onOpenCart={openCart}
        user={user}
        displayName={displayName}
        onSignIn={() => signInWithGoogle('/account')}
        whatsappNumber={cleanWhatsapp}
        rightSlot={<DarkModeSwitch />}
      />

      {/* Apple.com Top Announcement Ribbon */}
      <div className="bg-[#f5f5f7] dark:bg-[#1d1d1f] border-b border-black/[0.05] dark:border-white/[0.06] px-4 py-2.5 text-center text-[12px] text-[#1d1d1f] dark:text-[#f5f5f7]">
        <span>
          Same-day delivery in {shopLocation} &amp; nationwide shipping across
          Ghana.{' '}
        </span>
        <a
          href={`https://wa.me/${cleanWhatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center font-normal text-[#0071e3] dark:text-[#2997ff] hover:underline"
        >
          Shop via WhatsApp
          <ChevronRight className="h-3.5 w-3.5" />
        </a>
      </div>

      <main className="bg-white dark:bg-black">
        {/* SECTION 1: Apple.com Stacked Full-Width Promo Bands */}
        {!loading && products.length > 0 && (
          <div className="adg-big-card-wash">
            <ApplePromoStack
              products={products}
              categories={categories}
              whatsappNumber={cleanWhatsapp}
              onSelectCategory={navigateToCategory}
            />
          </div>
        )}

        {/* SECTION 2: Apple Store "Store." Header & Dedicated Category Shelf */}
        <section className="mx-auto max-w-[1200px] px-4 pt-12 pb-6 sm:px-6 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
              Store.{' '}
              <span className="text-[#6e6e73] dark:text-[#86868b]">
                Select a product line to view all listings.
              </span>
            </h2>

            <div className="flex flex-col gap-3 text-xs shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f5f5f7] dark:bg-[#1c1c1e]">
                  <MessageCircle className="h-4 w-4 text-[#0071e3]" />
                </div>
                <div>
                  <p className="font-semibold text-[#1d1d1f] dark:text-white">
                    Need shopping help?
                  </p>
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0071e3] dark:text-[#2997ff] hover:underline"
                  >
                    Ask a Specialist →
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f5f5f7] dark:bg-[#1c1c1e]">
                  <MapPin className="h-4 w-4 text-[#0071e3]" />
                </div>
                <div>
                  <p className="font-semibold text-[#1d1d1f] dark:text-white">
                    Visit {shopName}
                  </p>
                  <p className="text-[#6e6e73] dark:text-[#a1a1a6]">
                    {shopLocation}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Dedicated Product Category Cards */}
          <div className="flex items-center gap-4 sm:gap-5 overflow-x-auto pb-3 pt-1">
            {categories.map((cat) => {
              const matchingProd = products.find((p) =>
                productMatchesCategory(p, cat)
              );
              const candidateImg =
                cat.image_url || matchingProd?.images?.[0] || '';
              const imgKey = `cat-${cat.id}`;

              return (
                <Link
                  key={cat.id}
                  href={`/category/${encodeURIComponent(cat.slug)}`}
                  className="group flex flex-col items-center gap-2.5 shrink-0 px-2 py-1"
                >
                  <div className="flex h-20 w-24 items-center justify-center rounded-2xl p-2 transition bg-[#f5f5f7] dark:bg-[#1c1c1e] group-hover:bg-[#ececef] dark:group-hover:bg-white/12">
                    {candidateImg && !brokenImages[imgKey] ? (
                      <img
                        src={candidateImg}
                        alt={cat.name}
                        onError={() => markImageBroken(imgKey)}
                        className="apple-device-float apple-studio-shadow h-16 w-16 object-contain"
                      />
                    ) : (
                      <DeviceIllustration
                        name={`${cat.name} ${cat.slug}`}
                        className="apple-device-float apple-studio-shadow h-15 w-15"
                      />
                    )}
                  </div>
                  <span className="text-xs font-medium whitespace-nowrap text-[#1d1d1f] dark:text-[#f5f5f7] group-hover:underline">
                    {cat.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* SECTION 3: Apple Store "The latest." Stand-Alone Device Shelf */}
        {!loading && featuredModels.length > 0 && (
          <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                The latest.{' '}
                <span className="text-[#6e6e73] dark:text-[#86868b]">
                  Take a look at what’s new, right now.
                </span>
              </h2>

              <div className="flex items-center gap-2 self-end">
                <button
                  type="button"
                  onClick={() => scrollCarousel('left')}
                  aria-label="Scroll left"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8e8ed]/80 dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white hover:bg-[#d2d2d7] dark:hover:bg-white/20 transition cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel('right')}
                  aria-label="Scroll right"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8e8ed]/80 dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white hover:bg-[#d2d2d7] dark:hover:bg-white/20 transition cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              ref={carouselRef}
              onScroll={syncCarouselProgress}
              className="featured-scroll-track flex gap-5 overflow-x-auto pb-3 scroll-smooth"
            >
              {featuredModels.map((item, idx) => {
                const effectivePrice =
                  item.discount_price_ghs ?? item.price_ghs;
                const candidateImg = item.images?.[0] || '';
                const imgKey = `feat-${item.id}`;
                const categoryHref = getCategoryHrefForProduct(item, categories);

                return (
                  <AnimatedProductCard
                    key={item.id}
                    index={idx}
                    totalCount={featuredModels.length}
                    isPostedProduct={Boolean(item.id)}
                    seedKey={`${item.id}-${item.model_name}`}
                    className="apple-card group w-[300px] sm:w-[340px] shrink-0 rounded-[28px] bg-[#f5f5f7] dark:bg-[#1c1c1e] p-7 flex flex-col justify-between gap-6"
                  >
                    <div
                      data-product-card="true"
                      className="flex flex-col justify-between gap-6 h-full"
                    >
                      <Link
                        href={categoryHref}
                        className="block space-y-2"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#bf4800] dark:text-[#ff9f0a]">
                          {item.condition === 'NEW' ? 'New' : 'Verified Pre-Owned'}
                        </p>
                        <h3 className="text-2xl font-semibold tracking-tight text-[#1d1d1f] dark:text-white line-clamp-1">
                          {item.model_name}
                        </h3>
                        <p className="text-sm text-[#1d1d1f]/80 dark:text-[#a1a1a6]">
                          From {formatGHS(effectivePrice)}
                        </p>

                        <div className="pt-4 h-48 w-full flex items-center justify-center">
                          {candidateImg && !brokenImages[imgKey] ? (
                            <img
                              src={candidateImg}
                              alt={item.title || item.model_name}
                              onError={() => markImageBroken(imgKey)}
                              className="apple-device-float apple-studio-shadow h-full w-full object-contain select-none"
                            />
                          ) : (
                            <DeviceIllustration
                              name={`${item.model_name} ${item.title}`}
                              className="apple-device-float apple-studio-shadow h-40 w-40"
                            />
                          )}
                        </div>
                      </Link>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={(e) => handleBuyNow(item, e.currentTarget)}
                          className="flex-1 rounded-full bg-[#0071e3] py-2 text-xs font-normal text-white hover:bg-[#0077ed] transition cursor-pointer"
                        >
                          Buy
                        </button>
                        <Link
                          href={categoryHref}
                          className="flex-1 text-center rounded-full border border-[#0071e3] dark:border-[#2997ff] py-2 text-xs font-normal text-[#0071e3] dark:text-[#2997ff] hover:bg-[#0071e3]/8 transition"
                        >
                          Learn more
                        </Link>
                      </div>
                    </div>
                  </AnimatedProductCard>
                );
              })}
            </div>

            <div
              ref={trackRef}
              onClick={handleTrackClick}
              role="slider"
              aria-label="Featured models scroll position"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(scrollProgress * 100)}
              tabIndex={0}
              className="mx-auto h-1 max-w-xs rounded-full bg-black/10 dark:bg-white/15 cursor-pointer"
            >
              <div
                className="h-full rounded-full bg-[#1d1d1f] dark:bg-white transition-all duration-150"
                style={{
                  width: '32%',
                  marginLeft: `${scrollProgress * 68}%`,
                }}
              />
            </div>
          </section>
        )}

        {/* Stand-Alone Showcase Video in the Middle of the Storefront */}
        <IntroVideoCard src="/videos/intro-showcase.mp4" />

        {/* SECTION 4: Value Cards */}
        <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            The {shopName} difference.{' '}
            <span className="text-[#6e6e73] dark:text-[#86868b]">
              Even more reasons to shop with us.
            </span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="adg-big-card-wash apple-card rounded-[28px] bg-[#f5f5f7] dark:bg-[#1c1c1e] p-7 space-y-3">
              <Truck className="h-7 w-7 text-[#0071e3] dark:text-[#2997ff]" />
              <h3 className="text-lg font-semibold leading-snug">
                Enjoy fast same-day delivery in Accra.
              </h3>
              <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-[#a1a1a6] leading-relaxed">
                Rapid dispatch around East Legon, Cantonments, Airport, Osu, and
                nationwide courier shipping.
              </p>
            </div>

            <div className="adg-big-card-wash apple-card rounded-[28px] bg-[#f5f5f7] dark:bg-[#1c1c1e] p-7 space-y-3">
              <ShieldCheck className="h-7 w-7 text-[#34c759]" />
              <h3 className="text-lg font-semibold leading-snug">
                Verified condition, battery health, and specs.
              </h3>
              <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-[#a1a1a6] leading-relaxed">
                Every unit is clearly graded NEW or USED with full transparency
                before you check out.
              </p>
            </div>

            <div className="adg-big-card-wash apple-card rounded-[28px] bg-[#f5f5f7] dark:bg-[#1c1c1e] p-7 space-y-3">
              <MessageCircle className="h-7 w-7 text-[#0071e3] dark:text-[#2997ff]" />
              <h3 className="text-lg font-semibold leading-snug">
                Shop one-on-one with a Specialist.
              </h3>
              <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-[#a1a1a6] leading-relaxed">
                Confirm stock, request live photos, or arrange in-person pickup
                at {shopLocation}.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 5: Customer Reviews */}
        <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Trusted across Accra.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {CUSTOMER_REVIEWS.map((review) => (
              <div
                key={review.name}
                className="apple-card rounded-[28px] bg-[#f5f5f7] dark:bg-[#1c1c1e] p-7 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#ff9f0a]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#1d1d1f] dark:text-[#f5f5f7] leading-relaxed">
                    “{review.quote}”
                  </p>
                </div>
                <div className="flex items-center gap-2.5 pt-3 border-t border-black/6 dark:border-white/8">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1d1d1f] dark:bg-white text-[11px] font-semibold text-white dark:text-[#1d1d1f]">
                    {review.initials}
                  </span>
                  <div>
                    <p className="text-xs font-semibold">{review.name}</p>
                    <p className="text-[11px] text-[#6e6e73] dark:text-[#a1a1a6]">
                      {review.location}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 6: FAQ Accordion */}
        <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-4">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-center">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-black/10 dark:divide-white/10 rounded-[28px] bg-[#f5f5f7] dark:bg-[#1c1c1e] px-6">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.question} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left text-sm sm:text-base font-semibold cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#6e6e73] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs sm:text-sm text-[#6e6e73] dark:text-[#a1a1a6] leading-relaxed">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Apple.com Multi-Column Directory Footer */}
      <footer className="bg-[#f5f5f7] dark:bg-[#161617] text-[#6e6e73] dark:text-[#a1a1a6] border-t border-black/8 dark:border-white/10">
        <div className="mx-auto max-w-[1024px] px-4 py-8 sm:px-6 text-[12px] space-y-6">
          <p className="border-b border-black/8 dark:border-white/10 pb-5 leading-relaxed">
            1. Pricing is listed in Ghana Cedis (GHS) and reflects current
            in-stock availability at {shopName}, {shopLocation}. Battery health
            and accessory inclusions are verified on every pre-owned listing
            prior to dispatch.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 border-b border-black/8 dark:border-white/10 pb-6">
            <div className="space-y-2">
              <p className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                Shop and Learn
              </p>
              <ul className="space-y-1.5">
                {categories.slice(0, 6).map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/category/${encodeURIComponent(cat.slug)}`}
                      className="hover:underline"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                Account &amp; Bag
              </p>
              <ul className="space-y-1.5">
                <li>
                  <Link href="/account" className="hover:underline">
                    Manage Your Account
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:underline">
                    Shopping Bag ({totalItems})
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:underline">
                    Store Management
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                {shopName} Store
              </p>
              <ul className="space-y-1.5">
                <li className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>{shopLocation}</span>
                </li>
                <li>{settings.hours_text || 'Opens 9:00 AM'}</li>
                <li className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  <span>{settings.phone || '+233 59 240 4472'}</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                Customer Support
              </p>
              <ul className="space-y-1.5">
                <li>
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    WhatsApp Specialist
                  </a>
                </li>
                <li>
                  <Link
                    href={`/category/${encodeURIComponent(categories[0]?.slug || 'iphone')}`}
                    className="hover:underline"
                  >
                    Browse All Categories
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="space-y-2">
            <p>
              More ways to shop:{' '}
              <a
                href={`https://wa.me/${cleanWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0071e3] dark:text-[#2997ff] hover:underline"
              >
                Message {shopName} on WhatsApp
              </a>{' '}
              or visit us at {shopLocation}.
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-1">
              <p>
                Copyright © {year} {shopName}. All rights reserved.
              </p>
              <p>Ghana • Prices in GHS (₵)</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Apple.com Quick-Look & Configurator Modal */}
      <AppleProductQuickLook
        product={quickLookProduct}
        relatedVariants={
          quickLookProduct ? getVariantsForProduct(quickLookProduct) : []
        }
        onClose={() => setQuickLookProduct(null)}
      />
    </div>
  );
}
