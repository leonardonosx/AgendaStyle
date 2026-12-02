import { CompletedCourse } from '../types';

export function downloadCourseCertificate(course: CompletedCourse, studentName: string) {
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Constancia - ${course.title}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap');
    body {
      margin: 0;
      padding: 40px;
      background: #141216;
      font-family: 'Plus Jakarta Sans', sans-serif;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
    }
    .cert {
      width: 900px;
      padding: 56px 64px;
      background: #fffdf9;
      color: #1c1917;
      border: 12px solid #1c1917;
      outline: 3px solid #d97706;
      outline-offset: -22px;
      box-shadow: 0 25px 60px rgba(0,0,0,0.45);
      text-align: center;
      position: relative;
    }
    .brand {
      font-size: 13px;
      letter-spacing: 0.28em;
      text-transform: uppercase;
      color: #b45309;
      font-weight: 700;
      margin-bottom: 12px;
    }
    h1 {
      font-family: 'Playfair Display', serif;
      font-size: 42px;
      margin: 0 0 8px;
      color: #0c0a09;
    }
    .subtitle {
      font-size: 14px;
      color: #57534e;
      margin-bottom: 32px;
    }
    .student {
      font-family: 'Playfair Display', serif;
      font-size: 36px;
      color: #b45309;
      border-bottom: 2px solid #e7e5e4;
      display: inline-block;
      padding: 0 36px 8px;
      margin-bottom: 24px;
    }
    .body-text {
      font-size: 16px;
      line-height: 1.7;
      max-width: 680px;
      margin: 0 auto 36px;
      color: #292524;
    }
    .course-title {
      font-weight: 700;
      color: #0c0a09;
    }
    .meta {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: 48px;
      padding-top: 24px;
      border-top: 1px solid #e7e5e4;
      font-size: 13px;
      color: #57534e;
    }
    .sig {
      text-align: center;
      min-width: 220px;
    }
    .sig-line {
      border-top: 1px solid #1c1917;
      margin-bottom: 6px;
      padding-top: 6px;
      font-weight: 700;
      color: #1c1917;
    }
    .print-btn {
      position: fixed;
      top: 18px;
      right: 18px;
      background: #d97706;
      color: #fff;
      border: none;
      padding: 10px 18px;
      border-radius: 8px;
      font-weight: 700;
      cursor: pointer;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .print-btn { display: none; }
      .cert { box-shadow: none; }
    }
  </style>
</head>
<body>
  <button class="print-btn" onclick="window.print()">Imprimir / Guardar PDF</button>
  <div class="cert">
    <div class="brand">AgendaStyle Venezuela • Certificación Académica</div>
    <h1>Constancia de Participación</h1>
    <div class="subtitle">Otorgada a través de la Red Nacional de Peluquería y Barbería</div>
    <div class="student">${studentName}</div>
    <p class="body-text">
      Por haber completado satisfactoriamente la formación <span class="course-title">“${course.title}”</span>
      (${course.category}), impartida por <strong>${course.academyName}</strong> en ${course.city}, Estado ${course.state},
      con una duración de <strong>${course.hours}</strong> (${course.duration}).
    </p>
    <div class="meta">
      <div style="text-align:left">
        <div><strong>Fecha de culminación:</strong> ${new Date(course.completedDate + 'T12:00:00').toLocaleDateString('es-VE', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
        <div><strong>Código de verificación:</strong> ${course.certificateCode}</div>
      </div>
      <div class="sig">
        <div class="sig-line">${course.academyName}</div>
        <div>Dirección Académica</div>
      </div>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');
  if (!win) {
    const a = document.createElement('a');
    a.href = url;
    a.download = `constancia-${course.certificateCode}.html`;
    a.click();
  }
}
