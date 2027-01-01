import React, {useEffect, useRef, useState} from 'react';
import QRCode from 'qrcode';
import {Download} from 'lucide-react';
import {EXTRA_TRANSLATIONS} from '../i18n/extraTranslations';
import {formatMonthDay} from '../i18n/translations';
import type {EventRecord, Language} from '../types/siku';

interface QRCodeCardProps {
  url: string;
  event: EventRecord;
  language: Language;
  onDownloaded?: (message: string) => void;
}

export const QRCodeCard: React.FC<QRCodeCardProps> = ({
  url,
  event,
  language,
  onDownloaded,
}) => {
  const tx = EXTRA_TRANSLATIONS[language];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !url) return;
    QRCode.toCanvas(
      canvas,
      url,
      {
        width: 240,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#0B1220',
          light: '#FFFFFF',
        },
      },
      () => {
        // Rendered cleanly onto canvas
      },
    );
  }, [url]);

  const handleDownloadPng = async () => {
    if (!url || downloading) return;
    setDownloading(true);
    try {
      await document.fonts?.ready;
      const exportCanvas = document.createElement('canvas');
      const W = 720;
      const H = 900;
      exportCanvas.width = W;
      exportCanvas.height = H;
      const ctx = exportCanvas.getContext('2d');
      if (!ctx) return;

      // Clean white printable card background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, W, H);

      // Subtle dark architectural frame
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 24, W - 48, H - 48);

      // Brand wordmark
      ctx.fillStyle = '#0B1220';
      ctx.textAlign = 'center';
      ctx.font = '700 28px "Bricolage Grotesque", sans-serif';
      ctx.fillText('SIKU LAKO', W / 2, 92);

      // Generate high-res QR bitmap
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, url, {
        width: 520,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#0B1220',
          light: '#FFFFFF',
        },
      });
      ctx.drawImage(qrCanvas, (W - 520) / 2, 130, 520, 520);

      // Event details below QR
      ctx.fillStyle = '#0B1220';
      ctx.font = '700 32px "Bricolage Grotesque", sans-serif';
      const displayName =
        event.fullName.length > 28 ? `${event.fullName.slice(0, 27)}…` : event.fullName;
      ctx.fillText(displayName, W / 2, 718);

      ctx.fillStyle = '#475569';
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      const dateStr = formatMonthDay(event.eventDay, event.eventMonth, language);
      ctx.fillText(`${event.eventTitle} · ${dateStr}`, W / 2, 758);

      ctx.fillStyle = '#64748B';
      ctx.font = '500 18px "Oxanium", sans-serif';
      ctx.fillText('Your day. Your moment.', W / 2, 822);

      const dataUrl = exportCanvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `siku-lako-qr-${event.slug || 'event'}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      onDownloaded?.(tx.qr.downloadedNotice);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="siku-surface space-y-5 rounded-3xl p-6">
      <div className="space-y-1">
        <h2 className="sl-h3 text-[var(--sl-text)]">{tx.qr.title}</h2>
        <p className="text-xs leading-relaxed text-[var(--sl-text-muted)]">{tx.qr.subtitle}</p>
      </div>

      {/* Always-light quiet-zone backing guarantees reliable scanning even on dark themes */}
      <div className="mx-auto flex w-fit items-center justify-center rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-black/10">
        <canvas
          ref={canvasRef}
          width={240}
          height={240}
          className="block h-[210px] w-[210px] sm:h-[224px] sm:w-[224px]"
          aria-label={`QR code ${event.fullName}`}
        />
      </div>

      <p className="text-center text-[11px] text-[var(--sl-text-muted)]">{tx.qr.scanHint}</p>

      <button
        type="button"
        onClick={handleDownloadPng}
        disabled={downloading}
        className="siku-btn-secondary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap disabled:opacity-60"
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>{tx.qr.downloadBtn}</span>
      </button>
    </section>
  );
};
