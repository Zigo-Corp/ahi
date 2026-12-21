import { useState } from 'react';
import type { FormEvent } from 'react';
import { Camera, Plus, Trash2, X } from 'lucide-react';
import { useAuth } from '@hooks/useAuth';
import { fetchLinkImage, uploadWishImage } from '@services/wishImage';
import Button from '@components/Button';
import {
  OCCASIONS,
  PRIORITIES,
  PRIVACY_LEVELS,
  WISH_CATEGORIES,
  WISH_LEVELS,
  createId,
  isValidHttpUrl,
} from '@services/wishlist';
import type {
  Occasion,
  Priority,
  Privacy,
  WishLevel,
  Wishlist,
  WishlistInput,
} from '@services/wishlist';

interface WishDraft {
  id: string;
  title: string;
  note: string;
  why: string;
  estimatedPrice: string;
  category: string;
  level: WishLevel;
  link: string;
  imageUrl: string;
  imageFile: File | null;
  imagePreview: string;
  priority: Priority;
}

interface WishlistFormProps {
  initial?: Wishlist | null;
  submitLabel: string;
  onSubmit: (input: WishlistInput) => void;
  onCancel?: () => void;
}

const inputClasses =
  'w-full rounded-control border border-navy/20 bg-white px-4 py-3 text-base text-navy placeholder:text-navy/50 focus:border-lavender';
const labelClasses = 'mb-1.5 block text-sm font-bold text-navy';
const errorClasses = 'mt-1.5 text-sm font-semibold text-wine';

function emptyWish(): WishDraft {
  return {
    id: createId(), title: '', note: '', why: '', estimatedPrice: '',
    category: '', level: 'regalos', link: '', imageUrl: '', imageFile: null, imagePreview: '', priority: 'media',
  };
}

export default function WishlistForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: WishlistFormProps) {
  const [recipientName, setRecipientName] = useState(
    initial?.recipientName ?? ''
  );
  const [occasion, setOccasion] = useState<Occasion>(
    initial?.occasion ?? 'cumpleanos'
  );
  const [eventDate, setEventDate] = useState(initial?.eventDate ?? '');
  const [privacy, setPrivacy] = useState<Privacy>(initial?.privacy ?? 'link');
  const [wishes, setWishes] = useState<WishDraft[]>(
    initial?.wishes.map((wish) => ({
      id: wish.id,
      title: wish.title,
      note: wish.note ?? '',
      why: wish.why ?? '',
      estimatedPrice: wish.estimatedPrice ? String(wish.estimatedPrice) : '',
      category: wish.category ?? '',
      level: wish.level,
      link: wish.link ?? '',
      imageUrl: wish.imageUrl ?? '',
      imageFile: null,
      imagePreview: wish.imageUrl ?? '',
      priority: wish.priority,
    })) ?? [emptyWish()]
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [imageNotice, setImageNotice] = useState<string | null>(null);
  const { user } = useAuth();

  function updateWish(id: string, patch: Partial<WishDraft>) {
    setWishes((current) =>
      current.map((wish) => (wish.id === id ? { ...wish, ...patch } : wish))
    );
  }

  function handleImageFile(wish: WishDraft, file: File | null) {
    if (!file) return;
    updateWish(wish.id, {
      imageFile: file,
      imagePreview: URL.createObjectURL(file),
    });
  }

  async function handleLinkBlur(wish: WishDraft) {
    if (wish.imageUrl.trim() || wish.imageFile || !wish.link.trim()) return;
    const image = await fetchLinkImage(wish.link);
    if (image) {
      setWishes((current) =>
        current.map((item) =>
          item.id === wish.id && !item.imageUrl && !item.imageFile
            ? { ...item, imageUrl: image, imagePreview: image }
            : item
        )
      );
      setImageNotice('Encontramos la foto del producto en tu enlace. Puedes cambiarla o quitarla.');
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!recipientName.trim()) {
      nextErrors.recipientName =
        'Escribe el nombre de la persona que va a recibir los regalos.';
    }
    wishes.forEach((wish, index) => {
      if (!wish.title.trim()) {
        nextErrors[`wish-${wish.id}-title`] =
          `La ilusión ${index + 1} necesita un título.`;
      }
      if (wish.estimatedPrice.trim() &&
          !(Number(wish.estimatedPrice) > 0)) {
        nextErrors[`wish-${wish.id}-price`] =
          'El precio estimado debe ser un número mayor que cero.';
      }
      if (wish.imageUrl.trim() && !isValidHttpUrl(wish.imageUrl.trim()) &&
          !wish.imageUrl.trim().startsWith('data:image/')) {
        nextErrors[`wish-${wish.id}-image`] =
          'Esa dirección de imagen no parece válida. Debe empezar con https://.';
      }
      if (wish.link.trim() && !isValidHttpUrl(wish.link.trim())) {
        nextErrors[`wish-${wish.id}-link`] =
          'Ese enlace no parece válido. Debe empezar con http:// o https://.';
      }
    });

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      document
        .querySelector<HTMLElement>('[aria-invalid="true"]')
        ?.focus();
      return;
    }

    setSaving(true);
    setImageNotice(null);
    const imageUrls: Record<string, string> = {};
    try {
      for (const wish of wishes) {
        imageUrls[wish.id] = wish.imageFile
          ? await uploadWishImage(user?.id ?? null, wish.imageFile)
          : wish.imageUrl.trim();
      }
    } catch (err) {
      setErrors({
        form: err instanceof Error ? err.message : 'No pudimos subir la foto.',
      });
      setSaving(false);
      return;
    }
    setSaving(false);

    onSubmit({
      recipientName,
      occasion,
      eventDate: eventDate || undefined,
      privacy,
      wishes: wishes.map((wish) => ({
        id: wish.id,
        title: wish.title,
        note: wish.note,
        why: wish.why,
        estimatedPrice: wish.estimatedPrice.trim()
          ? Number(wish.estimatedPrice)
          : undefined,
        category: wish.category || undefined,
        level: wish.level,
        link: wish.link,
        imageUrl: imageUrls[wish.id] || undefined,
        priority: wish.priority,
      })),
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-5">
        <legend className="mb-1 text-lg font-bold text-navy">
          ¿Para quién es la lista?
        </legend>

        <div>
          <label htmlFor="recipient-name" className={labelClasses}>
            Nombre de quien recibe
          </label>
          <input
            id="recipient-name"
            className={inputClasses}
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            placeholder="Ej. Xio, mamá, Carlos…"
            autoComplete="off"
            maxLength={80}
            aria-invalid={Boolean(errors.recipientName)}
            aria-describedby={
              errors.recipientName ? 'recipient-name-error' : undefined
            }
          />
          {errors.recipientName && (
            <p id="recipient-name-error" className={errorClasses}>
              {errors.recipientName}
            </p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="occasion" className={labelClasses}>
              Ocasión
            </label>
            <select
              id="occasion"
              className={inputClasses}
              value={occasion}
              onChange={(e) => setOccasion(e.target.value as Occasion)}
            >
              {OCCASIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="event-date" className={labelClasses}>
              Fecha <span className="font-semibold text-navy/70">(opcional)</span>
            </label>
            <input
              id="event-date"
              type="date"
              className={inputClasses}
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="privacy" className={labelClasses}>
            Privacidad de tu lista
          </label>
          <select
            id="privacy"
            className={inputClasses}
            value={privacy}
            onChange={(e) => setPrivacy(e.target.value as Privacy)}
            aria-describedby="privacy-hint"
          >
            {PRIVACY_LEVELS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <p id="privacy-hint" className="mt-1.5 text-sm text-plum/70">
            {PRIVACY_LEVELS.find((o) => o.value === privacy)?.hint}
          </p>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="mb-1 text-lg font-bold text-navy">
          Tus ilusiones
        </legend>
        <p className="-mt-3 text-sm text-navy/70">
          Agrega lo que te gustaría recibir y por qué te emociona.
          Clasifica cada ilusión: Detalles, Regalos, Premium o Sueños.
        </p>

        {wishes.map((wish, index) => (
          <div
            key={wish.id}
            className="rounded-card border border-gray-light bg-white p-5 shadow-card"
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <h3 className="font-extrabold text-navy">Ilusión {index + 1}</h3>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={wishes.length === 1}
                onClick={() =>
                  setWishes((current) =>
                    current.filter((item) => item.id !== wish.id)
                  )
                }
                aria-label={`Quitar ilusión ${index + 1}`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Quitar
              </Button>
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <label
                  htmlFor={`wish-title-${wish.id}`}
                  className={labelClasses}
                >
                  ¿Qué desea?
                </label>
                <input
                  id={`wish-title-${wish.id}`}
                  className={inputClasses}
                  value={wish.title}
                  onChange={(e) =>
                    updateWish(wish.id, { title: e.target.value })
                  }
                  placeholder="Ej. Audífonos inalámbricos"
                  maxLength={120}
                  aria-invalid={Boolean(errors[`wish-${wish.id}-title`])}
                  aria-describedby={
                    errors[`wish-${wish.id}-title`]
                      ? `wish-title-${wish.id}-error`
                      : undefined
                  }
                />
                {errors[`wish-${wish.id}-title`] && (
                  <p
                    id={`wish-title-${wish.id}-error`}
                    className={errorClasses}
                  >
                    {errors[`wish-${wish.id}-title`]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor={`wish-note-${wish.id}`}
                  className={labelClasses}
                >
                  Descripción: talla, color o detalle{' '}
                  <span className="font-semibold text-navy/70">
                    (opcional)
                  </span>
                </label>
                <input
                  id={`wish-note-${wish.id}`}
                  className={inputClasses}
                  value={wish.note}
                  onChange={(e) =>
                    updateWish(wish.id, { note: e.target.value })
                  }
                  placeholder="Ej. Color negro, talla M"
                  maxLength={240}
                />
              </div>


              <div>
                <label htmlFor={`wish-why-${wish.id}`} className={labelClasses}>
                  ¿Por qué lo quieres?{' '}
                  <span className="font-semibold text-plum/60">(opcional)</span>
                </label>
                <textarea
                  id={`wish-why-${wish.id}`}
                  className={inputClasses}
                  value={wish.why}
                  onChange={(e) => updateWish(wish.id, { why: e.target.value })}
                  placeholder="Ej. Porque quiero aprender a cocinar para mi familia"
                  maxLength={400}
                  rows={2}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor={`wish-level-${wish.id}`} className={labelClasses}>
                    Nivel
                  </label>
                  <select
                    id={`wish-level-${wish.id}`}
                    className={inputClasses}
                    value={wish.level}
                    onChange={(e) => updateWish(wish.id, { level: e.target.value as WishLevel })}
                  >
                    {WISH_LEVELS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`wish-category-${wish.id}`} className={labelClasses}>
                    Categoría
                  </label>
                  <select
                    id={`wish-category-${wish.id}`}
                    className={inputClasses}
                    value={wish.category}
                    onChange={(e) => updateWish(wish.id, { category: e.target.value })}
                  >
                    <option value="">Sin categoría</option>
                    {WISH_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`wish-price-${wish.id}`} className={labelClasses}>
                    Precio aprox. MXN{' '}
                    <span className="font-semibold text-plum/60">(opcional)</span>
                  </label>
                  <input
                    id={`wish-price-${wish.id}`}
                    type="number"
                    inputMode="decimal"
                    min="1"
                    className={inputClasses}
                    value={wish.estimatedPrice}
                    onChange={(e) => updateWish(wish.id, { estimatedPrice: e.target.value })}
                    placeholder="Ej. 899"
                    aria-invalid={Boolean(errors[`wish-${wish.id}-price`])}
                  />
                  {errors[`wish-${wish.id}-price`] && (
                    <p className={errorClasses}>{errors[`wish-${wish.id}-price`]}</p>
                  )}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`wish-link-${wish.id}`}
                    className={labelClasses}
                  >
                    Enlace a la tienda{' '}
                    <span className="font-semibold text-navy/70">
                      (opcional)
                    </span>
                  </label>
                  <input
                    id={`wish-link-${wish.id}`}
                    type="url"
                    inputMode="url"
                    className={inputClasses}
                    value={wish.link}
                    onChange={(e) =>
                      updateWish(wish.id, { link: e.target.value })
                    }
                    onBlur={() => void handleLinkBlur(wish)}
                    placeholder="https://…"
                    aria-invalid={Boolean(errors[`wish-${wish.id}-link`])}
                    aria-describedby={
                      errors[`wish-${wish.id}-link`]
                        ? `wish-link-${wish.id}-error`
                        : undefined
                    }
                  />
                  {errors[`wish-${wish.id}-link`] && (
                    <p
                      id={`wish-link-${wish.id}-error`}
                      className={errorClasses}
                    >
                      {errors[`wish-${wish.id}-link`]}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`wish-priority-${wish.id}`}
                    className={labelClasses}
                  >
                    ¿Cuánto lo desea?
                  </label>
                  <select
                    id={`wish-priority-${wish.id}`}
                    className={inputClasses}
                    value={wish.priority}
                    onChange={(e) =>
                      updateWish(wish.id, {
                        priority: e.target.value as Priority,
                      })
                    }
                  >
                    {PRIORITIES.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <span className={labelClasses}>
                  Foto de la ilusión{' '}
                  <span className="font-semibold text-navy/70">(opcional)</span>
                </span>
                {wish.imagePreview ? (
                  <div className="relative">
                    <img
                      src={wish.imagePreview}
                      alt={`Foto de ${wish.title || 'la ilusión'}`}
                      className="h-44 w-full rounded-control object-cover"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="absolute right-2 top-2 bg-white"
                      onClick={() =>
                        updateWish(wish.id, {
                          imageUrl: '',
                          imageFile: null,
                          imagePreview: '',
                        })
                      }
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                      Quitar foto
                    </Button>
                  </div>
                ) : (
                  <label
                    htmlFor={`wish-image-file-${wish.id}`}
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-control border-2 border-dashed border-lavender/40 bg-cream px-4 py-5 font-bold text-lavender"
                  >
                    <Camera className="h-5 w-5" aria-hidden="true" />
                    Subir foto desde tu teléfono
                  </label>
                )}
                <input
                  id={`wish-image-file-${wish.id}`}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) =>
                    handleImageFile(wish, e.target.files?.[0] ?? null)
                  }
                />
                <label
                  htmlFor={`wish-image-url-${wish.id}`}
                  className={`${labelClasses} mt-3`}
                >
                  O pega la dirección de una imagen
                </label>
                <input
                  id={`wish-image-url-${wish.id}`}
                  type="url"
                  inputMode="url"
                  className={inputClasses}
                  value={wish.imageUrl.startsWith('data:') ? '' : wish.imageUrl}
                  onChange={(e) =>
                    updateWish(wish.id, {
                      imageUrl: e.target.value,
                      imageFile: null,
                      imagePreview: e.target.value.trim(),
                    })
                  }
                  placeholder="https://…/foto.jpg"
                  aria-invalid={Boolean(errors[`wish-${wish.id}-image`])}
                />
                <p className="mt-1.5 text-sm text-plum/70">
                  Si pegas el enlace de la tienda, intentamos traer la foto
                  del producto automáticamente.
                </p>
                {errors[`wish-${wish.id}-image`] && (
                  <p className={errorClasses}>{errors[`wish-${wish.id}-image`]}</p>
                )}
              </div>
            </div>
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          className="self-start"
          onClick={() => setWishes((current) => [...current, emptyWish()])}
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          Agregar otra ilusión
        </Button>
      </fieldset>

      {imageNotice && (
        <p aria-live="polite" className="rounded-control bg-success/10 px-4 py-3 text-sm font-semibold text-navy">
          {imageNotice}
        </p>
      )}
      {errors.form && (
        <p role="alert" className="rounded-control bg-wine/10 px-4 py-3 text-sm font-semibold text-wine">
          {errors.form}
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" size="lg" className="sm:flex-1" disabled={saving}>
          {saving ? 'Subiendo foto…' : submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" size="lg" onClick={onCancel}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}
