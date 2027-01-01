import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Download, Share2, X} from 'lucide-react';
import {EXTRA_TRANSLATIONS} from '../i18n/extraTranslations';
import {formatMonthDay} from '../i18n/translations';
import {resolveThemePalette} from '../theme/themes';
import type {
  CountdownResult,
  CustomThemeConfig,
  EventRecord,
  Language,
  ThemeId,
  ThemePalette,
} from '../types/siku';
import {pad2} from '../utils/dateCountdown';

interface WhatsAppCardStudioProps {
  open: boolean;
  onClose: () => void;
  event: EventRecord;
  countdown: CountdownResult;
  language: Language;
  themeId: ThemeId;
  customTheme: CustomThemeConfig;
}

const CARD_W = 1080;
const CARD_H = 1920;

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(' ');
        current = rest;
        break;
      }
      current = words[i];
    }
  }
  if (current) {
    let last = current;
    while (last.length > 3 && ctx.measureText(last).width > maxWidth) {
      last = `${last.slice(0, -2)}…`;
    }
    lines.push(last);
  }
  return lines.slice(0, maxLines);
}

function drawMonogram(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  strokeColor: string,
  accentColor: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';

  // Upper opposing arc
  ctx.beginPath();
  ctx.arc(0, 0, 26, Math.PI * 1.12, Math.PI * 1.92);
  ctx.stroke();

  // Lower opposing arc
  ctx.beginPath();
  ctx.arc(0, 0, 26, Math.PI * 0.12, Math.PI * 0.92);
  ctx.stroke();

  // Meridian center dot
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function renderCardToCanvas(
  canvas: HTMLCanvasElement,
  options: {
    palette: ThemePalette;
    mode: 'countdown' | 'birthday';
    event: EventRecord;
    countdown: CountdownResult;
    dateLabel: string;
    daysLeftLabel: string;
    birthdayLine: string;
    showMessage: boolean;
    showDate: boolean;
    showFooter: boolean;
  },
) {
  const {
    palette,
    mode,
    event,
    countdown,
    dateLabel,
    daysLeftLabel,
    birthdayLine,
    showMessage,
    showDate,
    showFooter,
  } = options;

  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Gradient architectural backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  bgGrad.addColorStop(0, palette.coverStart);
  bgGrad.addColorStop(0.55, palette.coverMid);
  bgGrad.addColorStop(1, palette.coverEnd);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Subtle concentric architectural rings
  ctx.save();
  ctx.strokeStyle = palette.coverStroke;
  ctx.globalAlpha = 0.24;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CARD_W * 0.5, CARD_H * 0.44, 420, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.14;
  ctx.beginPath();
  ctx.arc(CARD_W * 0.5, CARD_H * 0.44, 590, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Inner editorial hairline frame
  ctx.save();
  ctx.strokeStyle = palette.coverStroke;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, CARD_W - 112, CARD_H - 112);
  ctx.restore();

  // Top monogram + SIKU LAKO wordmark
  drawMonogram(ctx, CARD_W / 2, 190, 1.15, palette.coverText, palette.accent);
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.coverText;
  ctx.font = '700 32px "Bricolage Grotesque", sans-serif';
  ctx.fillText('SIKU LAKO', CARD_W / 2, 272);

  // Event title kicker
  ctx.fillStyle = palette.coverMuted;
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(event.eventTitle.toUpperCase(), CARD_W / 2, 415);

  // Central hero focal point
  if (mode === 'birthday') {
    ctx.fillStyle = palette.accent;
    ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(birthdayLine.toUpperCase(), CARD_W / 2, 650);

    ctx.fillStyle = palette.coverText;
    ctx.font = '700 90px "Bricolage Grotesque", sans-serif';
    const nameLines = wrapLines(ctx, event.fullName, CARD_W - 190, 3);
    let y = 795;
    for (const line of nameLines) {
      ctx.fillText(line, CARD_W / 2, y);
      y += 108;
    }
  } else {
    // Large tabular days counter
    const daysText = pad2(countdown.days);
    ctx.fillStyle = palette.coverText;
    ctx.font = '600 248px "Oxanium", sans-serif';
    ctx.fillText(daysText, CARD_W / 2, 790);

    ctx.fillStyle = palette.accent;
    ctx.font = '600 30px "Oxanium", sans-serif';
    ctx.fillText(daysLeftLabel, CARD_W / 2, 868);

    // Subtle divider rule
    ctx.strokeStyle = palette.coverStroke;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(CARD_W / 2 - 90, 940);
    ctx.lineTo(CARD_W / 2 + 90, 940);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Name below divider
    ctx.fillStyle = palette.coverText;
    ctx.font = '700 66px "Bricolage Grotesque", sans-serif';
    const nameLines = wrapLines(ctx, event.fullName, CARD_W - 200, 2);
    let y = 1048;
    for (const line of nameLines) {
      ctx.fillText(line, CARD_W / 2, y);
      y += 82;
    }
  }

  // Optional Date
  if (showDate) {
    ctx.fillStyle = palette.coverMuted;
    ctx.font = '500 34px "Oxanium", sans-serif';
    ctx.fillText(`${dateLabel} · ${countdown.targetYear}`, CARD_W / 2, 1265);
  }

  // Optional personal message
  if (showMessage && event.personalMessage.trim()) {
    ctx.fillStyle = palette.coverText;
    ctx.globalAlpha = 0.88;
    ctx.font = '400 36px "Plus Jakarta Sans", sans-serif';
    const quoteLines = wrapLines(ctx, `« ${event.personalMessage} »`, CARD_W - 220, 4);
    let qy = showDate ? 1390 : 1320;
    for (const line of quoteLines) {
      ctx.fillText(line, CARD_W / 2, qy);
      qy += 54;
    }
    ctx.globalAlpha = 1;
  }

  // Footer
  if (showFooter) {
    ctx.fillStyle = palette.coverMuted;
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Your day. Your moment.', CARD_W / 2, CARD_H - 135);
  }
}

export const WhatsAppCardStudio: React.FC<WhatsAppCardStudioProps> = ({
  open,
  onClose,
  event,
  countdown,
  language,
  themeId,
  customTheme,
}) => {
  const tx = EXTRA_TRANSLATIONS[language];
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<'countdown' | 'birthday'>(
    countdown.isBirthdayToday ? 'birthday' : 'countdown',
  );
  const [paletteChoice, setPaletteChoice] = useState<'active' | 'official'>('active');
  const [showMessage, setShowMessage] = useState(true);
  const [showDate, setShowDate] = useState(true);
  const [showFooter, setShowFooter] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const selectedPalette =
    paletteChoice === 'official'
      ? resolveThemePalette('midnight-titanium', customTheme)
      : resolveThemePalette(themeId, customTheme);

  const dateLabel = formatMonthDay(event.eventDay, event.eventMonth, language);

  const draw = useCallback(async () => {
    const canvas = previewRef.current;
    if (!canvas) return;
    await document.fonts?.ready;
    renderCardToCanvas(canvas, {
      palette: selectedPalette,
      mode,
      event,
      countdown,
      dateLabel,
      daysLeftLabel: tx.cardStudio.daysLeftLabel,
      birthdayLine: tx.cardStudio.birthdayLine,
      showMessage,
      showDate,
      showFooter,
    });
  }, [
    selectedPalette,
    mode,
    event,
    countdown,
    dateLabel,
    tx.cardStudio.daysLeftLabel,
    tx.cardStudio.birthdayLine,
    showMessage,
    showDate,
    showFooter,
  ]);

  useEffect(() => {
    if (!open) return;
    draw();
  }, [open, draw]);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 3600);
  };

  const handleDownload = async () => {
    const canvas = previewRef.current;
    if (!canvas || busy) return;
    setBusy(true);
    try {
      await draw();
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `siku-lako-status-${event.slug || 'card'}-${mode}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      flash(tx.cardStudio.downloadedNotice);
    } finally {
      setBusy(false);
    }
  };

  const handleShare = async () => {
    const canvas = previewRef.current;
    if (!canvas || busy) return;
    setBusy(true);
    try {
      await draw();
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png'),
      );
      if (blob && typeof navigator !== 'undefined' && navigator.canShare) {
        const file = new File([blob], `siku-lako-status-${event.slug || 'card'}.png`, {
          type: 'image/png',
        });
        if (navigator.canShare({files: [file]})) {
          await navigator.share({
            files: [file],
            title: `${event.fullName} — SIKU LAKO`,
          });
          return;
        }
      }
      await handleDownload();
      flash(tx.cardStudio.shareFallbackNotice);
    } catch {
      // User cancelled share dialog
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 backdrop-blur-sm sm:p-6"
      style={{backgroundColor: 'var(--sl-overlay-bg)'}}
      role="dialog"
      aria-modal="true"
      aria-label={tx.cardStudio.title}
    >
      <div className="siku-surface-elevated flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl">
        <header className="flex items-center justify-between gap-4 border-b border-[var(--sl-border)] px-5 py-4 sm:px-6">
          <div>
            <h2 className="sl-h3 text-[var(--sl-text)]">{tx.cardStudio.title}</h2>
            <p className="mt-0.5 text-xs text-[var(--sl-text-muted)]">{tx.cardStudio.statusHint}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tx.cardStudio.closeBtn}
            className="siku-btn-secondary flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-5 sm:p-6 md:grid-cols-12">
          {/* Live 9:16 preview */}
          <div className="flex flex-col items-center justify-center md:col-span-5">
            <div className="w-full max-w-[260px] overflow-hidden rounded-2xl border border-[var(--sl-border-strong)] shadow-xl">
              <canvas
                ref={previewRef}
                width={CARD_W}
                height={CARD_H}
                className="block aspect-[9/16] h-auto w-full"
              />
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col justify-between gap-6 md:col-span-7">
            <div className="space-y-5">
              {notice && (
                <div
                  role="status"
                  className="siku-surface-soft rounded-xl px-4 py-2.5 text-xs font-medium text-[var(--sl-text)]"
                >
                  {notice}
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs font-medium text-[var(--sl-text-muted)]">
                  {tx.cardStudio.modeLabel}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMode('countdown')}
                    className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                      mode === 'countdown' ? 'siku-btn-primary' : 'siku-btn-secondary'
                    }`}
                  >
                    {tx.cardStudio.modeCountdown}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('birthday')}
                    className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                      mode === 'birthday' ? 'siku-btn-primary' : 'siku-btn-secondary'
                    }`}
                  >
                    {tx.cardStudio.modeBirthday}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-[var(--sl-text-muted)]">
                  {tx.cardStudio.paletteLabel}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaletteChoice('active')}
                    className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                      paletteChoice === 'active' ? 'siku-btn-primary' : 'siku-btn-secondary'
                    }`}
                  >
                    {tx.cardStudio.paletteActive}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaletteChoice('official')}
                    className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                      paletteChoice === 'official' ? 'siku-btn-primary' : 'siku-btn-secondary'
                    }`}
                  >
                    {tx.cardStudio.paletteOfficial}
                  </button>
                </div>
              </div>

              <div className="divide-y divide-[var(--sl-border)] border-y border-[var(--sl-border)]">
                <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-4 py-2.5">
                  <span className="text-sm text-[var(--sl-text)]">{tx.cardStudio.showDate}</span>
                  <input
                    type="checkbox"
                    checked={showDate}
                    onChange={(e) => setShowDate(e.target.checked)}
                    className="h-5 w-5 cursor-pointer accent-[var(--sl-accent)]"
                  />
                </label>
                <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-4 py-2.5">
                  <span className="text-sm text-[var(--sl-text)]">{tx.cardStudio.showMessage}</span>
                  <input
                    type="checkbox"
                    checked={showMessage}
                    onChange={(e) => setShowMessage(e.target.checked)}
                    className="h-5 w-5 cursor-pointer accent-[var(--sl-accent)]"
                  />
                </label>
                <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-4 py-2.5">
                  <span className="text-sm text-[var(--sl-text)]">{tx.cardStudio.showFooter}</span>
                  <input
                    type="checkbox"
                    checked={showFooter}
                    onChange={(e) => setShowFooter(e.target.checked)}
                    className="h-5 w-5 cursor-pointer accent-[var(--sl-accent)]"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleDownload}
                disabled={busy}
                className="siku-btn-primary inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap disabled:opacity-60"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>{tx.cardStudio.downloadBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                disabled={busy}
                className="siku-btn-secondary inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium whitespace-nowrap disabled:opacity-60"
              >
                <Share2 className="h-4 w-4 shrink-0" />
                <span>{tx.cardStudio.shareBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
