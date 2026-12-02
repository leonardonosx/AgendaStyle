export type UserRole = 'student' | 'academy';

export type EventCategory = 'Masterclass' | 'Curso' | 'Evento' | 'Formación';

export type DateFilter = 'all' | 'upcoming' | 'this_month' | 'presale';

export type EnrollmentStatus = 'Preventa' | 'Confirmado';

export interface Enrollment {
  id: string;
  eventId: string;
  studentId: string;
  studentName: string;
  studentPhone: string;
  status: EnrollmentStatus;
  enrolledAt: string;
  isPresaleTicket: boolean;
}

export interface CompletedCourse {
  id: string;
  eventId: string;
  title: string;
  academyName: string;
  category: EventCategory;
  city: string;
  state: string;
  completedDate: string;
  duration: string;
  hours: string;
  certificateCode: string;
  rating?: number;
  review?: string;
}

export interface BeautyEvent {
  id: string;
  title: string;
  description: string;
  speakers: string;
  category: EventCategory;
  academyId: string;
  academyName: string;
  academyVerified?: boolean;
  state: string;
  city: string;
  address: string;
  startDate: string; // ISO datetime string YYYY-MM-DDTHH:mm
  duration: string;
  images: string[];
  coverIndex: number;
  maxCapacity: number;
  presaleTotal: number;
  enrolledCount: number;
  presaleUsed: number;
  priceRegularUsd: number;
  pricePresaleUsd: number;
  whatsappNumber: string; // normalized 04XX-XXXXXXX or +58...
  whatsappMessage: string;
  allowInAppEnrollment: boolean;
  allowWhatsappRedirect: boolean;
  createdAt: string;
}

export interface AdItem {
  id: string;
  slot: 'hero' | 'infeed' | 'sticky';
  sponsorName: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaUrl: string;
  imageUrl: string;
  badgeText: string;
  accentColor: string;
  active?: boolean;
}

export interface AdSettings {
  enabled: boolean;
  showHero: boolean;
  showInFeed: boolean;
  showSticky: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  city: string;
  state: string;
  role: UserRole;
  academyName?: string;
}
