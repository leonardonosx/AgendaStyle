import React, { useState } from 'react';
import {
  Building2,
  CalendarDays,
  GraduationCap,
  Moon,
  RotateCcw,
  Scissors,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { BeautyEvent } from './types';
import { PublicAgenda } from './components/PublicAgenda';
import { StudentDashboard } from './components/StudentDashboard';
import { AcademyDashboard } from './components/AcademyDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginModal } from './components/AdminLoginModal';
import { EventDetailModal } from './components/EventDetailModal';
import { StickyAdBanner } from './components/Ads';

type ActiveView = 'agenda' | 'dashboard' | 'profile' | 'admin';

const AppShell: React.FC = () => {
  const {
    user,
    favorites,
    enrollments,
    adSettings,
    darkMode,
    isAdminAuthenticated,
    toast,
    toggleDarkMode,
    switchRole,
    updateUserProfile,
    updateAdSettings,
    loginAdmin,
    logoutAdmin,
    toggleFavorite,
    enrollInEvent,
    resetDemoData,
  } = useApp();

  const [view, setView] = useState<ActiveView>('agenda');
  const [selectedEvent, setSelectedEvent] = useState<BeautyEvent | null>(null);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [nameInput, setNameInput] = useState(user.name);
  const [phoneInput, setPhoneInput] = useState(user.phone);
  const [academyInput, setAcademyInput] = useState(user.academyName ?? '');

  const handleOpenAdmin = () => {
    if (isAdminAuthenticated) {
      setView('admin');
    } else {
      setAdminLoginOpen(true);
    }
  };

  const isEnrolledInSelected = selectedEvent
    ? enrollments.some(
        (enr) => enr.eventId === selectedEvent.id && enr.studentId === user.id
      )
    : false;

  const handleRoleSwitch = (role: 'student' | 'academy') => {
    switchRole(role);
    if (view === 'dashboard') {
      // stay on dashboard, which renders the new role's panel
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-100 dark:bg-[#111111] text-stone-900 dark:text-stone-100">
      {/* Top App Bar - Reference Barber Luxury Style */}
      <header className="sticky top-0 z-40 pt-safe bg-white/95 dark:bg-[#0c0c0c]/95 backdrop-blur-md border-b border-stone-200 dark:border-[#24211b]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* Logo */}
          <button
            type="button"
            onClick={() => setView('agenda')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-8 h-8 rounded-sm bg-[#BFA66B] text-[#111111] flex items-center justify-center shadow-sm">
              <Scissors className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm sm:text-base tracking-[0.2em] uppercase text-[#111111] dark:text-[#BFA66B] block leading-none">
                AgendaStyle <span className="text-stone-900 dark:text-white">VE</span>
              </span>
              <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400 hidden sm:block mt-0.5">
                Peluquería & Barbería
              </span>
            </div>
          </button>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              type="button"
              onClick={() => setView('agenda')}
              className={`text-[11px] font-bold uppercase tracking-[0.16em] transition-colors pb-1 border-b-2 ${
                view === 'agenda'
                  ? 'text-[#BFA66B] border-[#BFA66B]'
                  : 'text-stone-600 dark:text-stone-300 border-transparent hover:text-[#BFA66B]'
              }`}
            >
              Cartelera
            </button>
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className={`text-[11px] font-bold uppercase tracking-[0.16em] transition-colors pb-1 border-b-2 ${
                view === 'dashboard'
                  ? 'text-[#BFA66B] border-[#BFA66B]'
                  : 'text-stone-600 dark:text-stone-300 border-transparent hover:text-[#BFA66B]'
              }`}
            >
              {user.role === 'academy' ? 'Panel Academia' : 'Mi Panel'}
            </button>
            <button
              type="button"
              onClick={() => setView('profile')}
              className={`text-[11px] font-bold uppercase tracking-[0.16em] transition-colors pb-1 border-b-2 ${
                view === 'profile'
                  ? 'text-[#BFA66B] border-[#BFA66B]'
                  : 'text-stone-600 dark:text-stone-300 border-transparent hover:text-[#BFA66B]'
              }`}
            >
              Perfil
            </button>
          </nav>

          {/* Role Switcher & Theme / Admin */}
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-sm bg-stone-200 dark:bg-[#1a1a1a] border border-stone-300 dark:border-[#2c2820] p-0.5">
              <button
                type="button"
                onClick={() => handleRoleSwitch('student')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-[10px] font-bold uppercase tracking-wider transition-all ${
                  user.role === 'student'
                    ? 'bg-[#BFA66B] text-[#111111]'
                    : 'text-stone-500 dark:text-stone-400 hover:text-white'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Estudiante</span>
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('academy')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-[10px] font-bold uppercase tracking-wider transition-all ${
                  user.role === 'academy'
                    ? 'bg-[#BFA66B] text-[#111111]'
                    : 'text-stone-500 dark:text-stone-400 hover:text-white'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Escuela</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleOpenAdmin}
              aria-label="Panel Administrador"
              title="Acceso Administrador"
              className={`p-2 rounded-sm border transition-colors ${
                view === 'admin' || isAdminAuthenticated
                  ? 'bg-[#BFA66B]/20 border-[#BFA66B] text-[#BFA66B]'
                  : 'bg-stone-100 dark:bg-[#1a1a1a] border-stone-300 dark:border-[#2c2820] text-stone-700 dark:text-stone-300 hover:border-[#BFA66B]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Cambiar tema"
              className="p-2 rounded-sm bg-stone-100 dark:bg-[#1a1a1a] border border-stone-300 dark:border-[#2c2820] text-stone-700 dark:text-stone-300 hover:border-[#BFA66B]"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#BFA66B]" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 pt-5 pb-36 md:pb-12">
        {view === 'agenda' && (
          <PublicAgenda onSelectEvent={(ev) => setSelectedEvent(ev)} />
        )}

        {view === 'dashboard' &&
          (user.role === 'academy' ? (
            <AcademyDashboard />
          ) : (
            <StudentDashboard onSelectEvent={(ev) => setSelectedEvent(ev)} />
          ))}

        {view === 'admin' && isAdminAuthenticated && (
          <AdminDashboard
            onLogout={() => {
              logoutAdmin();
              setView('agenda');
            }}
          />
        )}

        {view === 'profile' && (
          <div className="max-w-xl mx-auto space-y-5">
            <div className="rounded-2xl border border-amber-500/25 bg-white dark:bg-[#141218] p-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-500" />
                  Administrador del Sitio
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Gestiona publicidad, alumnos, academias y eventos registrados.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenAdmin}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-extrabold shrink-0"
              >
                {isAdminAuthenticated ? 'Ir al Panel Admin' : 'Ingresar Admin'}
              </button>
            </div>
            <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#141218] p-5 space-y-4">
              <h2 className="text-lg font-extrabold">Perfil de Usuario ({user.role === 'academy' ? 'Escuela / Academia' : 'Estudiante'})</h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Nombre completo</label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-amber-500"
                  />
                </div>
                {user.role === 'academy' && (
                  <div>
                    <label className="block text-xs font-bold mb-1">Nombre de la Academia</label>
                    <input
                      type="text"
                      value={academyInput}
                      onChange={(e) => setAcademyInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-amber-500"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold mb-1">Teléfono WhatsApp (+58)</label>
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-amber-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateUserProfile({
                      name: nameInput,
                      phone: phoneInput,
                      academyName: academyInput || user.academyName,
                    })
                  }
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-extrabold"
                >
                  Guardar Datos
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#141218] p-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold">Restaurar datos de demostración</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Reinicia eventos, cupos e inscripciones al estado inicial.
                </p>
              </div>
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-bold hover:border-amber-500"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restaurar
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Sticky Ad Slot (above bottom nav) */}
      {adSettings.enabled && adSettings.showSticky && view === 'agenda' && (
        <div className="fixed bottom-[68px] left-3 right-3 z-30 md:hidden">
          <StickyAdBanner onClose={() => updateAdSettings({ showSticky: false })} />
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe bg-white/95 dark:bg-[#0c0c0c]/95 backdrop-blur-lg border-t border-stone-200 dark:border-[#24211b]">
        <div className="grid grid-cols-3 h-16">
          <button
            type="button"
            onClick={() => setView('agenda')}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider ${
              view === 'agenda'
                ? 'text-[#BFA66B]'
                : 'text-stone-500 dark:text-stone-400'
            }`}
          >
            <CalendarDays className="w-5 h-5" />
            <span>Cartelera</span>
          </button>

          <button
            type="button"
            onClick={() => setView('dashboard')}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider ${
              view === 'dashboard'
                ? 'text-[#BFA66B]'
                : 'text-stone-500 dark:text-stone-400'
            }`}
          >
            {user.role === 'academy' ? (
              <Building2 className="w-5 h-5" />
            ) : (
              <GraduationCap className="w-5 h-5" />
            )}
            <span>{user.role === 'academy' ? 'Academia' : 'Mi Panel'}</span>
          </button>

          <button
            type="button"
            onClick={() => setView('profile')}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider ${
              view === 'profile'
                ? 'text-[#BFA66B]'
                : 'text-stone-500 dark:text-stone-400'
            }`}
          >
            <User className="w-5 h-5" />
            <span>Perfil</span>
          </button>
        </div>
      </nav>

      {/* Event Detail Modal */}
      <EventDetailModal
        event={selectedEvent}
        isFavorite={selectedEvent ? favorites.includes(selectedEvent.id) : false}
        isEnrolled={isEnrolledInSelected}
        onClose={() => setSelectedEvent(null)}
        onToggleFavorite={toggleFavorite}
        onEnroll={(id) => enrollInEvent(id)}
      />

      {/* Admin Login Modal */}
      {adminLoginOpen && (
        <AdminLoginModal
          onClose={() => setAdminLoginOpen(false)}
          onLogin={(u, p) => {
            const ok = loginAdmin(u, p);
            if (ok) {
              setAdminLoginOpen(false);
              setView('admin');
            }
            return ok;
          }}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-sm bg-[#111111] dark:bg-[#BFA66B] text-white dark:text-[#111111] text-xs font-extrabold uppercase tracking-wider shadow-xl border border-[#BFA66B]/40">
          {toast}
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
