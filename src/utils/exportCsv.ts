import { BeautyEvent, Enrollment } from '../types';

export function exportEnrollmentsToCsv(event: BeautyEvent, enrollments: Enrollment[]) {
  const headers = ['ID Reserva', 'Nombre del Estudiante', 'Teléfono WhatsApp', 'Estado', 'Preventa', 'Fecha de Inscripción'];
  const rows = enrollments.map((e) => [
    e.id,
    `"${e.studentName.replace(/"/g, '""')}"`,
    `"${e.studentPhone}"`,
    e.status,
    e.isPresaleTicket ? 'Sí' : 'No',
    new Date(e.enrolledAt).toLocaleString('es-VE'),
  ]);

  const csvContent =
    '\uFEFF' +
    [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeTitle = event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
  link.href = url;
  link.setAttribute('download', `inscritos-${safeTitle}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
