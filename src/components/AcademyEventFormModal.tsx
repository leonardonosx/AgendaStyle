import React, { useState } from 'react';
import { ImagePlus, Star, Trash2, Upload, X } from 'lucide-react';
import { BeautyEvent, EventCategory } from '../types';
import { VENEZUELA_STATES, validateVenezuelanPhone } from '../data/venezuela';

interface AcademyEventFormModalProps {
  initialEvent?: BeautyEvent | null;
  academyId: string;
  academyName: string;
  defaultPhone: string;
  onClose: () => void;
  onSubmit: (
    data: Omit<BeautyEvent, 'id' | 'createdAt' | 'enrolledCount' | 'presaleUsed'>
  ) => void;
}

const SAMPLE_FLYERS = [
  'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=80',
];

export const AcademyEventFormModal: React.FC<AcademyEventFormModalProps> = ({
  initialEvent,
  academyId,
  academyName,
  defaultPhone,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState(initialEvent?.title ?? '');
  const [speakers, setSpeakers] = useState(initialEvent?.speakers ?? '');
  const [description, setDescription] = useState(initialEvent?.description ?? '');
  const [category, setCategory] = useState<EventCategory>(
    initialEvent?.category ?? 'Masterclass'
  );
  const [stateName, setStateName] = useState(
    initialEvent?.state ?? VENEZUELA_STATES[0].state
  );
  const availableCities =
    VENEZUELA_STATES.find((s) => s.state === stateName)?.cities ?? [];
  const [city, setCity] = useState(
    initialEvent?.city ?? availableCities[0] ?? 'Caracas'
  );
  const [address, setAddress] = useState(initialEvent?.address ?? '');
  const [startDate, setStartDate] = useState(
    initialEvent?.startDate ?? '2026-12-28T09:00'
  );
  const [duration, setDuration] = useState(initialEvent?.duration ?? '1 día (8 horas)');
  const [images, setImages] = useState<string[]>(
    initialEvent?.images ?? [SAMPLE_FLYERS[0]]
  );
  const [coverIndex, setCoverIndex] = useState<number>(initialEvent?.coverIndex ?? 0);
  const [maxCapacity, setMaxCapacity] = useState<number>(
    initialEvent?.maxCapacity ?? 25
  );
  const [presaleTotal, setPresaleTotal] = useState<number>(
    initialEvent?.presaleTotal ?? 10
  );
  const [priceRegularUsd, setPriceRegularUsd] = useState<number>(
    initialEvent?.priceRegularUsd ?? 60
  );
  const [pricePresaleUsd, setPricePresaleUsd] = useState<number>(
    initialEvent?.pricePresaleUsd ?? 45
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    initialEvent?.whatsappNumber ?? defaultPhone
  );
  const [whatsappMessage, setWhatsappMessage] = useState(
    initialEvent?.whatsappMessage ??
      '¡Hola! Quiero información e inscribirme en este evento.'
  );
  const [allowInAppEnrollment, setAllowInAppEnrollment] = useState(
    initialEvent?.allowInAppEnrollment ?? true
  );
  const [allowWhatsappRedirect, setAllowWhatsappRedirect] = useState(
    initialEvent?.allowWhatsappRedirect ?? true
  );
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleStateChange = (newState: string) => {
    setStateName(newState);
    const firstCity =
      VENEZUELA_STATES.find((s) => s.state === newState)?.cities[0] ?? '';
    setCity(firstCity);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImages((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (coverIndex >= next.length) {
        setCoverIndex(Math.max(0, next.length - 1));
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !description.trim() || !address.trim()) {
      setError('Completa el título, descripción y dirección exacta del evento.');
      return;
    }

    const phoneCheck = validateVenezuelanPhone(whatsappNumber);
    if (!phoneCheck.valid) {
      setError(phoneCheck.error ?? 'Número de WhatsApp inválido.');
      return;
    }

    if (presaleTotal > maxCapacity) {
      setError('Las entradas en preventa no pueden superar el aforo máximo.');
      return;
    }

    if (!allowInAppEnrollment && !allowWhatsappRedirect) {
      setError('Habilita al menos una opción de inscripción (App o WhatsApp).');
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      speakers: speakers.trim() || academyName,
      category,
      academyId,
      academyName,
      academyVerified: true,
      state: stateName,
      city,
      address: address.trim(),
      startDate,
      duration: duration.trim(),
      images: images.length ? images : [SAMPLE_FLYERS[0]],
      coverIndex: Math.min(coverIndex, Math.max(0, images.length - 1)),
      maxCapacity: Math.max(1, Number(maxCapacity)),
      presaleTotal: Math.max(0, Number(presaleTotal)),
      priceRegularUsd: Math.max(0, Number(priceRegularUsd)),
      pricePresaleUsd: Math.max(0, Number(pricePresaleUsd)),
      whatsappNumber: phoneCheck.formatted,
      whatsappMessage:
        whatsappMessage.trim() ||
        `Hola, me interesa el evento "${title.trim()}".`,
      allowInAppEnrollment,
      allowWhatsappRedirect,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#181818] text-stone-900 dark:text-stone-100 shadow-2xl border border-stone-200 dark:border-stone-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-white/95 dark:bg-[#181818]/95 backdrop-blur border-b border-stone-200 dark:border-stone-800">
          <div>
            <h2 className="text-lg font-extrabold">
              {initialEvent ? 'Editar Evento' : 'Publicar Nuevo Evento'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {academyName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-500 text-xs font-bold">
              {error}
            </div>
          )}

          {/* Title & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">Título del Evento *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Masterclass Fade 3D & Colorimetría"
                className="w-full px-3 py-2.5 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Tipo *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
              >
                <option value="Masterclass">Masterclass</option>
                <option value="Curso">Curso</option>
                <option value="Evento">Evento</option>
                <option value="Formación">Formación</option>
              </select>
            </div>
          </div>

          {/* Speakers & Description */}
          <div>
            <label className="block text-xs font-bold mb-1">Ponentes / Instructores</label>
            <input
              type="text"
              value={speakers}
              onChange={(e) => setSpeakers(e.target.value)}
              placeholder="Ej. Master Barber Diego Rivas"
              className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">
              Descripción y Temario Detallado *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe los módulos, materiales incluidos, certificación..."
              className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
            />
          </div>

          {/* Location in Venezuela */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Estado (Venezuela) *</label>
              <select
                value={stateName}
                onChange={(e) => handleStateChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
              >
                {VENEZUELA_STATES.map((s) => (
                  <option key={s.state} value={s.state}>
                    {s.state}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Ciudad *</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
              >
                {availableCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Dirección Exacta *</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Ej. Av. Francisco de Miranda, Torre Cristal, Piso 4, Chacao"
              className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
            />
          </div>

          {/* Date & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Fecha y Hora de Inicio *</label>
              <input
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Duración *</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="Ej. 1 día (8 horas) / 4 semanas"
                className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
              />
            </div>
          </div>

          {/* Photo Gallery */}
          <div className="p-3.5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/50 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold flex items-center gap-1.5">
                <ImagePlus className="w-4 h-4 text-[#BFA66B]" />
                Galería de Fotos y Portada
              </label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#BFA66B] text-[#111111] text-xs font-bold cursor-pointer hover:bg-amber-400">
                <Upload className="w-3.5 h-3.5" />
                Subir fotos
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="O pega URL de imagen (https://...)"
                className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-[#181818] border border-stone-200 dark:border-stone-800 text-xs outline-none"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-3 py-1.5 rounded-lg bg-stone-200 dark:bg-stone-800 text-xs font-bold"
              >
                Agregar
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className={`relative rounded-xl overflow-hidden h-20 border-2 ${
                    idx === coverIndex
                      ? 'border-[#BFA66B]'
                      : 'border-transparent'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setCoverIndex(idx)}
                    className={`absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold flex items-center gap-0.5 ${
                      idx === coverIndex
                        ? 'bg-[#BFA66B] text-[#111111]'
                        : 'bg-black/70 text-white'
                    }`}
                  >
                    <Star className="w-2.5 h-2.5" />
                    {idx === coverIndex ? 'Portada' : 'Elegir'}
                  </button>
                  {images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white hover:bg-red-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Capacity, Presale & Pricing */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Aforo Máximo</label>
              <input
                type="number"
                min={1}
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Cupos Preventa</label>
              <input
                type="number"
                min={0}
                value={presaleTotal}
                onChange={(e) => setPresaleTotal(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Precio Preventa $</label>
              <input
                type="number"
                min={0}
                value={pricePresaleUsd}
                onChange={(e) => setPricePresaleUsd(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Precio Regular $</label>
              <input
                type="number"
                min={0}
                value={priceRegularUsd}
                onChange={(e) => setPriceRegularUsd(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
              />
            </div>
          </div>

          {/* WhatsApp Contact & Enrollment Toggles */}
          <div className="p-3.5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/50 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">
                  WhatsApp (+58 / 0412-0414-0424-0416-0426) *
                </label>
                <input
                  type="tel"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="0414-1234567"
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#181818] border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  Mensaje Prellenado de WhatsApp
                </label>
                <input
                  type="text"
                  value={whatsappMessage}
                  onChange={(e) => setWhatsappMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#181818] border border-stone-200 dark:border-stone-800 text-sm outline-none focus:border-[#BFA66B]"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowInAppEnrollment}
                  onChange={(e) => setAllowInAppEnrollment(e.target.checked)}
                  className="accent-[#BFA66B] w-4 h-4"
                />
                Habilitar inscripción directa en la app (descuenta cupos)
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowWhatsappRedirect}
                  onChange={(e) => setAllowWhatsappRedirect(e.target.checked)}
                  className="accent-[#BFA66B] w-4 h-4"
                />
                Mostrar botón directo a WhatsApp
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#BFA66B] hover:bg-[#cbb37a] text-[#111111] text-xs font-extrabold shadow-lg shadow-amber-500/20"
            >
              {initialEvent ? 'Guardar Cambios' : 'Publicar Evento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
