import React, {useState} from 'react';
import {Calendar, Edit3, Images, PartyPopper, RotateCw, Share2} from 'lucide-react';
import {ConfettiCanvas} from '../components/ConfettiCanvas';
import {OfficialCoverArt} from '../components/OfficialCoverArt';
import {formatMonthDay, type TranslationDict} from '../i18n/translations';
import type {AppView, CountdownResult, EventRecord, Language} from '../types/siku';
import {pad2} from '../utils/dateCountdown';

interface CountdownViewProps {
  t: TranslationDict;
  language: Language;
  event: EventRecord;
  countdown: CountdownResult;
  nextYearScheduled: boolean;
  isGuestView: boolean;
  onScheduleNextYear: () => void;
  onNavigate: (view: AppView) => void;
  onEditEvent: () => void;
}

export const CountdownView: React.FC<CountdownViewProps> = ({
  t,
  language,
  event,
  countdown,
  nextYearScheduled,
  isGuestView,
  onScheduleNextYear,
  onNavigate,
  onEditEvent,
}) => {
  const [previewBirthday, setPreviewBirthday] = useState(false);
  const [confettiKey, setConfettiKey] = useState(1);

  const showBirthdayMode = (countdown.isBirthdayToday && !nextYearScheduled) || previewBirthday;
  const formattedDayMonth = formatMonthDay(event.eventDay, event.eventMonth, language);

  const units = [
    {label: t.countdown.days, value: pad2(countdown.days)},
    {label: t.countdown.hours, value: pad2(countdown.hours)},
    {label: t.countdown.minutes, value: pad2(countdown.minutes)},
    {label: t.countdown.seconds, value: pad2(countdown.seconds)},
  ];

  const handleTogglePreview = () => {
    setPreviewBirthday((prev) => {
      const next = !prev;
      if (next) setConfettiKey((k) => k + 1);
      return next;
    });
  };

  return (
    <div className="siku-enter relative space-y-10">
      <ConfettiCanvas active={showBirthdayMode} triggerKey={confettiKey} />

      {/* Cover Banner */}
      <section className="siku-surface overflow-hidden rounded-3xl p-2">
        <div className="relative">
          <OfficialCoverArt
            coverMode={event.coverMode}
            customCoverDataUrl={event.customCoverDataUrl}
            title={showBirthdayMode ? t.countdown.birthday.happyBirthday : event.fullName}
            subtitle={
              showBirthdayMode
                ? event.fullName
                : `${event.eventTitle} · ${formattedDayMonth} ${countdown.targetYear}`
            }
            compact
            className="h-[220px] w-full rounded-[20px] sm:h-[260px] md:h-[300px]"
          />
          {event.profilePhotoDataUrl && (
            <div className="absolute top-5 left-5 overflow-hidden rounded-full border-2 border-[var(--sl-accent)] bg-[var(--sl-bg)] shadow-lg">
              <img
                src={event.profilePhotoDataUrl}
                alt={event.fullName}
                referrerPolicy="no-referrer"
                className="h-16 w-16 object-cover sm:h-20 sm:w-20"
              />
            </div>
          )}
        </div>
      </section>

      {showBirthdayMode ? (
        <section className="siku-surface space-y-8 rounded-3xl px-6 py-10 text-center md:px-12 md:py-14">
          {previewBirthday && (
            <p className="text-xs text-[var(--sl-text-muted)]">
              {t.countdown.birthday.previewNotice}
            </p>
          )}

          <div className="space-y-4">
            <p className="text-sm font-medium tracking-[0.16em] text-[var(--sl-accent)]">
              {t.countdown.birthday.itsToday}
            </p>
            <h1 className="sl-h1 text-[var(--sl-text)]">{t.countdown.birthday.happyBirthday}</h1>
            <p className="font-display text-2xl font-medium text-[var(--sl-text)] md:text-3xl">
              {event.fullName}
            </p>
          </div>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-[var(--sl-text-muted)] md:text-lg">
            {event.personalMessage || t.countdown.birthday.wishLine}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('memories')}
              className="siku-btn-primary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold whitespace-nowrap"
            >
              <Images className="h-4 w-4" />
              <span>{t.countdown.birthday.viewMemories}</span>
            </button>

            <button
              type="button"
              onClick={() => setConfettiKey((k) => k + 1)}
              className="siku-btn-secondary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium whitespace-nowrap"
            >
              <PartyPopper className="h-4 w-4" />
              <span>{t.countdown.birthday.replayConfetti}</span>
            </button>

            {previewBirthday ? (
              <button
                type="button"
                onClick={handleTogglePreview}
                className="siku-btn-secondary inline-flex min-h-[48px] items-center justify-center rounded-xl px-5 py-3 text-sm font-medium text-[var(--sl-text-muted)] whitespace-nowrap"
              >
                {t.countdown.exitBirthdayPreviewBtn}
              </button>
            ) : (
              <button
                type="button"
                onClick={onScheduleNextYear}
                className="siku-btn-secondary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium whitespace-nowrap"
              >
                <RotateCw className="h-4 w-4" />
                <span>{t.countdown.birthday.scheduleNextYear}</span>
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="space-y-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs text-[var(--sl-text-muted)]">
                {t.countdown.heading}
                {event.isDemo && (
                  <>
                    <span className="mx-2 opacity-40" aria-hidden="true">
                      ·
                    </span>
                    <span>{t.countdown.demoBadgeNote}</span>
                  </>
                )}
              </p>
              <h1 className="sl-h1 mt-2 text-[var(--sl-text)]">{event.fullName}</h1>
              <p className="mt-2 text-sm text-[var(--sl-text-muted)]">{t.countdown.untilNext}</p>
            </div>

            {!isGuestView && (
              <button
                type="button"
                onClick={handleTogglePreview}
                className="siku-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-xl px-4 py-2 text-xs font-medium whitespace-nowrap md:self-auto"
              >
                <PartyPopper className="h-4 w-4" />
                <span>{t.countdown.previewBirthdayBtn}</span>
              </button>
            )}
          </div>

          {/* 4-unit tabular numeral display */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {units.map((u) => (
              <div
                key={u.label}
                className="siku-surface flex flex-col items-center justify-center rounded-2xl px-4 py-8 text-center md:py-12"
              >
                <span className="sl-countdown-digit text-[var(--sl-text)]">{u.value}</span>
                <span className="mt-3 text-xs font-medium tracking-[0.12em] text-[var(--sl-text-muted)]">
                  {u.label}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 border-y border-[var(--sl-border)] py-6 sm:grid-cols-3">
            <div>
              <p className="text-xs text-[var(--sl-text-muted)]">{t.countdown.nextDateLabel}</p>
              <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-[var(--sl-text)]">
                <Calendar className="h-4 w-4 text-[var(--sl-text-muted)]" />
                <span>
                  {formattedDayMonth} {countdown.targetYear}
                </span>
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--sl-text-muted)]">{t.countdown.timezoneLabel}</p>
              <p className="font-mono-num mt-1.5 text-sm font-medium text-[var(--sl-text)]">
                {event.timezone}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--sl-text-muted)]">
                {countdown.turningAge ? t.countdown.turningAgeLabel : t.brand.tagline}
              </p>
              <p className="mt-1.5 text-sm font-medium text-[var(--sl-text)]">
                {countdown.turningAge
                  ? `${countdown.turningAge} ${t.common.yearsOld}`
                  : t.countdown.annualRenewalNote}
              </p>
            </div>
          </div>

          {countdown.isLeapDayAdjusted && (
            <p className="text-xs text-[var(--sl-text-muted)]">{t.countdown.leapYearNote}</p>
          )}
          {nextYearScheduled && (
            <p className="text-sm text-[var(--sl-text)]">
              {t.countdown.birthday.nextYearScheduled} {countdown.targetYear}.
            </p>
          )}
        </section>
      )}

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="siku-surface-soft rounded-2xl p-6 lg:col-span-8 md:p-8">
          <p className="text-xs text-[var(--sl-text-muted)]">{t.countdown.personalMessageTitle}</p>
          <blockquote className="font-display mt-3 text-xl leading-relaxed font-medium text-[var(--sl-text)] md:text-2xl">
            « {event.personalMessage || t.countdown.birthday.wishLine} »
          </blockquote>
        </div>

        <div className="flex flex-col justify-center gap-3 lg:col-span-4">
          <button
            type="button"
            onClick={() => onNavigate('memories')}
            className="siku-btn-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold whitespace-nowrap"
          >
            <Images className="h-4 w-4" />
            <span>{t.countdown.goToMemories}</span>
          </button>

          {!isGuestView && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('share')}
                className="siku-btn-secondary inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium whitespace-nowrap"
              >
                <Share2 className="h-4 w-4" />
                <span>{t.countdown.goToShare}</span>
              </button>
              <button
                type="button"
                onClick={onEditEvent}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--sl-border)] px-5 py-2.5 text-sm font-medium text-[var(--sl-text-muted)] transition-colors hover:border-[var(--sl-border-strong)] hover:text-[var(--sl-text)] whitespace-nowrap"
              >
                <Edit3 className="h-4 w-4" />
                <span>{t.countdown.editEvent}</span>
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
};
