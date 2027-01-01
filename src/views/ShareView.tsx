import React, {useMemo, useState} from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  RefreshCw,
  Share2,
  Shield,
  Smartphone,
} from 'lucide-react';
import {OfficialCoverArt} from '../components/OfficialCoverArt';
import {QRCodeCard} from '../components/QRCodeCard';
import {WhatsAppCardStudio} from '../components/WhatsAppCardStudio';
import {EXTRA_TRANSLATIONS} from '../i18n/extraTranslations';
import {formatMonthDay, type TranslationDict} from '../i18n/translations';
import type {
  CountdownResult,
  CustomThemeConfig,
  EventRecord,
  Language,
  ThemeId,
} from '../types/siku';
import {generateSecureToken} from '../utils/dateCountdown';
import {buildPortableShareUrl} from '../utils/portableLinks';

interface ShareViewProps {
  t: TranslationDict;
  language: Language;
  event: EventRecord;
  countdown: CountdownResult;
  themeId: ThemeId;
  customTheme: CustomThemeConfig;
  onUpdateEvent: (updated: EventRecord) => Promise<void>;
  onPreviewGuest: () => void;
}

export const ShareView: React.FC<ShareViewProps> = ({
  t,
  language,
  event,
  countdown,
  themeId,
  customTheme,
  onUpdateEvent,
  onPreviewGuest,
}) => {
  const tx = EXTRA_TRANSLATIONS[language];
  const [copiedType, setCopiedType] = useState<'link' | 'msg' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cardStudioOpen, setCardStudioOpen] = useState(false);

  const shareUrl = useMemo(
    () => buildPortableShareUrl(event, themeId, customTheme),
    [event, themeId, customTheme],
  );
  const formattedDate = formatMonthDay(event.eventDay, event.eventMonth, language);
  const invitationText = t.share.invitationTemplate
    .replace('{name}', event.fullName)
    .replace('{date}', formattedDate)
    .replace('{url}', shareUrl);

  const showTempNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const copyToClipboard = async (text: string, type: 'link' | 'msg') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopiedType(type);
    window.setTimeout(() => setCopiedType(null), 2200);
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${event.fullName} — SIKU LAKO`,
          text: invitationText,
          url: shareUrl,
        });
        return;
      } catch {
        return;
      }
    }
    await copyToClipboard(shareUrl, 'link');
    showTempNotice(t.share.nativeShareUnsupported);
  };

  const handleWhatsAppShare = () => {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(invitationText)}`;
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const updateShareField = async (patch: Partial<EventRecord['share']>) => {
    await onUpdateEvent({
      ...event,
      share: {...event.share, ...patch, updatedAt: new Date().toISOString()},
      updatedAt: new Date().toISOString(),
    });
  };

  const handleRevokeToken = async () => {
    const newToken = generateSecureToken(18);
    await onUpdateEvent({
      ...event,
      share: {
        ...event.share,
        token: newToken,
        revokedTokens: [...event.share.revokedTokens, event.share.token],
        updatedAt: new Date().toISOString(),
      },
      updatedAt: new Date().toISOString(),
    });
    showTempNotice(t.share.revokedSuccess);
  };

  return (
    <div className="siku-enter space-y-10">
      <header className="space-y-2">
        <h1 className="sl-h1 text-[var(--sl-text)]">{t.share.title}</h1>
        <p className="max-w-2xl text-sm text-[var(--sl-text-muted)]">{t.share.subtitle}</p>
      </header>

      {notice && (
        <div
          role="status"
          className="siku-surface rounded-xl px-4 py-3 text-sm font-medium text-[var(--sl-text)]"
        >
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="siku-surface space-y-5 rounded-3xl p-6 md:p-8">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="share-link-input" className="text-xs text-[var(--sl-text-muted)]">
                  {tx.portableShare.autonomousTitle}
                </label>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="share-link-input"
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="siku-input font-mono-num min-h-[44px] flex-1 rounded-xl px-4 py-2 text-xs sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(shareUrl, 'link')}
                  className="siku-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold whitespace-nowrap"
                >
                  {copiedType === 'link' ? (
                    <>
                      <Check className="h-4 w-4 shrink-0" />
                      <span>{t.common.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 shrink-0" />
                      <span>{t.share.copyLink}</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs leading-relaxed text-[var(--sl-text-muted)]">
                {tx.portableShare.autonomousNote}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="siku-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>{t.share.whatsappBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleNativeShare}
                className="siku-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium whitespace-nowrap"
              >
                <Share2 className="h-4 w-4 shrink-0" />
                <span>{t.share.nativeShareBtn}</span>
              </button>

              <button
                type="button"
                onClick={onPreviewGuest}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--sl-border)] px-4 py-2.5 text-sm font-medium text-[var(--sl-text-muted)] transition-colors hover:border-[var(--sl-border-strong)] hover:text-[var(--sl-text)] whitespace-nowrap"
              >
                <ExternalLink className="h-4 w-4 shrink-0" />
                <span>{t.share.openPreviewBtn}</span>
              </button>
            </div>

            <div className="space-y-2 border-t border-[var(--sl-border)] pt-5">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="invitation-msg" className="text-xs text-[var(--sl-text-muted)]">
                  {t.share.invitationLabel}
                </label>
                <button
                  type="button"
                  onClick={() => copyToClipboard(invitationText, 'msg')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--sl-accent)] hover:opacity-80"
                >
                  {copiedType === 'msg' ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>{t.common.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{t.share.copyMessage}</span>
                    </>
                  )}
                </button>
              </div>
              <textarea
                id="invitation-msg"
                readOnly
                value={invitationText}
                rows={3}
                className="siku-input w-full rounded-xl px-4 py-3 text-sm leading-relaxed"
              />
            </div>
          </section>

          {/* WhatsApp 9:16 Card Studio Launcher */}
          <section className="siku-surface flex flex-col justify-between gap-5 rounded-3xl p-6 sm:flex-row sm:items-center md:p-7">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-[var(--sl-accent)]">
                <Smartphone className="h-4 w-4 shrink-0" />
                <span className="text-xs font-semibold tracking-wide uppercase">9:16 · 1080×1920</span>
              </div>
              <h2 className="sl-h3 text-[var(--sl-text)]">{tx.cardStudio.title}</h2>
              <p className="max-w-md text-xs leading-relaxed text-[var(--sl-text-muted)]">
                {tx.cardStudio.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCardStudioOpen(true)}
              className="siku-btn-primary inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap"
            >
              {tx.cardStudio.openBtn}
            </button>
          </section>

          <section className="siku-surface space-y-5 rounded-3xl p-6 md:p-8">
            <h2 className="sl-h2 text-[var(--sl-text)]">{t.share.controlsTitle}</h2>

            <div className="divide-y divide-[var(--sl-border)]">
              <ToggleRow
                label={t.share.enableSharing}
                description={t.share.enableSharingDesc}
                checked={event.share.enabled}
                onChange={(val) => updateShareField({enabled: val})}
              />
              <ToggleRow
                label={t.share.viewOnly}
                description={t.share.viewOnlyDesc}
                checked={event.share.viewOnly}
                onChange={(val) => updateShareField({viewOnly: val})}
              />
              <ToggleRow
                label={t.share.allowDownload}
                description={t.share.allowDownloadDesc}
                checked={event.share.allowDownload}
                onChange={(val) => updateShareField({allowDownload: val})}
              />
            </div>

            <div className="border-t border-[var(--sl-border)] pt-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[var(--sl-text)]">
                    {t.share.revokeTitle}
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--sl-text-muted)]">
                    {t.share.revokeDesc}
                  </p>
                  {event.share.revokedTokens.length > 0 && (
                    <p className="font-mono-num pt-1 text-xs text-[var(--sl-text-muted)]">
                      {event.share.revokedTokens.length} {t.share.revokedCount}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleRevokeToken}
                  className="siku-btn-secondary inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>{t.share.revokeBtn}</span>
                </button>
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:col-span-5">
          <QRCodeCard
            url={shareUrl}
            event={event}
            language={language}
            onDownloaded={showTempNotice}
          />

          <div className="siku-surface overflow-hidden rounded-3xl p-4">
            <p className="px-2 pb-3 text-xs text-[var(--sl-text-muted)]">
              {t.share.previewCardTitle}
            </p>
            <div className="overflow-hidden rounded-2xl border border-[var(--sl-border)] bg-[var(--sl-surface-elevated)]">
              <OfficialCoverArt
                coverMode={event.coverMode}
                customCoverDataUrl={event.customCoverDataUrl}
                title={event.fullName}
                subtitle={`${event.eventTitle} · ${formattedDate}`}
                compact
                className="h-44 w-full"
              />
              <div className="space-y-1.5 p-4">
                <p className="text-xs text-[var(--sl-text-muted)]">
                  SIKU LAKO · {t.brand.tagline}
                </p>
                <p className="sl-h3 text-[var(--sl-text)]">{event.fullName}</p>
                <p className="line-clamp-2 text-xs leading-relaxed text-[var(--sl-text-muted)]">
                  {event.personalMessage}
                </p>
              </div>
            </div>
          </div>

          <div className="siku-surface-soft flex items-start gap-3 rounded-2xl p-5">
            <Shield className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sl-accent)]" />
            <p className="text-xs leading-relaxed text-[var(--sl-text-muted)]">
              {t.share.privacyNote}
            </p>
          </div>
        </aside>
      </div>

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

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({label, description, checked, onChange}) => (
  <label className="flex min-h-[64px] cursor-pointer items-center justify-between gap-4 py-4">
    <div className="space-y-0.5">
      <p className="text-sm font-medium text-[var(--sl-text)]">{label}</p>
      <p className="text-xs text-[var(--sl-text-muted)]">{description}</p>
    </div>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="h-5 w-5 shrink-0 cursor-pointer accent-[var(--sl-accent)]"
    />
  </label>
);
