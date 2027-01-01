import React, {useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, Check, Upload} from 'lucide-react';
import {BrandMark} from '../components/BrandMark';
import {LanguageSelector} from '../components/LanguageSelector';
import {EXTRA_TRANSLATIONS} from '../i18n/extraTranslations';
import {TRANSLATIONS} from '../i18n/translations';
import {PRESET_THEMES} from '../theme/themes';
import type {EventRecord, Language, ThemeId} from '../types/siku';
import {
  COMMON_TIMEZONES,
  generateSecureToken,
  isValidCalendarDate,
  slugifyName,
} from '../utils/dateCountdown';
import {processUploadedImage} from '../utils/imageProcessor';

interface OnboardingViewProps {
  language: Language;
  themeId: ThemeId;
  onLanguageChange: (lang: Language) => Promise<void>;
  onSelectTheme: (id: ThemeId) => Promise<void>;
  onComplete: (event: EventRecord, ownerCity: string) => Promise<void>;
  onSkipToDemo: () => Promise<void>;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  language,
  themeId,
  onLanguageChange,
  onSelectTheme,
  onComplete,
  onSkipToDemo,
}) => {
  const t = TRANSLATIONS[language];
  const tx = EXTRA_TRANSLATIONS[language];
  const ob = tx.onboarding;
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [city, setCity] = useState('');
  const [eventDay, setEventDay] = useState(15);
  const [eventMonth, setEventMonth] = useState(6);
  const [birthYear, setBirthYear] = useState('');
  const [timezone, setTimezone] = useState('Africa/Lubumbashi');
  const [personalMessage, setPersonalMessage] = useState('');
  const [profilePhotoDataUrl, setProfilePhotoDataUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const processed = await processUploadedImage(file, 600, 240);
      setProfilePhotoDataUrl(processed.dataUrl);
      setError(null);
    } catch {
      setError(t.memories.invalidFileType);
    }
  };

  const handleNextFromStep2 = () => {
    setError(null);
    if (!firstName.trim()) {
      setError(ob.nameRequired);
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
    setStep(3);
  };

  const handleFinish = async () => {
    setSaving(true);
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const parsedYear = birthYear.trim() ? Number(birthYear.trim()) : null;
    const nowIso = new Date().toISOString();
    const newEvent: EventRecord = {
      id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      slug: slugifyName(fullName),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      fullName,
      eventTitle: t.create.eventTitlePlaceholder.replace(/^Ex\.\s*|^e\.g\.\s*|^Mfano:\s*/i, ''),
      eventDay,
      eventMonth,
      birthYear: parsedYear,
      personalMessage: personalMessage.trim(),
      language,
      timezone,
      profilePhotoDataUrl,
      coverMode: 'official',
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
    await onComplete(newEvent, city.trim());
    setSaving(false);
  };

  return (
    <div className="siku-enter mx-auto max-w-2xl space-y-8 py-4 md:py-8">
      <div className="space-y-4 text-center">
        <div className="inline-flex items-center gap-2.5 text-[var(--sl-text)]">
          <BrandMark size={26} />
          <span className="font-display text-lg font-bold tracking-[0.14em]">SIKU LAKO</span>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-[0.16em] text-[var(--sl-text-muted)]">
            {ob.kicker}
            <span className="mx-2 opacity-40" aria-hidden="true">
              ·
            </span>
            {ob.stepLabel} {step} / 3
          </p>
          <h1 className="sl-h1 text-[var(--sl-text)]">{ob.title}</h1>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-[var(--sl-text-muted)]">
            {ob.subtitle}
          </p>
        </div>

        {/* Clean Progress Hairline */}
        <div className="mx-auto grid max-w-xs grid-cols-3 gap-2 pt-1">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-1 rounded-full transition-colors"
              style={{
                backgroundColor:
                  n <= step ? 'var(--sl-accent)' : 'var(--sl-border)',
              }}
            />
          ))}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-[var(--sl-text)]"
        >
          {error}
        </div>
      )}

      <section className="siku-surface space-y-6 rounded-3xl p-6 md:p-8">
        {step === 1 && (
          <>
            <div className="space-y-1">
              <h2 className="sl-h2 text-[var(--sl-text)]">{ob.step1Title}</h2>
              <p className="text-sm text-[var(--sl-text-muted)]">{ob.step1Desc}</p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-medium text-[var(--sl-text-muted)]">
                {t.settings.languageSection}
              </p>
              <LanguageSelector value={language} onChange={onLanguageChange} variant="detailed" />
            </div>

            <div className="space-y-3 border-t border-[var(--sl-border)] pt-5">
              <p className="text-xs font-medium text-[var(--sl-text-muted)]">
                {tx.themes.presetsTitle}
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {PRESET_THEMES.map((preset) => {
                  const active = themeId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectTheme(preset.id)}
                      className={`flex min-h-[68px] flex-col justify-between rounded-xl border p-3 text-left transition-all ${
                        active
                          ? 'border-[var(--sl-accent)] ring-2 ring-[var(--sl-accent)]/25'
                          : 'border-[var(--sl-border)] hover:border-[var(--sl-border-strong)]'
                      }`}
                      style={{backgroundColor: preset.palette.bg}}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {preset.swatches.slice(0, 3).map((c) => (
                            <span
                              key={c}
                              className="h-3 w-3 rounded-full border border-black/15"
                              style={{backgroundColor: c}}
                            />
                          ))}
                        </div>
                        {active && (
                          <Check
                            className="h-3.5 w-3.5"
                            style={{color: preset.palette.accent}}
                          />
                        )}
                      </div>
                      <span
                        className="mt-2 truncate text-xs font-medium"
                        style={{color: preset.palette.text}}
                      >
                        {tx.themes.presets[preset.id].name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={onSkipToDemo}
                className="min-h-[44px] text-sm font-medium text-[var(--sl-text-muted)] underline underline-offset-4 hover:text-[var(--sl-text)]"
              >
                {ob.skipToDemo}
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="siku-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold"
              >
                <span>{ob.continueBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="space-y-1">
              <h2 className="sl-h2 text-[var(--sl-text)]">{ob.step2Title}</h2>
              <p className="text-sm text-[var(--sl-text-muted)]">{ob.step2Desc}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs text-[var(--sl-text-muted)]">{ob.firstName} *</span>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder={ob.firstNamePlaceholder}
                  className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs text-[var(--sl-text-muted)]">{ob.lastName}</span>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder={ob.lastNamePlaceholder}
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
                  {t.months.map((m, idx) => (
                    <option key={m} value={idx + 1}>
                      {m}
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
                <span className="text-xs text-[var(--sl-text-muted)]">{ob.cityLabel}</span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder={ob.cityPlaceholder}
                  className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
                />
              </label>

              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs text-[var(--sl-text-muted)]">{t.create.timezone}</span>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="siku-input font-mono-num min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
                >
                  {COMMON_TIMEZONES.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="siku-btn-secondary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{ob.backBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleNextFromStep2}
                className="siku-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold"
              >
                <span>{ob.continueBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="space-y-1">
              <h2 className="sl-h2 text-[var(--sl-text)]">{ob.step3Title}</h2>
              <p className="text-sm text-[var(--sl-text-muted)]">{ob.step3Desc}</p>
            </div>

            <div className="flex items-center gap-4">
              {profilePhotoDataUrl ? (
                <img
                  src={profilePhotoDataUrl}
                  alt={firstName || 'Profil'}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 rounded-full border border-[var(--sl-border-strong)] object-cover"
                />
              ) : (
                <div className="siku-surface-soft flex h-16 w-16 items-center justify-center rounded-full font-display text-2xl font-semibold text-[var(--sl-text)]">
                  {(firstName.trim()[0] || 'S').toUpperCase()}
                </div>
              )}
              <div className="space-y-1">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoPick}
                  className="sr-only"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="siku-btn-secondary inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-1.5 text-xs font-medium"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{t.create.uploadProfilePhoto}</span>
                  </button>
                  {profilePhotoDataUrl && (
                    <button
                      type="button"
                      onClick={() => setProfilePhotoDataUrl(undefined)}
                      className="min-h-[40px] px-2 text-xs text-[var(--sl-text-muted)] hover:text-[var(--sl-text)]"
                    >
                      {t.create.removePhoto}
                    </button>
                  )}
                </div>
                <p className="text-xs text-[var(--sl-text-muted)]">{ob.photoHint}</p>
              </div>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs text-[var(--sl-text-muted)]">{ob.messageLabel}</span>
              <textarea
                value={personalMessage}
                onChange={(e) => setPersonalMessage(e.target.value)}
                rows={4}
                placeholder={ob.messagePlaceholder}
                className="siku-input w-full rounded-xl px-4 py-3 text-sm leading-relaxed"
              />
            </label>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="siku-btn-secondary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{ob.backBtn}</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleFinish}
                className="siku-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                <span>{ob.finishBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
