import React, { useMemo, useState } from 'react';
import {
  Building2,
  CalendarDays,
  Edit3,
  GraduationCap,
  LogOut,
  Megaphone,
  Pause,
  Play,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { AdItem } from '../types';
import { useApp } from '../context/AppContext';
import { AdDemoControls } from './Ads';

type AdminTab = 'ads' | 'academies' | 'students' | 'events';

const SLOT_LABELS: Record<AdItem['slot'], string> = {
  hero: 'Banner Superior (Hero)',
  infeed: 'Tarjeta Nativa (In-Feed)',
  sticky: 'Banner Fijo (Sticky)',
};

export const AdminDashboard: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const {
    events,
    enrollments,
    ads,
    adSettings,
    user,
    updateAdSettings,
    createAd,
    updateAd,
    deleteAd,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('ads');
  const [adModalOpen, setAdModalOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<AdItem | null>(null);

  // Ad Form state
  const [slot, setSlot] = useState<AdItem['slot']>('hero');
  const [sponsorName, setSponsorName] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [ctaText, setCtaText] = useState('Ver Oferta');
  const [ctaUrl, setCtaUrl] = useState('https://wa.me/584140000000');
  const [imageUrl, setImageUrl] = useState('');
  const [badgeText, setBadgeText] = useState('Patrocinado');

  const registeredAcademies = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        name: string;
        city: string;
        state: string;
        eventsCount: number;
        totalEnrolled: number;
      }
    >();

    events.forEach((ev) => {
      const existing = map.get(ev.academyId);
      if (existing) {
        existing.eventsCount += 1;
        existing.totalEnrolled += ev.enrolledCount;
      } else {
        map.set(ev.academyId, {
          id: ev.academyId,
          name: ev.academyName,
          city: ev.city,
          state: ev.state,
          eventsCount: 1,
          totalEnrolled: ev.enrolledCount,
        });
      }
    });

    if (user.role === 'academy' && !map.has(user.id)) {
      map.set(user.id, {
        id: user.id,
        name: user.academyName || user.name,
        city: user.city,
        state: user.state,
        eventsCount: 0,
        totalEnrolled: 0,
      });
    }

    return Array.from(map.values());
  }, [events, user]);

  const registeredStudents = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        name: string;
        phone: string;
        enrollmentsCount: number;
        lastEnrolledAt: string;
      }
    >();

    enrollments.forEach((enr) => {
      const existing = map.get(enr.studentId);
      if (existing) {
        existing.enrollmentsCount += 1;
        if (enr.enrolledAt > existing.lastEnrolledAt) {
          existing.lastEnrolledAt = enr.enrolledAt;
        }
      } else {
        map.set(enr.studentId, {
          id: enr.studentId,
          name: enr.studentName,
          phone: enr.studentPhone,
          enrollmentsCount: 1,
          lastEnrolledAt: enr.enrolledAt,
        });
      }
    });

    if (user.role === 'student' && !map.has(user.id)) {
      map.set(user.id, {
        id: user.id,
        name: user.name,
        phone: user.phone,
        enrollmentsCount: 0,
        lastEnrolledAt: new Date().toISOString(),
      });
    }

    return Array.from(map.values());
  }, [enrollments, user]);

  const totalSeatsOccupied = useMemo(
    () => events.reduce((acc, ev) => acc + ev.enrolledCount, 0),
    [events]
  );

  const activeAdsCount = useMemo(
    () => ads.filter((a) => a.active !== false).length,
    [ads]
  );

  const openNewAdForm = () => {
    setEditingAd(null);
    setSlot('hero');
    setSponsorName('');
    setTitle('');
    setSubtitle('');
    setCtaText('Contactar por WhatsApp');
    setCtaUrl('https://wa.me/584140000000');
    setImageUrl(
      'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=900&q=80'
    );
    setBadgeText('Patrocinado');
    setAdModalOpen(true);
  };

  const openEditAdForm = (ad: AdItem) => {
    setEditingAd(ad);
    setSlot(ad.slot);
    setSponsorName(ad.sponsorName);
    setTitle(ad.title);
    setSubtitle(ad.subtitle);
    setCtaText(ad.ctaText);
    setCtaUrl(ad.ctaUrl);
    setImageUrl(ad.imageUrl);
    setBadgeText(ad.badgeText);
    setAdModalOpen(true);
  };

  const handleSaveAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sponsorName.trim() || !title.trim()) return;

    const payload: Omit<AdItem, 'id'> = {
      slot,
      sponsorName: sponsorName.trim(),
      title: title.trim(),
      subtitle: subtitle.trim(),
      ctaText: ctaText.trim() || 'Ver más',
      ctaUrl: ctaUrl.trim() || 'https://wa.me/584140000000',
      imageUrl: imageUrl.trim(),
      badgeText: badgeText.trim() || 'Patrocinado',
      accentColor: 'amber',
      active: editingAd ? editingAd.active ?? true : true,
    };

    if (editingAd) {
      updateAd(editingAd.id, payload);
    } else {
      createAd(payload);
    }
    setAdModalOpen(false);
    setEditingAd(null);
  };

  return (
    <div className="space-y-5">
      {/* Admin Header */}
      <div className="rounded-2xl border border-[#BFA66B]/30 bg-gradient-to-br from-stone-900 via-[#1a161d] to-[#231a0f] text-white p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#BFA66B]">
            <ShieldCheck className="w-4 h-4" />
            <span>Administrador del Sitio • llopez</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold mt-1">
            Panel Central AgendaStyle VE
          </h2>
          <p className="text-xs text-stone-300 mt-0.5">
            Control de espacios publicitarios, métricas de alumnos, academias y eventos en Venezuela.
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 shrink-0"
        >
          <LogOut className="w-4 h-4" />
          Cerrar Sesión Admin
        </button>
      </div>

      {/* KPI Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] p-4">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
            <span className="text-xs font-semibold">Alumnos Registrados</span>
            <GraduationCap className="w-4 h-4 text-sky-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white mt-1.5">
            {registeredStudents.length}
          </p>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
            {totalSeatsOccupied} cupos totales ocupados
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] p-4">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
            <span className="text-xs font-semibold">Academias Registradas</span>
            <Building2 className="w-4 h-4 text-[#BFA66B]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white mt-1.5">
            {registeredAcademies.length}
          </p>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
            Escuelas activas en el país
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] p-4">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
            <span className="text-xs font-semibold">Eventos Registrados</span>
            <CalendarDays className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white mt-1.5">
            {events.length}
          </p>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
            {events.filter((e) => e.enrolledCount >= e.maxCapacity).length} agotados
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] p-4">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
            <span className="text-xs font-semibold">Anuncios Activos</span>
            <Megaphone className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white mt-1.5">
            {activeAdsCount}
            <span className="text-xs font-medium text-stone-400 ml-1">/ {ads.length}</span>
          </p>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
            {adSettings.enabled ? 'Publicidad habilitada' : 'Publicidad pausada'}
          </p>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1 rounded-2xl bg-stone-200/70 dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
        <button
          type="button"
          onClick={() => setTab('ads')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${
            tab === 'ads'
              ? 'bg-white dark:bg-[#222222] text-amber-600 dark:text-[#BFA66B] shadow-sm'
              : 'text-stone-600 dark:text-stone-400'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          <span>Publicidad ({ads.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('academies')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${
            tab === 'academies'
              ? 'bg-white dark:bg-[#222222] text-amber-600 dark:text-[#BFA66B] shadow-sm'
              : 'text-stone-600 dark:text-stone-400'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Academias ({registeredAcademies.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('students')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${
            tab === 'students'
              ? 'bg-white dark:bg-[#222222] text-amber-600 dark:text-[#BFA66B] shadow-sm'
              : 'text-stone-600 dark:text-stone-400'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Alumnos ({registeredStudents.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('events')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${
            tab === 'events'
              ? 'bg-white dark:bg-[#222222] text-amber-600 dark:text-[#BFA66B] shadow-sm'
              : 'text-stone-600 dark:text-stone-400'
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          <span>Eventos ({events.length})</span>
        </button>
      </div>

      {/* Tab 1: Ads Management */}
      {tab === 'ads' && (
        <div className="space-y-4">
          <AdDemoControls settings={adSettings} onChange={updateAdSettings} />

          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-stone-700 dark:text-stone-200">
              Anuncios y Patrocinadores Configurados
            </h3>
            <button
              type="button"
              onClick={openNewAdForm}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#BFA66B] hover:bg-[#cbb37a] text-[#111111] text-xs font-extrabold shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Nuevo Anuncio
            </button>
          </div>

          <div className="space-y-3">
            {ads.map((ad) => {
              const isActive = ad.active !== false;
              return (
                <div
                  key={ad.id}
                  className={`rounded-2xl border p-4 bg-white dark:bg-[#181818] flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isActive
                      ? 'border-stone-200 dark:border-stone-800'
                      : 'border-stone-200/60 dark:border-stone-800/40 opacity-65'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {ad.imageUrl ? (
                      <img
                        src={ad.imageUrl}
                        alt={ad.title}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 border border-stone-200 dark:border-stone-800"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-[#BFA66B]/15 text-[#BFA66B] flex items-center justify-center shrink-0">
                        <Megaphone className="w-6 h-6" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span className="px-2 py-0.5 rounded-full bg-[#BFA66B]/15 text-[#9c8248] dark:text-[#BFA66B] text-[10px] font-bold uppercase">
                          {SLOT_LABELS[ad.slot]}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            isActive
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : 'bg-stone-500/20 text-stone-400'
                          }`}
                        >
                          {isActive ? 'Activo' : 'Pausado'}
                        </span>
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                          {ad.sponsorName}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-stone-900 dark:text-white truncate">
                        {ad.title}
                      </h4>
                      <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                        {ad.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateAd(ad.id, { active: !isActive })}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-[#BFA66B] text-xs font-bold"
                    >
                      {isActive ? (
                        <>
                          <Pause className="w-3.5 h-3.5 text-[#BFA66B]" />
                          <span>Pausar</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Activar</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditAdForm(ad)}
                      className="p-2 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-[#BFA66B]"
                      title="Editar anuncio"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteAd(ad.id)}
                      className="p-2 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-red-500 text-red-500"
                      title="Eliminar anuncio"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Registered Academies */}
      {tab === 'academies' && (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-stone-900/60 border-b border-stone-200 dark:border-stone-800 text-stone-500 dark:text-stone-400">
                <tr>
                  <th className="p-3.5 font-bold">Academia / Escuela</th>
                  <th className="p-3.5 font-bold">Ubicación</th>
                  <th className="p-3.5 font-bold text-center">Eventos</th>
                  <th className="p-3.5 font-bold text-right">Inscritos Totales</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                {registeredAcademies.map((acad) => (
                  <tr key={acad.id}>
                    <td className="p-3.5 font-bold text-stone-900 dark:text-white">
                      {acad.name}
                    </td>
                    <td className="p-3.5 text-stone-500 dark:text-stone-400">
                      {acad.city}, {acad.state}
                    </td>
                    <td className="p-3.5 text-center font-bold text-[#BFA66B]">
                      {acad.eventsCount}
                    </td>
                    <td className="p-3.5 text-right font-bold text-emerald-500">
                      {acad.totalEnrolled}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Registered Students */}
      {tab === 'students' && (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-stone-900/60 border-b border-stone-200 dark:border-stone-800 text-stone-500 dark:text-stone-400">
                <tr>
                  <th className="p-3.5 font-bold">Nombre del Alumno</th>
                  <th className="p-3.5 font-bold">Teléfono WhatsApp</th>
                  <th className="p-3.5 font-bold text-center">Inscripciones</th>
                  <th className="p-3.5 font-bold text-right">Última Actividad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                {registeredStudents.map((st) => (
                  <tr key={st.id}>
                    <td className="p-3.5 font-bold text-stone-900 dark:text-white">
                      {st.name}
                    </td>
                    <td className="p-3.5 text-stone-500 dark:text-stone-400">
                      {st.phone}
                    </td>
                    <td className="p-3.5 text-center font-bold text-[#BFA66B]">
                      {st.enrollmentsCount}
                    </td>
                    <td className="p-3.5 text-right text-stone-500 dark:text-stone-400">
                      {new Date(st.lastEnrolledAt).toLocaleDateString('es-VE')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: All Events Overview */}
      {tab === 'events' && (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#181818] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-stone-900/60 border-b border-stone-200 dark:border-stone-800 text-stone-500 dark:text-stone-400">
                <tr>
                  <th className="p-3.5 font-bold">Evento</th>
                  <th className="p-3.5 font-bold">Academia</th>
                  <th className="p-3.5 font-bold">Ciudad</th>
                  <th className="p-3.5 font-bold text-right">Cupos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                {events.map((ev) => {
                  const isSoldOut = ev.enrolledCount >= ev.maxCapacity;
                  return (
                    <tr key={ev.id}>
                      <td className="p-3.5 font-bold text-stone-900 dark:text-white">
                        {ev.title}
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-[10px] font-semibold text-stone-500">
                          {ev.category}
                        </span>
                      </td>
                      <td className="p-3.5 text-stone-500 dark:text-stone-400">
                        {ev.academyName}
                      </td>
                      <td className="p-3.5 text-stone-500 dark:text-stone-400">
                        {ev.city}, {ev.state}
                      </td>
                      <td className="p-3.5 text-right font-bold">
                        <span className={isSoldOut ? 'text-red-500' : 'text-emerald-500'}>
                          {ev.enrolledCount} / {ev.maxCapacity}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Ad Modal */}
      {adModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setAdModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#181818] text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 dark:border-stone-800">
              <h3 className="text-base font-extrabold">
                {editingAd ? 'Editar Espacio Publicitario' : 'Nuevo Anuncio Publicitario'}
              </h3>
              <button
                type="button"
                onClick={() => setAdModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAd} className="p-5 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Ubicación (Slot)</label>
                  <select
                    value={slot}
                    onChange={(e) => setSlot(e.target.value as AdItem['slot'])}
                    className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs font-semibold outline-none focus:border-[#BFA66B]"
                  >
                    <option value="hero">Banner Superior (Hero)</option>
                    <option value="infeed">Tarjeta Nativa (In-Feed)</option>
                    <option value="sticky">Banner Fijo (Sticky)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Etiqueta</label>
                  <input
                    type="text"
                    value={badgeText}
                    onChange={(e) => setBadgeText(e.target.value)}
                    placeholder="Patrocinado / Espacio Publicitario"
                    className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs outline-none focus:border-[#BFA66B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Marca / Patrocinador *</label>
                <input
                  type="text"
                  value={sponsorName}
                  onChange={(e) => setSponsorName(e.target.value)}
                  placeholder="Ej. Wahl Pro Venezuela"
                  className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Título del Anuncio *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. 20% OFF en Kits de Barbería"
                  className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Subtítulo / Descripción</label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Envíos a toda Venezuela por MRW y Zoom"
                  className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Texto del Botón (CTA)</label>
                  <input
                    type="text"
                    value={ctaText}
                    onChange={(e) => setCtaText(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs outline-none focus:border-[#BFA66B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Enlace / WhatsApp</label>
                  <input
                    type="url"
                    value={ctaUrl}
                    onChange={(e) => setCtaUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs outline-none focus:border-[#BFA66B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">URL de Imagen (opcional para Sticky)</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs outline-none focus:border-[#BFA66B]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-stone-500"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#BFA66B] hover:bg-[#cbb37a] text-[#111111] text-xs font-extrabold"
                >
                  {editingAd ? 'Guardar Cambios' : 'Crear Anuncio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
