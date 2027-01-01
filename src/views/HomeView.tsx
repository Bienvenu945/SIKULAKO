import React from 'react';
import {ArrowRight, Palette, UserPlus} from 'lucide-react';
import {LanguageSelector} from '../components/LanguageSelector';
import {OfficialCoverArt} from '../components/OfficialCoverArt';
import {PWAInstallButton} from '../components/PWAInstallButton';
import {EXTRA_TRANSLATIONS} from '../i18n/extraTranslations';
import {formatMonthDay, type TranslationDict} from '../i18n/translations';
import type {AppView, CountdownResult, EventRecord, Language} from '../types/siku';

interface HomeViewProps {
  t: TranslationDict;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  activeEvent: EventRecord;
  countdown: CountdownResult;
  memoryCount: number;
  onNavigate: (view: AppView) => void;
  onStartOnboarding: () => void;
  onPreviewGuest: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  t,
  language,
  onLanguageChange,
  activeEvent,
  countdown,
  memoryCount,
  onNavigate,
  onStartOnboarding,
  onPreviewGuest,
}) => {
  const tx = EXTRA_TRANSLATIONS[language];
  const formattedDate = formatMonthDay(activeEvent.eventDay, activeEvent.eventMonth, language);

  return (
    <div className="siku-enter space-y-16 md:space-y-24">
      {/* Split Hero — balanced items-stretch, no stat boxes inside left column */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-xs font-medium tracking-[0.14em] text-[var(--sl-text-muted)]">
            {t.home.kicker}
            <span className="mx-2 opacity-40" aria-hidden="true">
              ·
            </span>
            {t.brand.tagline}
          </p>

          <h1 className="sl-h1 mt-5 text-[var(--sl-text)]">{t.home.heroHeadline}</h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--sl-text-muted)] md:text-lg">
            {t.home.heroLead}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartOnboarding}
              className="siku-btn-primary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold whitespace-nowrap"
            >
              <UserPlus className="h-4 w-4 shrink-0" />
              <span>{tx.setupMySpace}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('countdown')}
              className="siku-btn-secondary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium whitespace-nowrap"
            >
              <span>{t.home.ctaPrimary}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>

            <PWAInstallButton t={t} variant="button" />
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 pt-2">
            <LanguageSelector value={language} onChange={onLanguageChange} variant="compact" />
            <button
              type="button"
              onClick={() => onNavigate('themes')}
              className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-[var(--sl-text-muted)] underline decoration-[var(--sl-border-strong)] underline-offset-4 transition-colors hover:text-[var(--sl-text)]"
            >
              <Palette className="h-3.5 w-3.5" />
              <span>{tx.navThemes}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="siku-surface h-full overflow-hidden rounded-3xl p-2">
            <OfficialCoverArt
              coverMode={activeEvent.coverMode}
              customCoverDataUrl={activeEvent.customCoverDataUrl}
              title={activeEvent.fullName}
              subtitle={`${activeEvent.eventTitle} · ${formattedDate}`}
              className="h-full min-h-[310px] w-full rounded-[20px] lg:min-h-[430px]"
            />
          </div>
        </div>
      </section>

      {/* Full-width 4-column summary strip directly below hero split */}
      <section className="grid grid-cols-2 gap-6 border-y border-[var(--sl-border)] py-8 md:grid-cols-4 md:gap-8">
        <div>
          <p className="text-xs text-[var(--sl-text-muted)]">{t.home.statCountdownLabel}</p>
          <p className="font-mono-num mt-2 text-2xl font-semibold text-[var(--sl-text)] md:text-3xl">
            {countdown.isBirthdayToday ? '00' : countdown.days}
            <span className="ml-1.5 font-sans text-sm font-normal text-[var(--sl-text-muted)]">
              {countdown.isBirthdayToday ? t.countdown.birthday.itsToday : t.home.statDaysValue}
            </span>
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--sl-text-muted)]">{t.home.statMemoriesLabel}</p>
          <p className="font-mono-num mt-2 text-2xl font-semibold text-[var(--sl-text)] md:text-3xl">
            {memoryCount}
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--sl-text-muted)]">{t.home.statLanguagesLabel}</p>
          <p className="mt-2 text-2xl font-semibold text-[var(--sl-text)] md:text-3xl">
            3
            <span className="ml-2 text-xs font-normal text-[var(--sl-text-muted)]">
              FR · EN · SW
            </span>
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--sl-text-muted)]">{t.home.statShareLabel}</p>
          <p className="mt-2 text-base font-medium text-[var(--sl-text)] md:text-lg">
            {activeEvent.share.enabled ? t.common.enabled : t.common.disabled}
          </p>
          <button
            type="button"
            onClick={onPreviewGuest}
            className="mt-1 text-xs text-[var(--sl-accent)] underline underline-offset-4 transition-opacity hover:opacity-80"
          >
            {t.home.ctaGuestPreview}
          </button>
        </div>
      </section>

      {/* Active Event Editorial Row (with honest demo distinction) */}
      <section className="siku-surface flex flex-col justify-between gap-6 rounded-3xl p-6 md:flex-row md:items-center md:p-8">
        <div className="space-y-2">
          <p className="text-xs text-[var(--sl-text-muted)]">
            {t.home.activeEventHeading}
            {activeEvent.isDemo && (
              <>
                <span className="mx-2 opacity-40" aria-hidden="true">
                  ·
                </span>
                <span>{t.common.demoLabel}</span>
              </>
            )}
          </p>
          <h2 className="sl-h2 text-[var(--sl-text)]">{activeEvent.fullName}</h2>
          <p className="text-sm text-[var(--sl-text-muted)]">
            {formattedDate}
            <span className="mx-2 opacity-40" aria-hidden="true">
              ·
            </span>
            {activeEvent.timezone}
          </p>
          {activeEvent.isDemo && (
            <p className="max-w-xl pt-1 text-xs text-[var(--sl-text-muted)]">
              {tx.demoSpaceNote}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('memories')}
            className="siku-btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 py-2.5 text-sm font-medium whitespace-nowrap"
          >
            {t.nav.memories}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('countdown')}
            className="siku-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap"
          >
            <span>{t.home.openCountdown}</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        </div>
      </section>

      {/* Three-step editorial guide */}
      <section className="space-y-8 pb-4">
        <h2 className="sl-h2 text-[var(--sl-text)]">{t.home.howTitle}</h2>
        <div className="grid grid-cols-1 gap-8 border-t border-[var(--sl-border)] pt-8 md:grid-cols-3">
          <article className="space-y-3">
            <h3 className="sl-h3 text-[var(--sl-text)]">{t.home.step1Title}</h3>
            <p className="text-sm leading-relaxed text-[var(--sl-text-muted)]">{t.home.step1Desc}</p>
          </article>
          <article className="space-y-3">
            <h3 className="sl-h3 text-[var(--sl-text)]">{t.home.step2Title}</h3>
            <p className="text-sm leading-relaxed text-[var(--sl-text-muted)]">{t.home.step2Desc}</p>
          </article>
          <article className="space-y-3">
            <h3 className="sl-h3 text-[var(--sl-text)]">{t.home.step3Title}</h3>
            <p className="text-sm leading-relaxed text-[var(--sl-text-muted)]">{t.home.step3Desc}</p>
          </article>
        </div>
      </section>
    </div>
  );
};
