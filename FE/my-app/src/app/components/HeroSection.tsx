import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { fetchBanners, type Banner } from '../services/api';

const fallbackBanner: Banner = {
  id: 0,
  title: 'Tìm chiếc xe đạp hoàn hảo cho bạn',
  subtitle: 'Nền tảng mua bán xe đạp thể thao cũ uy tín. Đã kiểm định, bảo hành, giao hàng toàn quốc.',
  badge: 'Mới cập nhật 2026',
  imageUrl: null,
  buttonText: 'Khám phá ngay',
  targetUrl: '/products',
  active: true,
  sortOrder: 0,
};

function BannerAction({ banner }: { banner: Banner }) {
  const label = banner.buttonText?.trim();
  const destination = banner.targetUrl?.trim() || '/products';
  if (!label) return null;

  const className = 'inline-flex items-center rounded-xl bg-blue-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:-translate-y-0.5 hover:bg-blue-700';
  if (destination.startsWith('https://') || destination.startsWith('http://')) {
    return <a href={destination} target="_blank" rel="noreferrer" className={className}>{label}</a>;
  }
  return <Link to={destination.startsWith('/') ? destination : '/products'} className={className}>{label}</Link>;
}

export function HeroSection() {
  const [banners, setBanners] = useState<Banner[]>([fallbackBanner]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let mounted = true;
    fetchBanners()
      .then(items => {
        if (mounted) setBanners(items);
      })
      .catch(() => {
        if (mounted) setBanners([fallbackBanner]);
      });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (banners.length < 2) return;
    const interval = window.setInterval(() => {
      setActiveIndex(index => (index + 1) % banners.length);
    }, 6500);
    return () => window.clearInterval(interval);
  }, [banners.length]);

  useEffect(() => {
    if (activeIndex >= banners.length) setActiveIndex(0);
  }, [activeIndex, banners.length]);

  const banner = banners[activeIndex] ?? fallbackBanner;
  const showArrows = banners.length > 1;

  const goTo = (index: number) => {
    setActiveIndex((index + banners.length) % banners.length);
  };

  if (banners.length === 0) return null;

  return (
    <section className="relative h-[520px] w-full overflow-hidden bg-gradient-to-br from-gray-950 via-gray-800 to-blue-900">
      {banner.imageUrl && (
        <img key={banner.imageUrl} src={banner.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-gray-900/70 to-blue-950/30" />
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
        backgroundSize: '40px 40px',
      }} />

      <div className="relative mx-auto flex h-full max-w-[1400px] items-center px-6 sm:px-12">
        <div className="z-10 max-w-2xl text-white">
          {banner.badge && (
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm backdrop-blur-sm">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
              {banner.badge}
            </div>
          )}
          <h1 className="whitespace-pre-line text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            {banner.title}
          </h1>
          {banner.subtitle && <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-200 sm:text-lg">{banner.subtitle}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <BannerAction banner={banner} />
            <Link to="/products" className="rounded-xl border border-white/25 bg-white/10 px-7 py-3.5 font-semibold text-white backdrop-blur-sm transition hover:bg-white/20">
              Xem tất cả xe
            </Link>
          </div>
        </div>

        {!banner.imageUrl && (
          <div className="absolute right-8 top-1/2 hidden -translate-y-1/2 items-center justify-center lg:flex">
            <svg viewBox="0 0 400 300" width="450" height="340" className="opacity-20" aria-hidden="true">
              <circle cx="110" cy="210" r="60" fill="none" stroke="white" strokeWidth="3" />
              <circle cx="290" cy="210" r="60" fill="none" stroke="white" strokeWidth="3" />
              <circle cx="110" cy="210" r="8" fill="white" opacity="0.5" />
              <circle cx="290" cy="210" r="8" fill="white" opacity="0.5" />
              <path d="M110 210 L170 120 L250 120 L290 210" fill="none" stroke="white" strokeWidth="3" />
              <path d="M170 120 L200 210" fill="none" stroke="white" strokeWidth="3" />
              <path d="M200 210 L250 120" fill="none" stroke="white" strokeWidth="3" />
              <path d="M250 120 L270 100" fill="none" stroke="white" strokeWidth="3" />
              <path d="M256 100 L284 100" fill="none" stroke="white" strokeWidth="3" />
              <path d="M160 110 L180 130" fill="none" stroke="white" strokeWidth="3" />
              <circle cx="180" cy="210" r="4" fill="white" opacity="0.3" />
            </svg>
          </div>
        )}
      </div>

      {showArrows && (
        <>
          <button type="button" onClick={() => goTo(activeIndex - 1)} aria-label="Banner trước" className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-white/10 p-3 backdrop-blur-sm transition hover:bg-white/20">
            <ChevronLeft className="text-white" size={24} />
          </button>
          <button type="button" onClick={() => goTo(activeIndex + 1)} aria-label="Banner tiếp theo" className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-white/10 p-3 backdrop-blur-sm transition hover:bg-white/20">
            <ChevronRight className="text-white" size={24} />
          </button>
        </>
      )}

      {banners.length > 1 && (
        <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-2" aria-label="Chọn banner">
          {banners.map((item, index) => (
            <button
              type="button"
              key={item.id}
              onClick={() => goTo(index)}
              aria-label={`Đến banner ${index + 1}`}
              aria-current={activeIndex === index}
              className={`h-2 rounded-full transition-all ${activeIndex === index ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
