import React from 'react';
import {ArrowRight, ArrowUpRight, Palette, UserPlus} from 'lucide-react';
import {LanguageSelector} from '../components/LanguageSelector';
import {OfficialCoverArt} from '../components/OfficialCoverArt';
import {EXTRA_TRANSLATIONS} from '../i18n/extraTranslations';
import {formatMonthDay, type TranslationDict} from '../i18n/translations';
import type {AppView, CountdownResult, EventRecord, Language} from '../types/siku';
import {pad2} from '../utils/dateCountdown';

const CREATE_ACCOUNT_LABEL: Record<Language, string> = {
  fr: 'Créer un compte',
  en: 'Create account',
  sw: 'Fungua akaunti',
};

interface HomeViewProps {
  t: TranslationDict;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  activeEvent: EventRecord;
  countdown: CountdownResult;
  memoryCount: number;
  wishCount?: number;
  demoModeActive?: boolean;
  onNavigate: (view: AppView) => void;
  onStartOnboarding: () => void;
  onEnterDemo: () => void;
  onPreviewGuest: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  t,
  language,
  onLanguageChange,
  activeEvent,
  countdown,
  memoryCount,
  wishCount = 0,
  demoModeActive = false,
  onNavigate,
  onStartOnboarding,
  onEnterDemo,
  onPreviewGuest,
}) => {
  const tx = EXTRA_TRANSLATIONS[language];
  const formattedDate = formatMonthDay(activeEvent.eventDay, activeEvent.eventMonth, language);

  return (
    <div className="siku-enter space-y-12 md:space-y-16">
      {/* Asymmetric Editorial Hero */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-between gap-8 lg:col-span-7 lg:py-4">
          <div className="space-y-5">
            <p className="text-xs font-medium tracking-[0.14em] text-[var(--sl-text-muted)]">
              {t.brand.name}
              <span className="mx-2 opacity-40" aria-hidden="true">
                ·
              </span>
              {t.brand.tagline}
            </p>

            <h1 className="sl-h1 text-[var(--sl-text)]">{t.home.heroHeadline}</h1>

            <p className="max-w-lg text-base leading-relaxed text-[var(--sl-text-muted)]">
              {t.home.heroLead}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={activeEvent.isDemo ? onStartOnboarding : () => onNavigate('countdown')}
                className="siku-btn-primary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold whitespace-nowrap"
              >
                {activeEvent.isDemo ? (
                  <>
                    <UserPlus className="h-4 w-4 shrink-0" />
                    <span>{tx.setupMySpace}</span>
                  </>
                ) : (
                  <>
                    <span>{t.home.openCountdown}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={activeEvent.isDemo ? () => onNavigate('countdown') : onStartOnboarding}
                className="siku-btn-secondary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-medium whitespace-nowrap"
              >
                <span>{activeEvent.isDemo ? t.home.ctaPrimary : tx.setupMySpace}</span>
                {activeEvent.isDemo && <ArrowRight className="h-4 w-4 shrink-0" />}
              </button>

              {/* The account screen is not available in demo mode */}
              {!demoModeActive && (
                <button
                  type="button"
                  onClick={() => onNavigate('account')}
                  className="siku-btn-secondary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-medium whitespace-nowrap"
                >
                  {CREATE_ACCOUNT_LABEL[language]}
                </button>
              )}
            </div>
          </div>

          {/* Quiet language, theme & demo controls anchored to baseline */}
          <div className="flex flex-wrap items-center gap-4 border-t border-[var(--sl-border)] pt-5">
            <LanguageSelector value={language} onChange={onLanguageChange} variant="compact" />
            <button
              type="button"
              onClick={() => onNavigate('themes')}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[var(--sl-text-muted)] transition-colors hover:text-[var(--sl-text)] whitespace-nowrap"
            >
              <Palette className="h-3.5 w-3.5 shrink-0" />
              <span>{tx.navThemes}</span>
            </button>
            {!demoModeActive && (
              <button
                type="button"
                onClick={onEnterDemo}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[var(--sl-text-muted)] underline decoration-[var(--sl-border-strong)] underline-offset-4 transition-colors hover:text-[var(--sl-text)] whitespace-nowrap"
              >
                <span>{tx.demoMode.openBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Showcase: Glass Primary frame with live embedded countdown lens */}
        <div className="lg:col-span-5">
          <button
            type="button"
            onClick={() => onNavigate('countdown')}
            className="siku-glass-primary siku-glass-interactive sl-glass-sheen group relative block h-full min-h-[340px] w-full overflow-hidden rounded-[28px] p-2 text-left lg:min-h-[440px]"
            aria-label={t.home.openCountdown}
          >
            <div className="relative h-full min-h-[324px] w-full overflow-hidden rounded-[20px] lg:min-h-[424px]">
              <OfficialCoverArt
                coverMode={activeEvent.coverMode}
                customCoverDataUrl={activeEvent.customCoverDataUrl}
                title={activeEvent.fullName}
                subtitle={`${activeEvent.eventTitle} · ${formattedDate}`}
                className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />

              {/* Subtle floating Liquid Glass live counter overlay */}
              <div className="siku-glass-primary absolute right-3 bottom-3 left-3 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:right-4 sm:bottom-4 sm:left-4">
                <div>
                  <p className="text-[11px] font-medium text-[var(--sl-text-muted)]">
                    {countdown.isBirthdayToday
                      ? t.countdown.birthday.itsToday
                      : t.home.statCountdownLabel}
                  </p>
                  <div className="font-mono-num mt-0.5 flex items-baseline gap-2 text-[var(--sl-text)]">
                    <span className="text-2xl font-semibold tracking-tight sm:text-3xl">
                      {countdown.isBirthdayToday ? '00' : pad2(countdown.days)}
                    </span>
                    <span className="text-xs text-[var(--sl-text-muted)]">
                      {countdown.isBirthdayToday ? '!' : t.home.statDaysValue}
                    </span>
                    {!countdown.isBirthdayToday && (
                      <span className="text-xs text-[var(--sl-text-muted)]">
                        {pad2(countdown.hours)}:{pad2(countdown.minutes)}:{pad2(countdown.seconds)}
                      </span>
                    )}
                  </div>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--sl-border)] bg-[var(--sl-subtle-tint)] text-[var(--sl-text)] transition-transform group-hover:translate-x-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Secondary Asymmetric Editorial Band — Solid Reading Surface + Hairline Index */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Active Profile & Personal Note (Tier 4 Solid Surface for max readability) */}
        <div className="siku-solid flex flex-col justify-between gap-6 rounded-3xl p-6 md:p-8 lg:col-span-7">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--sl-text-muted)]">
              <span>{t.home.activeEventHeading}</span>
              <span aria-hidden="true">·</span>
              <span>{formattedDate}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{activeEvent.timezone}</span>
              {activeEvent.isDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--sl-accent)]">{t.common.demoLabel}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-4">
              {activeEvent.profilePhotoDataUrl && (
                <img
                  src={activeEvent.profilePhotoDataUrl}
                  alt={activeEvent.fullName}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 shrink-0 rounded-full border border-[var(--sl-border-strong)] object-cover"
                />
              )}
              <h2 className="sl-h2 text-[var(--sl-text)]">{activeEvent.fullName}</h2>
            </div>

            {activeEvent.personalMessage && (
              <p className="max-w-xl pt-1 text-sm leading-relaxed text-[var(--sl-text-muted)] md:text-[15px]">
                « {activeEvent.personalMessage} »
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--sl-border)] pt-5">
            <button
              type="button"
              onClick={onPreviewGuest}
              className="text-xs font-medium text-[var(--sl-text-muted)] underline decoration-[var(--sl-border-strong)] underline-offset-4 transition-colors hover:text-[var(--sl-text)]"
            >
              {t.home.ctaGuestPreview}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('countdown')}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--sl-text)] transition-opacity hover:opacity-75 whitespace-nowrap"
            >
              <span>{t.home.openCountdown}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </div>

        {/* Hairline Editorial Navigation Index (zero card cloning) */}
        <div className="siku-glass-subtle flex flex-col justify-center rounded-3xl px-6 py-2 md:px-7 lg:col-span-5">
          <div className="divide-y divide-[var(--sl-border)]">
            <EditorialRow
              index="01"
              title={t.nav.countdown}
              meta={`${formattedDate} · ${countdown.targetYear}`}
              onClick={() => onNavigate('countdown')}
            />
            <EditorialRow
              index="02"
              title={t.nav.memories}
              meta={`${memoryCount}`}
              onClick={() => onNavigate('memories')}
            />
            <EditorialRow
              index="03"
              title={`${t.nav.share} · ${tx.navWishes}`}
              meta={
                wishCount > 0
                  ? `${wishCount} ${tx.wishes.countLabel}`
                  : activeEvent.share.enabled
                    ? t.common.enabled
                    : t.common.disabled
              }
              onClick={() => onNavigate('share')}
            />
          </div>
        </div>
      </section>
    </div>
  );
};

interface EditorialRowProps {
  index: string;
  title: string;
  meta: string;
  onClick: () => void;
}

const EditorialRow: React.FC<EditorialRowProps> = ({index, title, meta, onClick}) => (
  <button
    type="button"
    onClick={onClick}
    className="group flex min-h-[76px] w-full items-center justify-between gap-4 py-4 text-left transition-colors"
  >
    <div className="flex items-baseline gap-4 min-w-0">
      <span className="font-mono-num text-xs text-[var(--sl-text-muted)]">{index}.</span>
      <div className="min-w-0">
        <p className="font-display text-base font-semibold text-[var(--sl-text)] truncate group-hover:opacity-80">
          {title}
        </p>
        <p className="font-mono-num mt-0.5 text-xs text-[var(--sl-text-muted)] truncate">{meta}</p>
      </div>
    </div>
    <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--sl-text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--sl-text)]" />
  </button>
);
