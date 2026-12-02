export interface StateCities {
  state: string;
  cities: string[];
}

export const VENEZUELA_STATES: StateCities[] = [
  { state: 'Distrito Capital', cities: ['Caracas'] },
  { state: 'Miranda', cities: ['Caracas (Chacao / Baruta / Sucre)', 'Los Teques', 'Guarenas', 'Guatire'] },
  { state: 'Carabobo', cities: ['Valencia', 'Naguanagua', 'San Diego', 'Puerto Cabello'] },
  { state: 'Zulia', cities: ['Maracaibo', 'San Francisco', 'Cabimas', 'Ciudad Ojeda'] },
  { state: 'Lara', cities: ['Barquisimeto', 'Cabudare', 'Carora'] },
  { state: 'Aragua', cities: ['Maracay', 'Turmero', 'La Victoria', 'Cagua'] },
  { state: 'Anzoátegui', cities: ['Puerto La Cruz', 'Lechería', 'Barcelona', 'El Tigre'] },
  { state: 'Nueva Esparta', cities: ['Porlamar (Margarita)', 'Pampatar', 'Juan Griego'] },
  { state: 'Mérida', cities: ['Mérida', 'El Vigía', 'Ejido'] },
  { state: 'Táchira', cities: ['San Cristóbal', 'Táriba', 'Rubio'] },
  { state: 'Bolívar', cities: ['Puerto Ordaz', 'San Félix', 'Ciudad Bolívar'] },
  { state: 'Monagas', cities: ['Maturín'] },
  { state: 'Sucre', cities: ['Cumaná', 'Carúpano'] },
  { state: 'Falcón', cities: ['Punto Fijo', 'Coro'] },
  { state: 'Portuguesa', cities: ['Acarigua', 'Araure', 'Guanare'] },
  { state: 'Barinas', cities: ['Barinas'] },
  { state: 'La Guaira', cities: ['La Guaira', 'Maiquetía', 'Macuto'] },
];

export const VALID_VE_PREFIXES = ['0412', '0414', '0424', '0416', '0426'];

/**
 * Validates a Venezuelan mobile phone number with carriers 0412, 0414, 0424, 0416, 0426.
 * Accepts formats like "04141234567", "0414-1234567", "+58 414 1234567", "584141234567".
 */
export function validateVenezuelanPhone(input: string): {
  valid: boolean;
  normalizedWa: string; // e.g. 584141234567
  formatted: string;    // e.g. +58 414-1234567
  error?: string;
} {
  const digits = input.replace(/\D/g, '');
  let local10 = '';

  if (digits.startsWith('58') && digits.length === 12) {
    local10 = '0' + digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    local10 = digits;
  } else if (!digits.startsWith('0') && digits.length === 10) {
    local10 = '0' + digits;
  } else {
    return {
      valid: false,
      normalizedWa: '',
      formatted: input,
      error: 'Ingresa un número venezolano válido de 11 dígitos (ej. 0414-1234567).',
    };
  }

  const prefix = local10.slice(0, 4);
  if (!VALID_VE_PREFIXES.includes(prefix)) {
    return {
      valid: false,
      normalizedWa: '',
      formatted: input,
      error: `Operadora no válida (${prefix}). Usa 0412, 0414, 0424, 0416 o 0426.`,
    };
  }

  const subscriber = local10.slice(4);
  return {
    valid: true,
    normalizedWa: `58${local10.slice(1)}`,
    formatted: `+58 ${local10.slice(1, 4)}-${subscriber}`,
  };
}

/**
 * Builds a WhatsApp deep link (https://wa.me/58...) with prefilled message.
 */
export function buildWhatsAppUrl(phoneInput: string, message: string): string {
  const parsed = validateVenezuelanPhone(phoneInput);
  const target = parsed.valid ? parsed.normalizedWa : '584140000000';
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}
