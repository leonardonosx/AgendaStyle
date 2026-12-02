import React, { useMemo, useState } from 'react';
import {
  Award,
  BookmarkCheck,
  Calendar,
  Download,
  Heart,
  MapPin,
  MessageCircle,
  Star,
  Ticket,
  Trash2,
} from 'lucide-react';
import { BeautyEvent } from '../types';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl } from '../data/venezuela';
import { downloadCourseCertificate } from '../utils/certificate';

interface StudentDashboardProps {
  onSelectEvent: (event: BeautyEvent) => void;
}

type StudentTab = 'enrolled' | 'history' | 'favorites';

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ onSelectEvent }) => {
  const {
    events,
    enrollments,
    favorites,
    completedCourses,
    user,
    cancelEnrollment,
    toggleFavorite,
    enrollInEvent,
    rateCompletedCourse,
  } = useApp();

  const [tab, setTab] = useState<StudentTab>('enrolled');
  const [ratingTargetId, setRatingTargetId] = useState<string | null>(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const myEnrollments = useMemo(() => {
    return enrollments
      .filter((enr) => enr.studentId === user.id)
      .map((enr) => ({
        enrollment: enr,
        event: events.find((e) => e.id === enr.eventId),
      }))
      .filter((item): item is { enrollment: typeof item.enrollment; event: BeautyEvent } =>
        Boolean(item.event)
      );
  }, [enrollments, events, user.id]);

  const favoriteEvents = useMemo(
    () => events.filter((ev) => favorites.includes(ev.id)),
    [events, favorites]
  );

  const enrolledIds = useMemo(
    () => new Set(myEnrollments.map((m) => m.event.id)),
    [myEnrollments]
  );

  const handleSaveRating = (courseId: string) => {
    rateCompletedCourse(courseId, ratingValue, reviewText.trim());
    setRatingTargetId(null);
    setReviewText('');
    setRatingValue(5);
  };

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-gradient-to-br from-stone-900 to-[#1a1510] text-white p-5 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#BFA66B]">
              Panel del Estudiante
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">{user.name}</h2>
            <p className="text-xs text-stone-300 mt-0.5">
              {user.city}, {user.state} • {user.phone}
            </p>
          </div>
          <div className="flex gap-3 text-center">
            <div className="px-3.5 py-2 rounded-xl bg-white/10 backdrop-blur">
              <p className="text-lg font-extrabold text-[#BFA66B]">{myEnrollments.length}</p>
              <p className="text-[10px] text-stone-300 uppercase">Inscritos</p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-white/10 backdrop-blur">
              <p className="text-lg font-extrabold text-emerald-400">
                {completedCourses.length}
              </p>
              <p className="text-[10px] text-stone-300 uppercase">Realizados</p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-white/10 backdrop-blur">
              <p className="text-lg font-extrabold text-rose-400">{favoriteEvents.length}</p>
              <p className="text-[10px] text-stone-300 uppercase">Favoritos</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-stone-200/70 dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
        <button
          type="button"
          onClick={() => setTab('enrolled')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${
            tab === 'enrolled'
              ? 'bg-white dark:bg-[#222222] text-amber-600 dark:text-[#BFA66B] shadow-sm'
              : 'text-stone-600 dark:text-stone-400'
          }`}
        >
          <Ticket className="w-4 h-4" />
          <span className="truncate">Mis Eventos ({myEnrollments.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('history')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${
            tab === 'history'
              ? 'bg-white dark:bg-[#222222] text-amber-600 dark:text-[#BFA66B] shadow-sm'
              : 'text-stone-600 dark:text-stone-400'
          }`}
        >
          <Award className="w-4 h-4" />
          <span className="truncate">Historial ({completedCourses.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('favorites')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${
            tab === 'favorites'
              ? 'bg-white dark:bg-[#222222] text-amber-600 dark:text-[#BFA66B] shadow-sm'
              : 'text-stone-600 dark:text-stone-400'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span className="truncate">Guardados ({favoriteEvents.length})</span>
        </button>
      </div>

      {/* Tab 1: Enrolled */}
      {tab === 'enrolled' && (
        <div className="space-y-3">
          {myEnrollments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 dark:border-stone-800 p-8 text-center">
              <Ticket className="w-8 h-8 text-[#BFA66B] mx-auto mb-2" />
              <p className="text-sm font-bold">Aún no tienes inscripciones activas</p>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                Explora la cartelera nacional y reserva tu cupo antes de que se agote la preventa.
              </p>
            </div>
          ) : (
            myEnrollments.map(({ enrollment, event }) => {
              const waSupport = buildWhatsAppUrl(
                event.whatsappNumber,
                `Hola ${event.academyName}, soy ${user.name} y tengo una reserva (${enrollment.status}) para "${event.title}".`
              );
              return (
                <div
                  key={enrollment.id}
                  className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] p-4 flex flex-col sm:flex-row gap-4 justify-between"
                >
                  <div className="flex gap-3.5 min-w-0">
                    <img
                      src={event.images[event.coverIndex] || event.images[0]}
                      alt={event.title}
                      onClick={() => onSelectEvent(event)}
                      className="w-20 h-20 rounded-xl object-cover shrink-0 cursor-pointer"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            enrollment.status === 'Preventa'
                              ? 'bg-[#BFA66B]/20 text-[#9c8248] dark:text-[#BFA66B]'
                              : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                          }`}
                        >
                          {enrollment.status}
                        </span>
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                          {event.category}
                        </span>
                      </div>
                      <h3
                        onClick={() => onSelectEvent(event)}
                        className="font-bold text-sm sm:text-base text-stone-900 dark:text-white cursor-pointer hover:text-[#BFA66B] line-clamp-2"
                      >
                        {event.title}
                      </h3>
                      <p className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#BFA66B]" />
                        {new Date(event.startDate).toLocaleString('es-VE', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                      <p className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#BFA66B]" />
                        {event.city}, {event.state} • {event.academyName}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <a
                      href={waSupport}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#128C7E] dark:text-[#25D366] text-xs font-bold"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Soporte WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => cancelEnrollment(enrollment.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-500 hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Cancelar reserva
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 2: Academic History */}
      {tab === 'history' && (
        <div className="space-y-3">
          {completedCourses.map((course) => (
            <div
              key={course.id}
              className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] p-4 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-bold mb-1">
                    <BookmarkCheck className="w-4 h-4" />
                    <span>Completado • {course.certificateCode}</span>
                  </div>
                  <h3 className="font-bold text-base text-stone-900 dark:text-white">
                    {course.title}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    {course.academyName} • {course.city}, {course.state} • {course.hours}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => downloadCourseCertificate(course, user.name)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#BFA66B] hover:bg-[#cbb37a] text-[#111111] text-xs font-bold shadow-sm"
                  >
                    <Download className="w-4 h-4" />
                    Descargar Constancia
                  </button>
                  {!course.rating && (
                    <button
                      type="button"
                      onClick={() => {
                        setRatingTargetId(course.id);
                        setRatingValue(5);
                        setReviewText('');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-bold hover:border-[#BFA66B]"
                    >
                      <Star className="w-4 h-4 text-[#BFA66B]" />
                      Calificar
                    </button>
                  )}
                </div>
              </div>

              {course.rating && (
                <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800">
                  <div className="flex items-center gap-1 mb-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          n <= course.rating!
                            ? 'fill-amber-400 text-[#BFA66B]'
                            : 'text-stone-400'
                        }`}
                      />
                    ))}
                    <span className="text-xs font-bold ml-1.5">Tu calificación</span>
                  </div>
                  {course.review && (
                    <p className="text-xs text-stone-600 dark:text-stone-300 italic">
                      &ldquo;{course.review}&rdquo;
                    </p>
                  )}
                </div>
              )}

              {ratingTargetId === course.id && (
                <div className="p-3.5 rounded-xl bg-stone-100 dark:bg-stone-900 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold">Puntuación:</span>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRatingValue(n)}
                        className="p-0.5"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            n <= ratingValue
                              ? 'fill-amber-400 text-[#BFA66B]'
                              : 'text-stone-400'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    rows={2}
                    placeholder="Cuéntanos qué te pareció la formación y los instructores..."
                    className="w-full p-2.5 rounded-xl bg-white dark:bg-[#181818] border border-stone-300 dark:border-stone-700 text-xs outline-none focus:border-[#BFA66B]"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setRatingTargetId(null)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-stone-500"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveRating(course.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#BFA66B] text-[#111111] text-xs font-bold"
                    >
                      Enviar calificación
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Favorites */}
      {tab === 'favorites' && (
        <div className="space-y-3">
          {favoriteEvents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 dark:border-stone-800 p-8 text-center">
              <Heart className="w-8 h-8 text-rose-500 mx-auto mb-2" />
              <p className="text-sm font-bold">Tu lista de deseos está vacía</p>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                Toca el corazón en cualquier Masterclass o Curso para guardarlo aquí.
              </p>
            </div>
          ) : (
            favoriteEvents.map((ev) => {
              const isEnrolled = enrolledIds.has(ev.id);
              const isSoldOut = ev.enrolledCount >= ev.maxCapacity;
              const presaleLeft = Math.max(0, ev.presaleTotal - ev.presaleUsed);
              return (
                <div
                  key={ev.id}
                  className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                >
                  <div
                    onClick={() => onSelectEvent(ev)}
                    className="flex items-center gap-3 cursor-pointer min-w-0"
                  >
                    <img
                      src={ev.images[ev.coverIndex] || ev.images[0]}
                      alt={ev.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-stone-900 dark:text-white truncate">
                        {ev.title}
                      </h4>
                      <p className="text-xs text-stone-500 dark:text-stone-400">
                        {ev.city}, {ev.state} •{' '}
                        {presaleLeft > 0
                          ? `Quedan ${presaleLeft} en preventa ($${ev.pricePresaleUsd})`
                          : `$${ev.priceRegularUsd} USD`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                    <button
                      type="button"
                      disabled={isEnrolled || isSoldOut}
                      onClick={() => enrollInEvent(ev.id)}
                      className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-xl text-xs font-bold ${
                        isEnrolled
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : isSoldOut
                          ? 'bg-stone-200 dark:bg-stone-800 text-stone-500'
                          : 'bg-[#BFA66B] text-[#111111]'
                      }`}
                    >
                      {isEnrolled ? '✓ Inscrito' : isSoldOut ? 'Agotado' : 'Inscribirse'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(ev.id)}
                      className="p-2 rounded-xl border border-stone-200 dark:border-stone-800 text-rose-500 hover:bg-rose-500/10"
                      aria-label="Quitar de favoritos"
                    >
                      <Heart className="w-4 h-4 fill-rose-500" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
