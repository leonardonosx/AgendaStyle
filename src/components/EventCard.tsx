import React from 'react';
import {
  BadgeCheck,
  Calendar,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  Sparkles,
  Users,
} from 'lucide-react';
import { BeautyEvent } from '../types';
import { buildWhatsAppUrl } from '../data/venezuela';

interface EventCardProps {
  event: BeautyEvent;
  isFavorite: boolean;
  isEnrolled: boolean;
  onToggleFavorite: (id: string) => void;
  onSelect: (event: BeautyEvent) => void;
  onEnroll: (id: string) => void;
}

const CATEGORY_COLORS: Record<BeautyEvent['category'], string> = {
  Masterclass: 'bg-[#BFA66B] text-[#111111]',
  Curso: 'bg-[#111111]/90 text-[#BFA66B] border border-[#BFA66B]/60',
  Evento: 'bg-rose-700 text-white',
  Formación: 'bg-emerald-700 text-white',
};

export const EventCard: React.FC<EventCardProps> = ({
  event,
  isFavorite,
  isEnrolled,
  onToggleFavorite,
  onSelect,
  onEnroll,
}) => {
  const spotsLeft = Math.max(0, event.maxCapacity - event.enrolledCount);
  const isSoldOut = spotsLeft === 0;
  const presaleLeft = Math.max(0, event.presaleTotal - event.presaleUsed);
  const hasPresale = !isSoldOut && presaleLeft > 0;
  const occupancyPct = Math.min(
    100,
    Math.round((event.enrolledCount / Math.max(1, event.maxCapacity)) * 100)
  );
  const coverImage =
    event.images[event.coverIndex] ||
    event.images[0] ||
    'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=900&q=80';

  const formattedDate = new Date(event.startDate).toLocaleDateString('es-VE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  const formattedTime = new Date(event.startDate).toLocaleTimeString('es-VE', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const waUrl = buildWhatsAppUrl(event.whatsappNumber, event.whatsappMessage);

  return (
    <article className="group flex flex-col overflow-hidden rounded-sm border border-stone-200 dark:border-[#2a2722] bg-white dark:bg-[#181818] shadow-sm hover:border-[#BFA66B]/70 transition-all duration-200">
      {/* Cover Image */}
      <div
        onClick={() => onSelect(event)}
        className="relative h-52 overflow-hidden bg-[#111111] cursor-pointer"
      >
        <img
          src={coverImage}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span
            className={`px-2.5 py-1 rounded-sm text-[10px] font-extrabold uppercase tracking-wider shadow ${CATEGORY_COLORS[event.category]}`}
          >
            {event.category}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(event.id);
            }}
            aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
            className="p-2 rounded-sm bg-black/60 backdrop-blur-md text-white hover:scale-105 transition-transform"
          >
            <Heart
              className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'text-white'}`}
            />
          </button>
        </div>

        {/* Bottom image overlay info */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <div className="flex items-center gap-1.5 text-white/95 text-xs font-semibold">
            <MapPin className="w-3.5 h-3.5 text-[#BFA66B] shrink-0" />
            <span className="truncate">
              {event.city}, {event.state}
            </span>
          </div>

          {isSoldOut ? (
            <span className="shrink-0 px-2.5 py-0.5 rounded-sm bg-red-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
              Agotado
            </span>
          ) : hasPresale ? (
            <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm bg-[#BFA66B] text-[#111111] text-[10px] font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              Preventa ${event.pricePresaleUsd}
            </span>
          ) : (
            <span className="shrink-0 px-2.5 py-0.5 rounded-sm bg-[#111111]/90 text-[#BFA66B] border border-[#BFA66B]/40 text-[11px] font-bold">
              ${event.priceRegularUsd} USD
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9c8248] dark:text-[#BFA66B] mb-1">
            <span className="truncate">{event.academyName}</span>
            {event.academyVerified && (
              <BadgeCheck className="w-3.5 h-3.5 text-[#BFA66B] shrink-0" />
            )}
          </div>

          <h3
            onClick={() => onSelect(event)}
            className="font-bold text-base leading-snug text-stone-900 dark:text-white cursor-pointer hover:text-[#BFA66B] transition-colors line-clamp-2"
          >
            {event.title}
          </h3>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600 dark:text-stone-400">
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#BFA66B]" />
              {formattedDate} • {formattedTime}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#BFA66B]" />
              {event.duration}
            </span>
          </div>
        </div>

        {/* Capacity & Presale Visual Bar */}
        <div className="space-y-1.5 pt-2 border-t border-stone-100 dark:border-[#2a2722]">
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1 font-medium text-stone-600 dark:text-stone-300">
              <Users className="w-3.5 h-3.5 text-[#BFA66B]" />
              {isSoldOut ? (
                <span className="text-red-500 font-bold">Sin cupos disponibles</span>
              ) : (
                <span>
                  <strong className="text-stone-900 dark:text-white">{spotsLeft}</strong> cupos
                  disponibles
                </span>
              )}
            </span>
            {hasPresale && (
              <span className="font-semibold text-[#9c8248] dark:text-[#BFA66B]">
                {presaleLeft} en preventa
              </span>
            )}
          </div>
          <div className="h-1 w-full bg-stone-200 dark:bg-[#2a2722] overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                isSoldOut
                  ? 'bg-red-500'
                  : occupancyPct >= 80
                  ? 'bg-[#BFA66B]'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${occupancyPct}%` }}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          {event.allowInAppEnrollment && (
            <button
              type="button"
              disabled={isSoldOut || isEnrolled}
              onClick={() => onEnroll(event.id)}
              className={`flex-1 py-2.5 px-3 rounded-sm text-[11px] font-extrabold uppercase tracking-wider transition-all ${
                isEnrolled
                  ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 cursor-default'
                  : isSoldOut
                  ? 'bg-stone-200 dark:bg-[#222222] text-stone-500 cursor-not-allowed'
                  : 'bg-[#BFA66B] hover:bg-[#cbb37a] text-[#111111] active:scale-[0.98]'
              }`}
            >
              {isEnrolled ? '✓ Inscrito' : isSoldOut ? 'Agotado' : 'Inscribirse'}
            </button>
          )}

          {event.allowWhatsappRedirect && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-sm text-[11px] font-extrabold uppercase tracking-wider bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] dark:text-[#25D366] border border-[#25D366]/35 transition-colors ${
                !event.allowInAppEnrollment ? 'flex-1' : ''
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
};
