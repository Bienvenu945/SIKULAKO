import React, {useRef, useState} from 'react';
import {Trash2, Upload} from 'lucide-react';
import {OfficialCoverArt} from '../components/OfficialCoverArt';
import {SUPPORTED_LANGUAGES, type TranslationDict} from '../i18n/translations';
import type {EventRecord, Language} from '../types/siku';
import {
  COMMON_TIMEZONES,
  generateSecureToken,
  isValidCalendarDate,
  slugifyName,
} from '../utils/dateCountdown';
import {processUploadedImage} from '../utils/imageProcessor';

interface EventFormViewProps {
  t: TranslationDict;
  mode: 'create' | 'edit';
  initialEvent?: EventRecord;
  canDelete: boolean;
  onSave: (event: EventRecord, setActive: boolean) => Promise<void>;
  onDelete?: (eventId: string) => Promise<void>;
  onCancel: () => void;
}

export const EventFormView: React.FC<EventFormViewProps> = ({
  t,
  mode,
  initialEvent,
  canDelete,
  onSave,
  onDelete,
  onCancel,
}) => {
  const isEdit = mode === 'edit' && Boolean(initialEvent);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState(isEdit ? initialEvent!.fullName : '');
  const [eventTitle, setEventTitle] = useState(
    isEdit
      ? initialEvent!.eventTitle
      : t.create.eventTitlePlaceholder.replace(/^Ex\.\s*|^e\.g\.\s*|^Mfano:\s*/i, ''),
  );
  const [eventDay, setEventDay] = useState<number>(isEdit ? initialEvent!.eventDay : 15);
  const [eventMonth, setEventMonth] = useState<number>(isEdit ? initialEvent!.eventMonth : 6);
  const [birthYear, setBirthYear] = useState<string>(
    isEdit && initialEvent!.birthYear ? String(initialEvent!.birthYear) : '',
  );
  const [personalMessage, setPersonalMessage] = useState(
    isEdit ? initialEvent!.personalMessage : '',
  );
  const [language, setLanguage] = useState<Language>(isEdit ? initialEvent!.language : 'fr');
  const [timezone, setTimezone] = useState<string>(
    isEdit ? initialEvent!.timezone : 'Africa/Lubumbashi',
  );
  const [profilePhotoDataUrl, setProfilePhotoDataUrl] = useState<string | undefined>(
    isEdit ? initialEvent!.profilePhotoDataUrl : undefined,
  );
  const [coverMode, setCoverMode] = useState<'official' | 'custom'>(
    isEdit ? initialEvent!.coverMode : 'official',
  );
  const [customCoverDataUrl, setCustomCoverDataUrl] = useState<string | undefined>(
    isEdit ? initialEvent!.customCoverDataUrl : undefined,
  );
  const [setAsActive, setSetAsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const previewSlug = slugifyName(fullName || 'mon-evenement');

  const handleImagePick = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'avatar' | 'cover',
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const processed = await processUploadedImage(
        file,
        target === 'avatar' ? 600 : 1600,
        target === 'avatar' ? 240 : 480,
      );
      if (target === 'avatar') {
        setProfilePhotoDataUrl(processed.dataUrl);
      } else {
        setCustomCoverDataUrl(processed.dataUrl);
        setCoverMode('custom');
      }
      setError(null);
    } catch {
      setError(t.memories.invalidFileType);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName.trim()) {
      setError(t.create.validationNameRequired);
      return;
    }
    const parsedYear = birthYear.trim() ? Number(birthYear.trim()) : null;
    if (
      parsedYear !== null &&
      (Number.isNaN(parsedYear) || parsedYear < 1900 || parsedYear > 2100)
    ) {
      setError(t.create.validationDateInvalid);
      return;
    }
    if (!isValidCalendarDate(eventDay, eventMonth, parsedYear)) {
      setError(t.create.validationDateInvalid);
      return;
    }

    setSubmitting(true);
    const nowIso = new Date().toISOString();
    const record: EventRecord = isEdit
      ? {
          ...initialEvent!,
          slug: slugifyName(fullName.trim()),
          fullName: fullName.trim(),
          eventTitle: eventTitle.trim() || 'Anniversaire',
          eventDay,
          eventMonth,
          birthYear: parsedYear,
          personalMessage: personalMessage.trim(),
          language,
          timezone,
          profilePhotoDataUrl,
          coverMode: coverMode === 'custom' && customCoverDataUrl ? 'custom' : 'official',
          customCoverDataUrl,
          updatedAt: nowIso,
        }
      : {
          id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          slug: slugifyName(fullName.trim()),
          fullName: fullName.trim(),
          eventTitle: eventTitle.trim() || 'Anniversaire',
          eventDay,
          eventMonth,
          birthYear: parsedYear,
          personalMessage: personalMessage.trim(),
          language,
          timezone,
          profilePhotoDataUrl,
          coverMode: coverMode === 'custom' && customCoverDataUrl ? 'custom' : 'official',
          customCoverDataUrl,
          share: {
            enabled: true,
            token: generateSecureToken(18),
            viewOnly: true,
            allowDownload: false,
            revokedTokens: [],
            updatedAt: nowIso,
          },
          reminders: {
            enabled: true,
            days7: true,
            days3: true,
            days1: true,
            dayOf: true,
          },
          isDemo: false,
          createdAt: nowIso,
          updatedAt: nowIso,
        };

    await onSave(record, setAsActive);
    setSubmitting(false);
  };

  const timezoneOptions = COMMON_TIMEZONES.includes(timezone)
    ? COMMON_TIMEZONES
    : [timezone, ...COMMON_TIMEZONES];

  return (
    <div className="siku-enter space-y-8">
      <header className="space-y-2">
        <h1 className="sl-h1 text-[var(--sl-text)]">
          {isEdit ? t.create.editTitle : t.create.title}
        </h1>
        <p className="max-w-xl text-sm text-[var(--sl-text-muted)]">{t.create.subtitle}</p>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/40 bg-amber-500/12 px-4 py-3 text-sm text-[var(--sl-text)]"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="siku-surface space-y-6 rounded-3xl p-6 lg:col-span-7 md:p-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs text-[var(--sl-text-muted)]">{t.create.fullName} *</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t.create.fullNamePlaceholder}
                required
                className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
              />
              <span className="font-mono-num block text-xs text-[var(--sl-text-muted)]">
                {t.create.slugPreview}: /{previewSlug}
              </span>
            </label>

            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs text-[var(--sl-text-muted)]">{t.create.eventTitle}</span>
              <input
                type="text"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder={t.create.eventTitlePlaceholder}
                className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-[var(--sl-text-muted)]">{t.create.day}</span>
              <select
                value={eventDay}
                onChange={(e) => setEventDay(Number(e.target.value))}
                className="siku-input font-mono-num min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
              >
                {Array.from({length: 31}, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-[var(--sl-text-muted)]">{t.create.month}</span>
              <select
                value={eventMonth}
                onChange={(e) => setEventMonth(Number(e.target.value))}
                className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
              >
                {t.months.map((mName, idx) => (
                  <option key={mName} value={idx + 1}>
                    {mName}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-[var(--sl-text-muted)]">
                {t.create.birthYear} ({t.common.optional})
              </span>
              <input
                type="number"
                min={1900}
                max={2100}
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                placeholder={t.create.birthYearPlaceholder}
                className="siku-input font-mono-num min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-[var(--sl-text-muted)]">{t.create.language}</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.regionHint})
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs text-[var(--sl-text-muted)]">{t.create.timezone}</span>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="siku-input font-mono-num min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
              >
                {timezoneOptions.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs text-[var(--sl-text-muted)]">
                {t.create.personalMessage}
              </span>
              <textarea
                value={personalMessage}
                onChange={(e) => setPersonalMessage(e.target.value)}
                rows={3}
                placeholder={t.create.personalMessagePlaceholder}
                className="siku-input w-full rounded-xl px-4 py-2.5 text-sm leading-relaxed"
              />
            </label>
          </div>

          {!isEdit && (
            <label className="flex min-h-[40px] cursor-pointer items-center gap-3 pt-1">
              <input
                type="checkbox"
                checked={setAsActive}
                onChange={(e) => setSetAsActive(e.target.checked)}
                className="h-4 w-4 accent-[var(--sl-accent)]"
              />
              <span className="text-sm text-[var(--sl-text)]">{t.create.setAsActive}</span>
            </label>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--sl-border)] pt-5">
            {isEdit && canDelete && onDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-red-500/35 px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
                <span>{t.create.deleteEvent}</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="siku-btn-secondary min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="siku-btn-primary min-h-[44px] rounded-xl px-6 py-2 text-sm font-semibold disabled:opacity-60"
              >
                {isEdit ? t.create.submitSave : t.create.submitCreate}
              </button>
            </div>
          </div>
        </div>

        <aside className="space-y-6 lg:col-span-5">
          <div className="siku-surface space-y-4 rounded-3xl p-6">
            <h2 className="sl-h3 text-[var(--sl-text)]">
              {t.create.profilePhoto}{' '}
              <span className="font-sans text-xs font-normal text-[var(--sl-text-muted)]">
                ({t.common.optional})
              </span>
            </h2>
            <div className="flex items-center gap-4">
              {profilePhotoDataUrl ? (
                <img
                  src={profilePhotoDataUrl}
                  alt={fullName || 'Profil'}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 rounded-full border border-[var(--sl-border-strong)] object-cover"
                />
              ) : (
                <div className="siku-surface-soft flex h-16 w-16 items-center justify-center rounded-full font-display text-2xl font-semibold text-[var(--sl-text)]">
                  {(fullName.trim()[0] || 'S').toUpperCase()}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImagePick(e, 'avatar')}
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="siku-btn-secondary inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-1.5 text-xs font-medium"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{t.create.uploadProfilePhoto}</span>
                </button>
                {profilePhotoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setProfilePhotoDataUrl(undefined)}
                    className="min-h-[40px] rounded-xl px-3 py-1.5 text-xs text-[var(--sl-text-muted)] hover:text-[var(--sl-text)]"
                  >
                    {t.create.removePhoto}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="siku-surface space-y-4 rounded-3xl p-6">
            <h2 className="sl-h3 text-[var(--sl-text)]">{t.create.coverSection}</h2>

            <OfficialCoverArt
              coverMode={coverMode}
              customCoverDataUrl={customCoverDataUrl}
              title={fullName || 'SIKU LAKO'}
              subtitle={eventTitle || t.brand.tagline}
              compact
              className="h-44 w-full rounded-2xl"
            />

            <div className="space-y-2.5">
              <label className="siku-surface-soft flex cursor-pointer items-start gap-3 rounded-xl p-3">
                <input
                  type="radio"
                  name="coverMode"
                  checked={coverMode === 'official'}
                  onChange={() => setCoverMode('official')}
                  className="mt-1 accent-[var(--sl-accent)]"
                />
                <div className="text-xs">
                  <p className="font-medium text-[var(--sl-text)]">
                    {t.create.officialCoverOption}
                  </p>
                  <p className="mt-0.5 text-[var(--sl-text-muted)]">
                    {t.create.officialCoverDesc}
                  </p>
                </div>
              </label>

              <label className="siku-surface-soft flex cursor-pointer items-start gap-3 rounded-xl p-3">
                <input
                  type="radio"
                  name="coverMode"
                  checked={coverMode === 'custom'}
                  onChange={() => setCoverMode('custom')}
                  className="mt-1 accent-[var(--sl-accent)]"
                />
                <div className="flex-1 text-xs">
                  <p className="font-medium text-[var(--sl-text)]">
                    {t.create.customCoverOption}
                  </p>
                  <p className="mt-0.5 text-[var(--sl-text-muted)]">
                    {t.create.customCoverDesc}
                  </p>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImagePick(e, 'cover')}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="siku-btn-secondary mt-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{t.create.uploadCustomCover}</span>
                  </button>
                </div>
              </label>
            </div>
          </div>
        </aside>
      </form>

      {confirmDelete && isEdit && onDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{backgroundColor: 'var(--sl-overlay-bg)'}}
          role="dialog"
          aria-modal="true"
        >
          <div className="siku-surface-elevated w-full max-w-sm rounded-2xl p-6">
            <h3 className="sl-h3 text-[var(--sl-text)]">{t.create.deleteEvent}</h3>
            <p className="mt-2 text-sm text-[var(--sl-text-muted)]">
              {t.create.deleteEventConfirm}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="siku-btn-secondary min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  setConfirmDelete(false);
                  await onDelete(initialEvent!.id);
                }}
                className="min-h-[44px] rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
              >
                {t.common.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
