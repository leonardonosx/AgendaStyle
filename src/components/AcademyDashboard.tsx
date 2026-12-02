import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Edit3,
  Plus,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { BeautyEvent } from '../types';
import { useApp } from '../context/AppContext';
import { exportEnrollmentsToCsv } from '../utils/exportCsv';
import { AcademyEventFormModal } from './AcademyEventFormModal';

export const AcademyDashboard: React.FC = () => {
  const { events, enrollments, user, createEvent, updateEvent, deleteEvent } =
    useApp();

  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<BeautyEvent | null>(null);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);

  const academyEvents = useMemo(
    () => events.filter((ev) => ev.academyId === user.id),
    [events, user.id]
  );

  const metrics = useMemo(() => {
    let totalEnrolled = 0;
    let totalCapacity = 0;
    let presaleRemaining = 0;
    let soldOutCount = 0;

    academyEvents.forEach((ev) => {
      totalEnrolled += ev.enrolledCount;
      totalCapacity += ev.maxCapacity;
      if (ev.enrolledCount >= ev.maxCapacity) {
        soldOutCount += 1;
      } else {
        presaleRemaining += Math.max(0, ev.presaleTotal - ev.presaleUsed);
      }
    });

    return {
      published: academyEvents.length,
      totalEnrolled,
      totalCapacity,
      presaleRemaining,
      soldOutCount,
    };
  }, [academyEvents]);

  const handleCreateOrUpdate = (
    data: Omit<BeautyEvent, 'id' | 'createdAt' | 'enrolledCount' | 'presaleUsed'>
  ) => {
    if (editingEvent) {
      updateEvent(editingEvent.id, data);
    } else {
      createEvent(data);
    }
    setFormOpen(false);
    setEditingEvent(null);
  };

  return (
    <div className="space-y-5">
      {/* Academy Header */}
      <div className="rounded-2xl border border-[#BFA66B]/25 bg-gradient-to-br from-stone-900 to-[#1f1912] text-white p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#BFA66B]">
            Dashboard de Escuela / Academia
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">
            {user.academyName || user.name}
          </h2>
          <p className="text-xs text-stone-300 mt-0.5">
            Gestiona tus convocatorias, cupos en preventa y listado de inscritos en Venezuela.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingEvent(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#BFA66B] hover:bg-[#cbb37a] text-[#111111] text-xs sm:text-sm font-extrabold shadow-lg shadow-amber-500/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Publicar Evento
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] p-3.5">
          <p className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
            Eventos Publicados
          </p>
          <p className="text-2xl font-extrabold text-stone-900 dark:text-white mt-1">
            {metrics.published}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] p-3.5">
          <p className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
            Inscritos Totales
          </p>
          <p className="text-2xl font-extrabold text-emerald-500 mt-1">
            {metrics.totalEnrolled}
            <span className="text-xs font-medium text-stone-400 ml-1">
              / {metrics.totalCapacity}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] p-3.5">
          <p className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
            Preventa Restante
          </p>
          <p className="text-2xl font-extrabold text-[#BFA66B] mt-1">
            {metrics.presaleRemaining}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] p-3.5">
          <p className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
            Eventos Agotados
          </p>
          <p className="text-2xl font-extrabold text-rose-500 mt-1">
            {metrics.soldOutCount}
          </p>
        </div>
      </div>

      {/* Published Events & Enrolled Control */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 px-1">
          Tus Formaciones y Control de Cupos
        </h3>

        {academyEvents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 dark:border-stone-800 p-8 text-center">
            <p className="text-sm font-bold">No has publicado eventos todavía</p>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Haz clic en &ldquo;Publicar Evento&rdquo; para crear tu primera Masterclass o Curso.
            </p>
          </div>
        ) : (
          academyEvents.map((ev) => {
            const spotsLeft = Math.max(0, ev.maxCapacity - ev.enrolledCount);
            const isSoldOut = spotsLeft === 0;
            const presaleLeft = Math.max(0, ev.presaleTotal - ev.presaleUsed);
            const pct = Math.min(
              100,
              Math.round((ev.enrolledCount / Math.max(1, ev.maxCapacity)) * 100)
            );
            const eventEnrollments = enrollments.filter((e) => e.eventId === ev.id);
            const isExpanded = expandedEventId === ev.id;

            return (
              <div
                key={ev.id}
                className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] overflow-hidden"
              >
                <div className="p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex gap-3 min-w-0">
                      <img
                        src={ev.images[ev.coverIndex] || ev.images[0]}
                        alt={ev.title}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="px-2 py-0.5 rounded-full bg-[#BFA66B]/15 text-amber-600 dark:text-[#BFA66B] text-[10px] font-bold uppercase">
                            {ev.category}
                          </span>
                          {isSoldOut && (
                            <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold uppercase">
                              Agotado
                            </span>
                          )}
                          <span className="text-[11px] text-stone-500 dark:text-stone-400">
                            {ev.city}, {ev.state}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm sm:text-base text-stone-900 dark:text-white">
                          {ev.title}
                        </h4>
                        <p className="text-xs text-stone-500 dark:text-stone-400">
                          Inicio:{' '}
                          {new Date(ev.startDate).toLocaleDateString('es-VE', {
                            dateStyle: 'medium',
                          })}{' '}
                          • {ev.duration}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingEvent(ev);
                          setFormOpen(true);
                        }}
                        className="p-2 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-[#BFA66B] text-xs font-bold inline-flex items-center gap-1"
                        title="Editar"
                      >
                        <Edit3 className="w-4 h-4" />
                        <span className="hidden sm:inline">Editar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEvent(ev.id)}
                        className="p-2 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-red-500 text-red-500"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Progress & Presale Bar */}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold">
                        Ocupación: <strong>{ev.enrolledCount}</strong> / {ev.maxCapacity}{' '}
                        ({pct}%) •{' '}
                        <span className="text-emerald-500">{spotsLeft} disponibles</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-[#BFA66B] font-semibold">
                        <Sparkles className="w-3.5 h-3.5" />
                        Preventa restante: {presaleLeft} / {ev.presaleTotal}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          isSoldOut ? 'bg-red-500' : 'bg-[#BFA66B]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedEventId(isExpanded ? null : ev.id)
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-[#BFA66B]"
                    >
                      <Users className="w-4 h-4" />
                      <span>Ver Inscritos ({eventEnrollments.length})</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => exportEnrollmentsToCsv(ev, eventEnrollments)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-900 hover:bg-stone-200 dark:hover:bg-stone-800 text-xs font-bold"
                    >
                      <Download className="w-3.5 h-3.5 text-[#BFA66B]" />
                      Exportar Listado (.CSV)
                    </button>
                  </div>
                </div>

                {/* Enrolled Students Drawer */}
                {isExpanded && (
                  <div className="border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/50 p-4">
                    {eventEnrollments.length === 0 ? (
                      <p className="text-xs text-stone-500 dark:text-stone-400 text-center py-2">
                        Aún no hay estudiantes inscritos directamente desde la app para este evento.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="text-stone-500 dark:text-stone-400 border-b border-stone-200 dark:border-stone-800">
                              <th className="pb-2 font-bold">Estudiante</th>
                              <th className="pb-2 font-bold">Teléfono</th>
                              <th className="pb-2 font-bold">Estado</th>
                              <th className="pb-2 font-bold text-right">Fecha</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                            {eventEnrollments.map((enr) => (
                              <tr key={enr.id}>
                                <td className="py-2 font-semibold">{enr.studentName}</td>
                                <td className="py-2 text-stone-500 dark:text-stone-400">
                                  {enr.studentPhone}
                                </td>
                                <td className="py-2">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      enr.status === 'Preventa'
                                        ? 'bg-[#BFA66B]/20 text-[#9c8248] dark:text-[#BFA66B]'
                                        : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                                    }`}
                                  >
                                    {enr.status}
                                  </span>
                                </td>
                                <td className="py-2 text-right text-stone-500 dark:text-stone-400">
                                  {new Date(enr.enrolledAt).toLocaleDateString('es-VE')}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {formOpen && (
        <AcademyEventFormModal
          initialEvent={editingEvent}
          academyId={user.id}
          academyName={user.academyName || user.name}
          defaultPhone={user.phone}
          onClose={() => {
            setFormOpen(false);
            setEditingEvent(null);
          }}
          onSubmit={handleCreateOrUpdate}
        />
      )}
    </div>
  );
};
