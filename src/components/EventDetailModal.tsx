import React, { useState } from 'react';
import {
  BadgeCheck,
  Calendar,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { BeautyEvent } from '../types';
import { buildWhatsAppUrl } from '../data/venezuela';

interface EventDetailModalProps {
  event: BeautyEvent | null;
  isFavorite: boolean;
  isEnrolled: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onEnroll: (id: string) => void;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  event,
  isFavorite,
  isEnrolled,
  onClose,
  onToggleFavorite,
  onEnroll,
}) => {
  const [activeImg, setActiveImg] = useState(0);

  if (!event) return null;

  const images = event.images.length
    ? event.images
    : ['https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=900&q=80'];
  const currentImg = images[activeImg] ?? images[0];
  const spotsLeft = Math.max(0, event.maxCapacity - event.enrolledCount);
  const isSoldOut = spotsLeft === 0;
  const presaleLeft = Math.max(0, event.presaleTotal - event.presaleUsed);
  const hasPresale = !isSoldOut && presaleLeft > 0;
  const waUrl = buildWhatsAppUrl(event.whatsappNumber, event.whatsappMessage);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#181818] text-stone-900 dark:text-stone-100 shadow-2xl border border-stone-200 dark:border-stone-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gallery Header */}
        <div className="relative h-64 sm:h-72 bg-stone-900">
          <img
            src={currentImg}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/30" />

          <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-[#BFA66B] text-[#111111] text-xs font-extrabold uppercase">
              {event.category}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleFavorite(event.id)}
                className="p-2 rounded-full bg-black/60 text-white hover:bg-black/80"
                aria-label="Favorito"
              >
                <Heart
                  className={`w-5 h-5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`}
                />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full bg-black/60 text-white hover:bg-black/80"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-1">
              <span>{event.academyName}</span>
              {event.academyVerified && <BadgeCheck className="w-4 h-4 text-[#BFA66B]" />}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold leading-tight">
              {event.title}
            </h2>
          </div>
        </div>

        {/* Thumbnails if multiple */}
        {images.length > 1 && (
          <div className="flex gap-2 px-5 pt-3 overflow-x-auto no-scrollbar">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImg(idx)}
                className={`shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                  idx === activeImg
                    ? 'border-[#BFA66B] scale-105'
                    : 'border-transparent opacity-65 hover:opacity-100'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Details */}
        <div className="p-5 space-y-5">
          {/* Pricing & Status */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-stone-100 dark:bg-stone-900/80 border border-stone-200 dark:border-stone-800">
            <div>
              <span className="text-xs text-stone-500 dark:text-stone-400 block">
                Inversión
              </span>
              {hasPresale ? (
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-amber-600 dark:text-[#BFA66B]">
                    ${event.pricePresaleUsd}
                  </span>
                  <span className="text-sm line-through text-stone-400">
                    ${event.priceRegularUsd}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#BFA66B]/20 text-[#9c8248] dark:text-[#BFA66B]">
                    <Sparkles className="w-3 h-3" /> Preventa ({presaleLeft} disp.)
                  </span>
                </div>
              ) : (
                <span className="text-2xl font-extrabold text-stone-900 dark:text-white">
                  ${event.priceRegularUsd} USD
                </span>
              )}
            </div>

            <div className="text-right">
              <span className="text-xs text-stone-500 dark:text-stone-400 block">
                Disponibilidad
              </span>
              <span
                className={`inline-flex items-center gap-1 text-sm font-bold ${
                  isSoldOut ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                <Users className="w-4 h-4" />
                {isSoldOut
                  ? 'Agotado'
                  : `${spotsLeft} de ${event.maxCapacity} cupos`}
              </span>
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-50 dark:bg-stone-900/50">
              <Calendar className="w-4 h-4 text-[#BFA66B] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-stone-500 dark:text-stone-400">Fecha y Hora</p>
                <p className="font-semibold">
                  {new Date(event.startDate).toLocaleString('es-VE', {
                    dateStyle: 'long',
                    timeStyle: 'short',
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-50 dark:bg-stone-900/50">
              <Clock className="w-4 h-4 text-[#BFA66B] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-stone-500 dark:text-stone-400">Duración</p>
                <p className="font-semibold">{event.duration}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-50 dark:bg-stone-900/50 sm:col-span-2">
              <MapPin className="w-4 h-4 text-[#BFA66B] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Ubicación en {event.city}, Estado {event.state}
                </p>
                <p className="font-semibold">{event.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-50 dark:bg-stone-900/50 sm:col-span-2">
              <UserCheck className="w-4 h-4 text-[#BFA66B] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Ponente(s) / Instructores
                </p>
                <p className="font-semibold">{event.speakers}</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
              Temario y Detalles
            </h3>
            <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300 whitespace-pre-line">
              {event.description}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            {event.allowInAppEnrollment && (
              <button
                type="button"
                disabled={isSoldOut || isEnrolled}
                onClick={() => onEnroll(event.id)}
                className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all ${
                  isEnrolled
                    ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                    : isSoldOut
                    ? 'bg-stone-300 dark:bg-stone-800 text-stone-500 cursor-not-allowed'
                    : 'bg-[#BFA66B] hover:bg-[#cbb37a] text-[#111111] shadow-lg shadow-amber-500/20'
                }`}
              >
                {isEnrolled
                  ? '✓ Ya estás inscrito en este evento'
                  : isSoldOut
                  ? 'Cupos Agotados'
                  : hasPresale
                  ? 'Reservar Cupo en Preventa'
                  : 'Confirmar Inscripción en la App'}
              </button>
            )}

            {event.allowWhatsappRedirect && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold bg-[#25D366] hover:bg-[#20bd5a] text-black shadow-lg shadow-[#25D366]/20 transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Contactar por WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
