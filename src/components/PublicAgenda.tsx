import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  CalendarRange,
  Filter,
  GraduationCap,
  MapPin,
  Scissors,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { BeautyEvent, DateFilter, EventCategory } from '../types';
import { useApp } from '../context/AppContext';
import { VENEZUELA_STATES } from '../data/venezuela';
import { EventCard } from './EventCard';
import {
  AdDemoControls,
  HeroAdCarousel,
  InFeedNativeAd,
  StickyAdBanner,
} from './Ads';

interface PublicAgendaProps {
  onSelectEvent: (event: BeautyEvent) => void;
}

const CATEGORIES: Array<'Todas' | EventCategory> = [
  'Todas',
  'Masterclass',
  'Curso',
  'Evento',
  'Formación',
];

const GOLD_CATEGORY_TILES: Array<{
  category: EventCategory;
  label: string;
  icon: React.ReactNode;
}> = [
  {
    category: 'Masterclass',
    label: 'Masterclass',
    icon: <Scissors className="w-7 h-7 stroke-[1.5]" />,
  },
  {
    category: 'Curso',
    label: 'Cursos Intensivos',
    icon: <Award className="w-7 h-7 stroke-[1.5]" />,
  },
  {
    category: 'Evento',
    label: 'Expos & Batallas',
    icon: <Sparkles className="w-7 h-7 stroke-[1.5]" />,
  },
  {
    category: 'Formación',
    label: 'Formación Integral',
    icon: <GraduationCap className="w-7 h-7 stroke-[1.5]" />,
  },
];

const DATE_OPTIONS: Array<{ value: DateFilter; label: string }> = [
  { value: 'all', label: 'Todas las fechas' },
  { value: 'upcoming', label: 'Próximos 15 días' },
  { value: 'this_month', label: 'Este mes' },
  { value: 'presale', label: 'Preventa activa' },
];

export const PublicAgenda: React.FC<PublicAgendaProps> = ({ onSelectEvent }) => {
  const {
    events,
    enrollments,
    favorites,
    user,
    adSettings,
    updateAdSettings,
    toggleFavorite,
    enrollInEvent,
  } = useApp();

  const [query, setQuery] = useState('');
  const [selectedState, setSelectedState] = useState<string>('Todos');
  const [selectedCity, setSelectedCity] = useState<string>('Todas');
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | EventCategory>('Todas');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [showAdPanel, setShowAdPanel] = useState(false);

  const eventsSectionRef = useRef<HTMLDivElement>(null);

  const availableCities = useMemo(() => {
    if (selectedState === 'Todos') {
      return VENEZUELA_STATES.flatMap((s) => s.cities);
    }
    return VENEZUELA_STATES.find((s) => s.state === selectedState)?.cities ?? [];
  }, [selectedState]);

  const filteredEvents = useMemo(() => {
    const now = new Date();
    const in15Days = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);

    return events.filter((ev) => {
      const q = query.trim().toLowerCase();
      if (q) {
        const match =
          ev.title.toLowerCase().includes(q) ||
          ev.academyName.toLowerCase().includes(q) ||
          ev.city.toLowerCase().includes(q) ||
          ev.state.toLowerCase().includes(q) ||
          ev.speakers.toLowerCase().includes(q);
        if (!match) return false;
      }

      if (selectedState !== 'Todos' && ev.state !== selectedState) return false;
      if (selectedCity !== 'Todas' && ev.city !== selectedCity) return false;
      if (selectedCategory !== 'Todas' && ev.category !== selectedCategory) return false;

      const evDate = new Date(ev.startDate);
      if (dateFilter === 'upcoming') {
        if (evDate < now || evDate > in15Days) return false;
      } else if (dateFilter === 'this_month') {
        if (
          evDate.getFullYear() !== now.getFullYear() ||
          evDate.getMonth() !== now.getMonth()
        ) {
          return false;
        }
      } else if (dateFilter === 'presale') {
        const hasPresale =
          ev.enrolledCount < ev.maxCapacity && ev.presaleUsed < ev.presaleTotal;
        if (!hasPresale) return false;
      }

      return true;
    });
  }, [events, query, selectedState, selectedCity, selectedCategory, dateFilter]);

  const enrolledEventIds = useMemo(
    () =>
      new Set(
        enrollments
          .filter((enr) => enr.studentId === user.id)
          .map((enr) => enr.eventId)
      ),
    [enrollments, user.id]
  );

  const clearFilters = () => {
    setQuery('');
    setSelectedState('Todos');
    setSelectedCity('Todas');
    setSelectedCategory('Todas');
    setDateFilter('all');
  };

  const hasActiveFilters =
    query !== '' ||
    selectedState !== 'Todos' ||
    selectedCity !== 'Todas' ||
    selectedCategory !== 'Todas' ||
    dateFilter !== 'all';

  const scrollToEvents = () => {
    eventsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-7">
      {/* Reference Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-sm border border-[#2a2722] bg-[#111111] text-white">
        <img
          src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1400&q=80"
          alt="Barbería y Estilismo en Venezuela"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/55 to-[#111111]" />

        <div className="relative px-5 py-12 sm:py-16 text-center max-w-2xl mx-auto space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#BFA66B]">
            Cartelera Nacional • Venezuela
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight leading-none text-white">
            Nuestros Eventos
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 max-w-lg mx-auto">
            Conectamos a las mejores academias de peluquería y barbería del país con estudiantes y profesionales.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={scrollToEvents}
              className="px-6 py-3 rounded-sm bg-[#BFA66B] hover:bg-[#cbb37a] text-[#111111] text-[11px] font-extrabold uppercase tracking-[0.18em] transition-colors shadow-lg"
            >
              Explorar Cartelera
            </button>
            <button
              type="button"
              onClick={() => {
                setDateFilter('presale');
                scrollToEvents();
              }}
              className="px-6 py-3 rounded-sm border border-[#BFA66B]/60 hover:bg-[#BFA66B]/15 text-[#BFA66B] text-[11px] font-extrabold uppercase tracking-[0.18em] transition-colors"
            >
              Ver Preventas
            </button>
          </div>
        </div>
      </section>

      {/* Reference 2x2 Gold Category Showcase Grid */}
      <section className="space-y-4">
        <div className="text-center space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-white tracking-tight">
            Áreas de Formación
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Selecciona una especialidad para filtrar la agenda nacional al instante.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
          {/* Left Editorial Photo */}
          <div className="hidden md:block md:col-span-5 relative overflow-hidden rounded-sm border border-stone-200 dark:border-[#2a2722] min-h-[240px]">
            <img
              src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=80"
              alt="Formación profesional"
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#BFA66B]">
                Educación Certificada
              </span>
              <p className="text-sm font-bold mt-0.5">
                Caracas • Valencia • Maracaibo • Barquisimeto
              </p>
            </div>
          </div>

          {/* Right 2x2 Gold Tiles */}
          <div className="md:col-span-7 grid grid-cols-2 gap-3">
            {GOLD_CATEGORY_TILES.map((tile) => {
              const isSelected = selectedCategory === tile.category;
              return (
                <button
                  key={tile.category}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(
                      isSelected ? 'Todas' : tile.category
                    );
                    scrollToEvents();
                  }}
                  className={`group flex flex-col items-center justify-center gap-2.5 p-5 sm:p-6 rounded-sm transition-all text-center border ${
                    isSelected
                      ? 'bg-[#111111] text-[#BFA66B] border-[#BFA66B] shadow-lg'
                      : 'bg-[#BFA66B] hover:bg-[#cbb37a] text-white border-[#BFA66B]'
                  }`}
                >
                  <div className="transition-transform group-hover:scale-110">
                    {tile.icon}
                  </div>
                  <span className="text-xs sm:text-sm font-bold tracking-wide">
                    {tile.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Hero Ad Banner */}
      {adSettings.enabled && adSettings.showHero && <HeroAdCarousel />}

      {/* Search & Filter Bar */}
      <section
        ref={eventsSectionRef}
        className="rounded-sm border border-stone-200 dark:border-[#2a2722] bg-white dark:bg-[#181818] p-4 shadow-sm space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar masterclass, barbería, colorimetría, ciudad..."
              className="w-full pl-10 pr-9 py-2.5 rounded-sm bg-stone-100 dark:bg-[#111111] border border-stone-200 dark:border-[#2a2722] focus:border-[#BFA66B] outline-none text-sm text-stone-900 dark:text-white placeholder:text-stone-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowAdPanel((v) => !v)}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-sm text-[11px] font-bold uppercase tracking-wider border transition-colors ${
              showAdPanel
                ? 'bg-[#BFA66B] text-[#111111] border-[#BFA66B]'
                : 'bg-stone-100 dark:bg-[#111111] text-stone-700 dark:text-stone-300 border-stone-200 dark:border-[#2a2722] hover:border-[#BFA66B]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Ads Demo</span>
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 px-3.5 py-1.5 rounded-sm text-[11px] font-bold uppercase tracking-wider transition-all border ${
                selectedCategory === cat
                  ? 'bg-[#BFA66B] text-[#111111] border-[#BFA66B]'
                  : 'bg-stone-100 dark:bg-[#111111] text-stone-600 dark:text-stone-300 border-stone-200 dark:border-[#2a2722] hover:border-[#BFA66B]/60'
              }`}
            >
              {cat === 'Formación' ? 'Formación Integral' : cat}
            </button>
          ))}
        </div>

        {/* State, City & Date Selects */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="relative">
            <MapPin className="w-3.5 h-3.5 text-[#BFA66B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedState}
              onChange={(e) => {
                setSelectedState(e.target.value);
                setSelectedCity('Todas');
              }}
              aria-label="Filtrar por Estado"
              className="w-full pl-8 pr-3 py-2 rounded-sm bg-stone-100 dark:bg-[#111111] border border-stone-200 dark:border-[#2a2722] text-xs font-semibold text-stone-800 dark:text-stone-200 outline-none focus:border-[#BFA66B]"
            >
              <option value="Todos">Toda Venezuela (Estados)</option>
              {VENEZUELA_STATES.map((s) => (
                <option key={s.state} value={s.state}>
                  {s.state}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Filter className="w-3.5 h-3.5 text-[#BFA66B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              aria-label="Filtrar por Ciudad"
              className="w-full pl-8 pr-3 py-2 rounded-sm bg-stone-100 dark:bg-[#111111] border border-stone-200 dark:border-[#2a2722] text-xs font-semibold text-stone-800 dark:text-stone-200 outline-none focus:border-[#BFA66B]"
            >
              <option value="Todas">Todas las ciudades</option>
              {availableCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <CalendarRange className="w-3.5 h-3.5 text-[#BFA66B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as DateFilter)}
              aria-label="Filtrar por Fecha"
              className="w-full pl-8 pr-3 py-2 rounded-sm bg-stone-100 dark:bg-[#111111] border border-stone-200 dark:border-[#2a2722] text-xs font-semibold text-stone-800 dark:text-stone-200 outline-none focus:border-[#BFA66B]"
            >
              {DATE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Ad Demo Panel */}
      {showAdPanel && (
        <AdDemoControls settings={adSettings} onChange={updateAdSettings} />
      )}

      {/* Results Header */}
      <div className="flex items-center justify-between px-1">
        <p className="text-xs sm:text-sm font-semibold text-stone-600 dark:text-stone-300">
          Mostrando <strong className="text-[#BFA66B]">{filteredEvents.length}</strong>{' '}
          {filteredEvents.length === 1 ? 'formación disponible' : 'formaciones disponibles'}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-bold text-[#BFA66B] hover:underline uppercase tracking-wider"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Main Content + Desktop Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-9">
          {filteredEvents.length === 0 ? (
            <div className="rounded-sm border border-dashed border-stone-300 dark:border-[#2a2722] p-10 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-[#BFA66B] mx-auto" />
              <h3 className="text-base font-bold text-stone-900 dark:text-white">
                No encontramos eventos con esos filtros
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 max-w-md mx-auto">
                Prueba seleccionando otra ciudad o limpiando los filtros para explorar toda la cartelera nacional.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-5 py-2.5 rounded-sm bg-[#BFA66B] text-[#111111] text-xs font-extrabold uppercase tracking-wider"
              >
                Ver toda Venezuela
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredEvents.map((ev, index) => (
                <React.Fragment key={ev.id}>
                  <EventCard
                    event={ev}
                    isFavorite={favorites.includes(ev.id)}
                    isEnrolled={enrolledEventIds.has(ev.id)}
                    onToggleFavorite={toggleFavorite}
                    onSelect={onSelectEvent}
                    onEnroll={(id) => enrollInEvent(id)}
                  />
                  {/* Interleave In-Feed Native Ad every 4 events */}
                  {adSettings.enabled &&
                    adSettings.showInFeed &&
                    (index + 1) % 4 === 0 && (
                      <div className="md:col-span-2">
                        <InFeedNativeAd />
                      </div>
                    )}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {/* Desktop Sticky Sidebar Ad & Quick Info */}
        <aside className="hidden lg:block lg:col-span-3 space-y-4 sticky top-20">
          {adSettings.enabled && adSettings.showSticky && (
            <div className="rounded-sm border border-[#BFA66B]/40 bg-white dark:bg-[#181818] p-4 space-y-3 shadow-sm">
              <span className="inline-block px-2 py-0.5 rounded-sm bg-[#BFA66B]/15 text-[#BFA66B] text-[10px] font-bold uppercase tracking-wider">
                Espacio Publicitario Lateral
              </span>
              <StickyAdBanner />
            </div>
          )}

          <div className="rounded-sm border border-stone-200 dark:border-[#2a2722] bg-white dark:bg-[#181818] p-4 space-y-2.5">
            <h4 className="text-sm font-bold text-stone-900 dark:text-white">
              ¿Tienes una Academia en Venezuela?
            </h4>
            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              Publica tus Masterclass, Cursos y Formaciones con control de preventa y enlace directo a tu WhatsApp.
            </p>
            <div className="text-[11px] font-semibold text-[#BFA66B]">
              Cambia al rol &ldquo;Escuela&rdquo; arriba para probar el panel administrativo.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
