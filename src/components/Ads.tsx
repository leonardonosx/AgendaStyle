import React from 'react';
import { ExternalLink, Megaphone, Sparkles, X } from 'lucide-react';
import { AdItem, AdSettings } from '../types';
import { useApp } from '../context/AppContext';

export const HeroAdCarousel: React.FC = () => {
  const { ads } = useApp();
  const heroAds = ads.filter((a) => a.slot === 'hero' && a.active !== false);
  if (heroAds.length === 0) return null;

  return (
    <section aria-label="Espacio publicitario principal" className="mb-2">
      <div className="flex items-center justify-between mb-2.5 px-1">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#BFA66B]">
          <Megaphone className="w-3.5 h-3.5" />
          Espacio Publicitario • Marcas Aliadas
        </span>
        <span className="text-[11px] text-stone-500 dark:text-stone-400">
          Desliza &rarr;
        </span>
      </div>

      <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1">
        {heroAds.map((ad) => (
          <a
            key={ad.id}
            href={ad.ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="snap-start shrink-0 w-[86%] sm:w-[420px] group relative overflow-hidden rounded-sm border border-[#BFA66B]/35 bg-[#141414] text-white shadow-lg"
          >
            <img
              src={ad.imageUrl}
              alt={ad.title}
              className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/30" />
            <div className="relative p-4 sm:p-5 flex flex-col justify-between min-h-[146px]">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-sm text-[9px] font-extrabold uppercase tracking-wider bg-[#BFA66B] text-[#111111]">
                  {ad.badgeText}
                </span>
                <span className="text-[11px] font-semibold text-stone-300">
                  {ad.sponsorName}
                </span>
              </div>

              <div className="my-2">
                <h3 className="text-base sm:text-lg font-bold leading-snug text-white">
                  {ad.title}
                </h3>
                <p className="text-xs text-stone-300 line-clamp-2 mt-0.5">
                  {ad.subtitle}
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#BFA66B] group-hover:text-[#d8c18a]">
                <span>{ad.ctaText}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};

export const InFeedNativeAd: React.FC<{ ad?: AdItem }> = ({ ad }) => {
  const { ads } = useApp();
  const item = ad ?? ads.find((a) => a.slot === 'infeed' && a.active !== false);
  if (!item) return null;

  return (
    <a
      href={item.ctaUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex flex-col justify-between overflow-hidden rounded-sm border border-[#BFA66B]/40 bg-stone-100 dark:bg-[#181818] p-4 shadow-sm hover:border-[#BFA66B] transition-all"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-[9px] font-extrabold uppercase tracking-wider bg-[#BFA66B] text-[#111111]">
          <Sparkles className="w-3 h-3" />
          {item.badgeText}
        </span>
        <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
          {item.sponsorName}
        </span>
      </div>

      <div className="flex gap-3 items-center">
        {item.imageUrl && (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="w-20 h-20 rounded-sm object-cover shrink-0 border border-[#BFA66B]/25"
            loading="lazy"
          />
        )}
        <div className="min-w-0">
          <h4 className="font-bold text-sm sm:text-base text-stone-900 dark:text-white leading-snug">
            {item.title}
          </h4>
          <p className="text-xs text-stone-600 dark:text-stone-300 mt-1 line-clamp-2">
            {item.subtitle}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-stone-200 dark:border-[#2a2722] flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#9c8248] dark:text-[#BFA66B]">
        <span>{item.ctaText}</span>
        <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
      </div>
    </a>
  );
};

export const StickyAdBanner: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { ads } = useApp();
  const sticky = ads.find((a) => a.slot === 'sticky' && a.active !== false);
  if (!sticky) return null;

  return (
    <div className="rounded-sm border border-[#BFA66B]/45 bg-[#141414]/95 backdrop-blur-md text-white px-3 py-2 shadow-xl flex items-center justify-between gap-2.5">
      <a
        href={sticky.ctaUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2.5 min-w-0 flex-1"
      >
        <span className="shrink-0 px-1.5 py-0.5 rounded-sm bg-[#BFA66B] text-[#111111] text-[9px] font-extrabold uppercase tracking-wider">
          Publi
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold truncate text-[#BFA66B]">
            {sticky.sponsorName}: <span className="text-white font-medium">{sticky.title}</span>
          </p>
          <p className="text-[10px] text-stone-300 truncate">{sticky.subtitle}</p>
        </div>
      </a>
      <div className="flex items-center gap-1.5 shrink-0">
        <a
          href={sticky.ctaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-2.5 py-1 rounded-sm bg-[#BFA66B] hover:bg-[#cbb37a] text-[#111111] text-[10px] font-extrabold uppercase tracking-wider transition-colors"
        >
          {sticky.ctaText}
        </a>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Ocultar anuncio fijo"
            className="p-1 text-stone-400 hover:text-white rounded-sm"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

export const AdDemoControls: React.FC<{
  settings: AdSettings;
  onChange: (patch: Partial<AdSettings>) => void;
}> = ({ settings, onChange }) => {
  return (
    <div className="rounded-sm border border-stone-200 dark:border-[#2a2722] bg-white dark:bg-[#181818] p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
            <Megaphone className="w-4 h-4 text-[#BFA66B]" />
            Panel de Espacios Publicitarios (Ad Slots)
          </h4>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Activa o previsualiza los 3 espacios publicitarios de la plataforma.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) => onChange({ enabled: e.target.checked })}
            className="sr-only peer"
          />
          <div className="w-10 h-5 bg-stone-300 dark:bg-[#2a2722] rounded-full peer peer-checked:bg-[#BFA66B] relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
        </label>
      </div>

      {settings.enabled && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-stone-200 dark:border-[#2a2722]">
          <label className="flex items-center justify-between px-3 py-2 rounded-sm bg-stone-50 dark:bg-[#111111] text-xs font-medium cursor-pointer">
            <span>Banner Superior (Hero)</span>
            <input
              type="checkbox"
              checked={settings.showHero}
              onChange={(e) => onChange({ showHero: e.target.checked })}
              className="accent-[#BFA66B] w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between px-3 py-2 rounded-sm bg-stone-50 dark:bg-[#111111] text-xs font-medium cursor-pointer">
            <span>Tarjetas In-Feed (c/4)</span>
            <input
              type="checkbox"
              checked={settings.showInFeed}
              onChange={(e) => onChange({ showInFeed: e.target.checked })}
              className="accent-[#BFA66B] w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between px-3 py-2 rounded-sm bg-stone-50 dark:bg-[#111111] text-xs font-medium cursor-pointer">
            <span>Banner Fijo (Sticky)</span>
            <input
              type="checkbox"
              checked={settings.showSticky}
              onChange={(e) => onChange({ showSticky: e.target.checked })}
              className="accent-[#BFA66B] w-4 h-4"
            />
          </label>
        </div>
      )}
    </div>
  );
};
