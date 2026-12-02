import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AdItem,
  AdSettings,
  BeautyEvent,
  CompletedCourse,
  Enrollment,
  UserProfile,
  UserRole,
} from '../types';
import {
  DEFAULT_ACADEMY_USER,
  DEFAULT_STUDENT_USER,
  SEED_ADS,
  SEED_COMPLETED_COURSES,
  SEED_ENROLLMENTS,
  SEED_EVENTS,
} from '../data/seedData';

interface AppContextValue {
  events: BeautyEvent[];
  enrollments: Enrollment[];
  favorites: string[];
  completedCourses: CompletedCourse[];
  ads: AdItem[];
  user: UserProfile;
  adSettings: AdSettings;
  darkMode: boolean;
  isAdminAuthenticated: boolean;
  toast: string | null;
  showToast: (msg: string) => void;
  toggleDarkMode: () => void;
  switchRole: (role: UserRole) => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  updateAdSettings: (patch: Partial<AdSettings>) => void;
  loginAdmin: (username: string, password: string) => boolean;
  logoutAdmin: () => void;
  createAd: (ad: Omit<AdItem, 'id'>) => void;
  updateAd: (id: string, patch: Partial<AdItem>) => void;
  deleteAd: (id: string) => void;
  toggleFavorite: (eventId: string) => void;
  enrollInEvent: (eventId: string) => { ok: boolean; message: string };
  cancelEnrollment: (enrollmentId: string) => void;
  createEvent: (data: Omit<BeautyEvent, 'id' | 'createdAt' | 'enrolledCount' | 'presaleUsed'>) => BeautyEvent;
  updateEvent: (id: string, patch: Partial<BeautyEvent>) => void;
  deleteEvent: (id: string) => void;
  rateCompletedCourse: (id: string, rating: number, review: string) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'agendastyle_ve_state_v1';

interface PersistedState {
  events: BeautyEvent[];
  enrollments: Enrollment[];
  favorites: string[];
  completedCourses: CompletedCourse[];
  ads: AdItem[];
  user: UserProfile;
  adSettings: AdSettings;
  darkMode: boolean;
  isAdminAuthenticated: boolean;
}

const defaultPersisted: PersistedState = {
  events: SEED_EVENTS,
  enrollments: SEED_ENROLLMENTS,
  favorites: ['evt-2', 'evt-6'],
  completedCourses: SEED_COMPLETED_COURSES,
  ads: SEED_ADS.map((a) => ({ ...a, active: true })),
  user: DEFAULT_STUDENT_USER,
  adSettings: {
    enabled: true,
    showHero: true,
    showInFeed: true,
    showSticky: true,
  },
  darkMode: true,
  isAdminAuthenticated: false,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultPersisted;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      events: parsed.events?.length ? parsed.events : defaultPersisted.events,
      enrollments: parsed.enrollments ?? defaultPersisted.enrollments,
      favorites: parsed.favorites ?? defaultPersisted.favorites,
      completedCourses: parsed.completedCourses ?? defaultPersisted.completedCourses,
      ads: parsed.ads?.length ? parsed.ads : defaultPersisted.ads,
      user: parsed.user ?? defaultPersisted.user,
      adSettings: parsed.adSettings ?? defaultPersisted.adSettings,
      darkMode: parsed.darkMode ?? defaultPersisted.darkMode,
      isAdminAuthenticated: parsed.isAdminAuthenticated ?? false,
    };
  } catch {
    return defaultPersisted;
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors on large base64 uploads
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const toggleDarkMode = () => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const switchRole = (role: UserRole) => {
    setState((prev) => ({
      ...prev,
      user:
        role === 'academy'
          ? {
              ...DEFAULT_ACADEMY_USER,
              name: prev.user.role === 'academy' ? prev.user.name : DEFAULT_ACADEMY_USER.name,
            }
          : {
              ...DEFAULT_STUDENT_USER,
              name: prev.user.role === 'student' ? prev.user.name : DEFAULT_STUDENT_USER.name,
            },
    }));
    showToast(
      role === 'academy'
        ? 'Cambiaste al modo Escuela / Academia'
        : 'Cambiaste al modo Estudiante'
    );
  };

  const updateUserProfile = (patch: Partial<UserProfile>) => {
    setState((prev) => ({ ...prev, user: { ...prev.user, ...patch } }));
    showToast('Perfil actualizado');
  };

  const updateAdSettings = (patch: Partial<AdSettings>) => {
    setState((prev) => ({ ...prev, adSettings: { ...prev.adSettings, ...patch } }));
  };

  const loginAdmin = (username: string, password: string): boolean => {
    if (username.trim() === 'llopez' && password === 'Ezequiel2604#') {
      setState((prev) => ({ ...prev, isAdminAuthenticated: true }));
      showToast('Sesión de Administrador iniciada');
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setState((prev) => ({ ...prev, isAdminAuthenticated: false }));
    showToast('Sesión de Administrador cerrada');
  };

  const createAd = (ad: Omit<AdItem, 'id'>) => {
    const created: AdItem = {
      ...ad,
      id: `ad-${Date.now()}`,
      active: ad.active ?? true,
    };
    setState((prev) => ({ ...prev, ads: [created, ...prev.ads] }));
    showToast('Espacio publicitario creado');
  };

  const updateAd = (id: string, patch: Partial<AdItem>) => {
    setState((prev) => ({
      ...prev,
      ads: prev.ads.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
    showToast('Publicidad actualizada');
  };

  const deleteAd = (id: string) => {
    setState((prev) => ({
      ...prev,
      ads: prev.ads.filter((a) => a.id !== id),
    }));
    showToast('Anuncio eliminado');
  };

  const toggleFavorite = (eventId: string) => {
    setState((prev) => {
      const exists = prev.favorites.includes(eventId);
      const favorites = exists
        ? prev.favorites.filter((id) => id !== eventId)
        : [...prev.favorites, eventId];
      return { ...prev, favorites };
    });
  };

  const enrollInEvent = (eventId: string): { ok: boolean; message: string } => {
    const target = state.events.find((e) => e.id === eventId);
    if (!target) return { ok: false, message: 'Evento no encontrado.' };
    if (target.enrolledCount >= target.maxCapacity) {
      return { ok: false, message: 'Lo sentimos, este evento está Agotado.' };
    }
    const already = state.enrollments.some(
      (enr) => enr.eventId === eventId && enr.studentId === state.user.id
    );
    if (already) {
      return { ok: false, message: 'Ya tienes una reserva activa en este evento.' };
    }

    const hasPresale = target.presaleUsed < target.presaleTotal;
    const newEnrollment: Enrollment = {
      id: `enr-${Date.now()}`,
      eventId,
      studentId: state.user.id,
      studentName: state.user.name,
      studentPhone: state.user.phone,
      status: hasPresale ? 'Preventa' : 'Confirmado',
      enrolledAt: new Date().toISOString(),
      isPresaleTicket: hasPresale,
    };

    setState((prev) => ({
      ...prev,
      enrollments: [newEnrollment, ...prev.enrollments],
      events: prev.events.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              enrolledCount: ev.enrolledCount + 1,
              presaleUsed: hasPresale ? ev.presaleUsed + 1 : ev.presaleUsed,
            }
          : ev
      ),
    }));

    const msg = hasPresale
      ? '¡Cupo en Preventa reservado con éxito!'
      : '¡Inscripción confirmada con éxito!';
    showToast(msg);
    return { ok: true, message: msg };
  };

  const cancelEnrollment = (enrollmentId: string) => {
    const target = state.enrollments.find((e) => e.id === enrollmentId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      enrollments: prev.enrollments.filter((e) => e.id !== enrollmentId),
      events: prev.events.map((ev) =>
        ev.id === target.eventId
          ? {
              ...ev,
              enrolledCount: Math.max(0, ev.enrolledCount - 1),
              presaleUsed: target.isPresaleTicket
                ? Math.max(0, ev.presaleUsed - 1)
                : ev.presaleUsed,
            }
          : ev
      ),
    }));
    showToast('Reserva cancelada y cupo liberado');
  };

  const createEvent = (
    data: Omit<BeautyEvent, 'id' | 'createdAt' | 'enrolledCount' | 'presaleUsed'>
  ): BeautyEvent => {
    const created: BeautyEvent = {
      ...data,
      id: `evt-${Date.now()}`,
      enrolledCount: 0,
      presaleUsed: 0,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      events: [created, ...prev.events],
    }));
    showToast('Evento publicado en la cartelera nacional');
    return created;
  };

  const updateEvent = (id: string, patch: Partial<BeautyEvent>) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((ev) => (ev.id === id ? { ...ev, ...patch } : ev)),
    }));
    showToast('Evento actualizado correctamente');
  };

  const deleteEvent = (id: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((ev) => ev.id !== id),
      enrollments: prev.enrollments.filter((enr) => enr.eventId !== id),
    }));
    showToast('Evento eliminado de la cartelera');
  };

  const rateCompletedCourse = (id: string, rating: number, review: string) => {
    setState((prev) => ({
      ...prev,
      completedCourses: prev.completedCourses.map((c) =>
        c.id === id ? { ...c, rating, review } : c
      ),
    }));
    showToast('¡Gracias por calificar tu experiencia!');
  };

  const resetDemoData = () => {
    setState(defaultPersisted);
    localStorage.removeItem(STORAGE_KEY);
    showToast('Datos de demostración restaurados');
  };

  return (
    <AppContext.Provider
      value={{
        events: state.events,
        enrollments: state.enrollments,
        favorites: state.favorites,
        completedCourses: state.completedCourses,
        ads: state.ads,
        user: state.user,
        adSettings: state.adSettings,
        darkMode: state.darkMode,
        isAdminAuthenticated: state.isAdminAuthenticated,
        toast,
        showToast,
        toggleDarkMode,
        switchRole,
        updateUserProfile,
        updateAdSettings,
        loginAdmin,
        logoutAdmin,
        createAd,
        updateAd,
        deleteAd,
        toggleFavorite,
        enrollInEvent,
        cancelEnrollment,
        createEvent,
        updateEvent,
        deleteEvent,
        rateCompletedCourse,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
