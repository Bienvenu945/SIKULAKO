import React, {useState} from 'react';
import {
  Calendar,
  CalendarPlus,
  Edit3,
  Images,
  MessageSquareHeart,
  PartyPopper,
  RotateCw,
  Share2,
  Smartphone,
} from 'lucide-react';
import {ConfettiCanvas} from '../components/ConfettiCanvas';
import {OfficialCoverArt} from '../components/OfficialCoverArt';
import {WhatsAppCardStudio} from '../components/WhatsAppCardStudio';
import {EXTRA_TRANSLATIONS} from '../i18n/extraTranslations';
import {formatMonthDay, type TranslationDict} from '../i18n/translations';
import type {
  AppView,
  CountdownResult,
  CustomThemeConfig,
  EventRecord,
  Language,
  ThemeId,
} from '../types/siku';
import {downloadBirthdayIcs} from '../utils/calendarIcs';
import {pad2} from '../utils/dateCountdown';

interface CountdownViewProps {
  t: TranslationDict;
  language: Language;
  event: EventRecord;
  countdown: CountdownResult;
  themeId: ThemeId;
  customTheme: CustomThemeConfig;
  nextYearScheduled: boolean;
  isGuestView: boolean;
  isPortableGuest: boolean;
  onScheduleNextYear: () => void;
  onNavigate: (view: AppView) => void;
  onEditEvent: () => void;
}

export const CountdownView: React.FC<CountdownViewProps> = ({
  t,
  language,
  event,
  countdown,
  themeId,
  customTheme,
  nextYearScheduled,
  isGuestView,
  isPortableGuest,
  onScheduleNextYear,
  onNavigate,
  onEditEvent,
}) => {
  const tx = EXTRA_TRANSLATIONS[language];
  const [previewBirthday, setPreviewBirthday] = useState(false);
  const [confettiKey, setConfettiKey] = useState(1);
  const [cardStudioOpen, setCardStudioOpen] = useState(false);

  const showBirthdayMode = (countdown.isBirthdayToday && !nextYearScheduled) || previewBirthday;
  const formattedDayMonth = formatMonthDay(event.eventDay, event.eventMonth, language);

  const handleTogglePreview = () => {
    setPreviewBirthday((prev) => {
      const next = !prev;
      if (next) setConfettiKey((k) => k + 1);
      return next;
    });
  };

  const daysText = pad2(countdown.days);
  const hoursText = pad2(countdown.hours);
  const minutesText = pad2(countdown.minutes);
  const secondsText = pad2(countdown.seconds);

  return (
    <div className="siku-enter relative space-y-8 md:space-y-10">
      <ConfettiCanvas active={showBirthdayMode} triggerKey={confettiKey} />

      {/* Compact Atmospheric Stage Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex items-center gap-4 min-w-0">
          {event.profilePhotoDataUrl && (
            <div className="siku-glass-primary h-14 w-14 shrink-0 overflow-hidden rounded-full p-0.5 sm:h-16 sm:w-16">
              <img
                src={event.profilePhotoDataUrl}
                alt={event.fullName}
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-full object-cover"
              />
            </div>
          )}
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 text-xs text-[var(--sl-text-muted)]">
              <span>{event.eventTitle}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                {formattedDayMonth} {countdown.targetYear}
              </span>
              {event.isDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{t.common.demoLabel}</span>
                </>
              )}
            </p>
            <h1 className="sl-h1 mt-1 truncate text-[var(--sl-text)]">{event.fullName}</h1>
          </div>
        </div>

        {!isGuestView && (
          <button
            type="button"
            onClick={handleTogglePreview}
            className="siku-btn-secondary inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 self-start rounded-2xl px-4 py-2 text-xs font-medium whitespace-nowrap sm:self-auto"
          >
            <PartyPopper className="h-4 w-4 shrink-0" />
            <span>
              {previewBirthday
                ? t.countdown.exitBirthdayPreviewBtn
                : t.countdown.previewBirthdayBtn}
            </span>
          </button>
        )}
      </section>

      {showBirthdayMode ? (
        <section className="siku-glass-primary relative overflow-hidden rounded-[32px] p-2">
          <div className="relative overflow-hidden rounded-[24px] px-6 py-12 text-center md:px-14 md:py-16">
            <OfficialCoverArt
              coverMode={event.coverMode}
              customCoverDataUrl={event.customCoverDataUrl}
              title=""
              subtitle=""
              compact
              className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
            />
            <div className="relative z-10 space-y-6">
              {previewBirthday && (
                <p className="text-xs text-[var(--sl-text-muted)]">
                  {t.countdown.birthday.previewNotice}
                </p>
              )}

              <div className="space-y-3">
                <p className="text-xs font-semibold tracking-[0.2em] text-[var(--sl-accent)] uppercase">
                  {t.countdown.birthday.itsToday}
                </p>
                <h2 className="sl-h1 text-[var(--sl-text)]">
                  {t.countdown.birthday.happyBirthday}
                </h2>
                <p className="font-display text-2xl font-medium text-[var(--sl-text)] md:text-3xl">
                  {event.fullName}
                </p>
              </div>

              <p className="mx-auto max-w-xl text-base leading-relaxed text-[var(--sl-text-muted)] md:text-lg">
                {event.personalMessage || t.countdown.birthday.wishLine}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {!isPortableGuest && (
                  <button
                    type="button"
                    onClick={() => onNavigate('memories')}
                    className="siku-btn-primary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold whitespace-nowrap"
                  >
                    <Images className="h-4 w-4 shrink-0" />
                    <span>{t.countdown.birthday.viewMemories}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setConfettiKey((k) => k + 1)}
                  className="siku-btn-secondary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-medium whitespace-nowrap"
                >
                  <PartyPopper className="h-4 w-4 shrink-0" />
                  <span>{t.countdown.birthday.replayConfetti}</span>
                </button>

                {previewBirthday ? (
                  <button
                    type="button"
                    onClick={handleTogglePreview}
                    className="siku-btn-secondary inline-flex min-h-[48px] items-center justify-center rounded-2xl px-5 py-3 text-sm font-medium text-[var(--sl-text-muted)] whitespace-nowrap"
                  >
                    {t.countdown.exitBirthdayPreviewBtn}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onScheduleNextYear}
                    className="siku-btn-secondary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-medium whitespace-nowrap"
                  >
                    <RotateCw className="h-4 w-4 shrink-0" />
                    <span>{t.countdown.birthday.scheduleNextYear}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* Iconic Horological Liquid Glass Centerpiece (no 4 identical boxed cards) */
        <section className="siku-glass-primary relative overflow-hidden rounded-[32px] p-6 sm:p-8 md:p-12">
          {/* Subtle architectural horizon artwork softly refracted behind the glass */}
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-25 blur-3xl" style={{backgroundColor: 'var(--sl-orb-1)'}} aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full opacity-20 blur-3xl" style={{backgroundColor: 'var(--sl-orb-2)'}} aria-hidden="true" />

          <div className="relative z-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between md:gap-12">
            {/* Hero focal unit: DAYS */}
            <div className="flex flex-col">
              <p className="text-xs font-medium text-[var(--sl-text-muted)]">
                {t.countdown.untilNext}
              </p>
              <div className="mt-3 flex items-baseline gap-4">
                <span
                  key={`d-${daysText}`}
                  className="sl-countdown-hero sl-digit-tick text-[var(--sl-text)]"
                >
                  {daysText}
                </span>
                <span className="font-display text-lg font-medium tracking-wide text-[var(--sl-accent)] sm:text-xl md:text-2xl">
                  {t.countdown.days}
                </span>
              </div>
            </div>

            {/* Subordinate rhythmic units: HH : MM : SS separated by delicate hairlines */}
            <div className="flex items-end gap-4 border-t border-[var(--sl-border)] pt-6 sm:gap-7 md:border-t-0 md:border-l md:pt-0 md:pl-10">
              <TimeUnit value={hoursText} label={t.countdown.hours} />
              <span
                className="font-mono-num pb-6 text-2xl font-light text-[var(--sl-text-muted)] opacity-55 sm:text-3xl"
                aria-hidden="true"
              >
                :
              </span>
              <TimeUnit value={minutesText} label={t.countdown.minutes} />
              <span
                className="font-mono-num pb-6 text-2xl font-light text-[var(--sl-text-muted)] opacity-55 sm:text-3xl"
                aria-hidden="true"
              >
                :
              </span>
              <TimeUnit value={secondsText} label={t.countdown.seconds} accent />
            </div>
          </div>

          {/* Unboxed horological metadata footer inside the stage */}
          <div className="relative z-10 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--sl-border)] pt-5 text-xs text-[var(--sl-text-muted)]">
            <span className="inline-flex items-center gap-1.5 text-[var(--sl-text)]">
              <Calendar className="h-3.5 w-3.5 text-[var(--sl-text-muted)]" />
              <span>
                {formattedDayMonth} {countdown.targetYear}
              </span>
            </span>
            <span className="font-mono-num">{event.timezone}</span>
            <span>
              {countdown.turningAge
                ? `${countdown.turningAge} ${t.common.yearsOld}`
                : t.countdown.annualRenewalNote}
            </span>
          </div>

          {countdown.isLeapDayAdjusted && (
            <p className="relative z-10 mt-3 text-xs text-[var(--sl-text-muted)]">
              {t.countdown.leapYearNote}
            </p>
          )}
          {nextYearScheduled && (
            <p className="relative z-10 mt-3 text-sm text-[var(--sl-text)]">
              {t.countdown.birthday.nextYearScheduled} {countdown.targetYear}.
            </p>
          )}
        </section>
      )}

      {/* Personal Message (Tier 4 Solid Surface for max legibility) + Clean Action Column */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="siku-solid flex flex-col justify-between gap-4 rounded-3xl p-6 md:p-8 lg:col-span-8">
          <p className="text-xs font-medium text-[var(--sl-text-muted)]">
            {t.countdown.personalMessageTitle}
          </p>
          <blockquote className="font-display text-xl leading-relaxed font-medium text-[var(--sl-text)] md:text-2xl">
            « {event.personalMessage || t.countdown.birthday.wishLine} »
          </blockquote>
        </div>

        <div className="flex flex-col justify-center gap-3 lg:col-span-4">
          {!isPortableGuest ? (
            <button
              type="button"
              onClick={() => onNavigate('memories')}
              className="siku-btn-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold whitespace-nowrap"
            >
              <Images className="h-4 w-4 shrink-0" />
              <span>{t.countdown.goToMemories}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('wishes')}
              className="siku-btn-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold whitespace-nowrap"
            >
              <MessageSquareHeart className="h-4 w-4 shrink-0" />
              <span>{tx.portableShare.guestLeaveWishCta}</span>
            </button>
          )}

          {!isPortableGuest && (
            <button
              type="button"
              onClick={() => onNavigate('wishes')}
              className="siku-btn-secondary inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-medium whitespace-nowrap"
            >
              <MessageSquareHeart className="h-4 w-4 shrink-0" />
              <span>{isGuestView ? tx.portableShare.guestLeaveWishCta : tx.wishes.title}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setCardStudioOpen(true)}
            className="siku-btn-secondary inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-medium whitespace-nowrap"
          >
            <Smartphone className="h-4 w-4 shrink-0" />
            <span>{tx.cardStudio.openBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => downloadBirthdayIcs(event, countdown.targetYear, language)}
            className="siku-glass-subtle inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-2 text-xs font-medium text-[var(--sl-text)] transition-colors hover:border-[var(--sl-border-strong)] whitespace-nowrap"
          >
            <CalendarPlus className="h-3.5 w-3.5 shrink-0 text-[var(--sl-accent)]" />
            <span>
              {language === 'en'
                ? 'Add to calendar (.ics)'
                : language === 'sw'
                  ? 'Ongeza kwenye kalenda (.ics)'
                  : 'Ajouter au calendrier (.ics)'}
            </span>
          </button>

          {!isGuestView && (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('share')}
                className="siku-glass-subtle inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl px-3 py-2 text-xs font-medium text-[var(--sl-text-muted)] transition-colors hover:border-[var(--sl-border-strong)] hover:text-[var(--sl-text)] whitespace-nowrap"
              >
                <Share2 className="h-3.5 w-3.5 shrink-0" />
                <span>{t.nav.share}</span>
              </button>
              <button
                type="button"
                onClick={onEditEvent}
                className="siku-glass-subtle inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl px-3 py-2 text-xs font-medium text-[var(--sl-text-muted)] transition-colors hover:border-[var(--sl-border-strong)] hover:text-[var(--sl-text)] whitespace-nowrap"
              >
                <Edit3 className="h-3.5 w-3.5 shrink-0" />
                <span>{t.countdown.editEvent}</span>
              </button>
            </div>
          )}
        </div>
      </section>

      <WhatsAppCardStudio
        open={cardStudioOpen}
        onClose={() => setCardStudioOpen(false)}
        event={event}
        countdown={countdown}
        language={language}
        themeId={themeId}
        customTheme={customTheme}
      />
    </div>
  );
};

interface TimeUnitProps {
  value: string;
  label: string;
  accent?: boolean;
}

const TimeUnit: React.FC<TimeUnitProps> = ({value, label, accent = false}) => (
  <div className="flex min-w-[56px] flex-col items-center sm:min-w-[72px]">
    <span
      key={value}
      className={`sl-countdown-sub sl-digit-tick ${
        accent ? 'text-[var(--sl-accent)]' : 'text-[var(--sl-text)]'
      }`}
    >
      {value}
    </span>
    <span className="mt-2 text-[11px] font-medium text-[var(--sl-text-muted)]">{label}</span>
  </div>
);
