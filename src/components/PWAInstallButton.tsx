import React, {useState} from 'react';
import {Check, Download, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import type {TranslationDict} from '../i18n/translations';

interface PWAInstallButtonProps {
  t: TranslationDict;
  variant?: 'button' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({t, variant = 'button'}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  if (variant === 'card') {
    if (isInstalled) {
      return (
        <div className="siku-surface-soft flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[var(--sl-text)]">
          <Check className="h-4 w-4 shrink-0 text-[var(--sl-accent)]" />
          <span>{t.pwa.alreadyStandalone}</span>
        </div>
      );
    }

    return (
      <>
        <div className="space-y-4">
          <ul className="space-y-2 text-sm text-[var(--sl-text-muted)]">
            <li className="flex items-center gap-2.5">
              <span className="h-1 w-1 rounded-full bg-[var(--sl-accent)]" aria-hidden="true" />
              {t.pwa.benefitHomeScreen}
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-1 w-1 rounded-full bg-[var(--sl-accent)]" aria-hidden="true" />
              {t.pwa.benefitFast}
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-1 w-1 rounded-full bg-[var(--sl-accent)]" aria-hidden="true" />
              {t.pwa.benefitOffline}
            </li>
          </ul>
          <button
            type="button"
            onClick={handleInstallClick}
            className="siku-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap"
          >
            {isIOS ? <Smartphone className="h-4 w-4" /> : <Download className="h-4 w-4" />}
            <span>{isIOS ? t.pwa.iosBtn : t.pwa.installBtn}</span>
          </button>
        </div>

        {showGuide && (
          <InstallGuideModal t={t} isIOS={isIOS} onClose={() => setShowGuide(false)} />
        )}
      </>
    );
  }

  if (isInstalled) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="siku-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>{isIOS ? t.pwa.iosBtn : t.pwa.installShort}</span>
      </button>

      {showGuide && (
        <InstallGuideModal t={t} isIOS={isIOS} onClose={() => setShowGuide(false)} />
      )}
    </>
  );
};

interface InstallGuideModalProps {
  t: TranslationDict;
  isIOS: boolean;
  onClose: () => void;
}

const InstallGuideModal: React.FC<InstallGuideModalProps> = ({t, isIOS, onClose}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
    style={{backgroundColor: 'var(--sl-overlay-bg)'}}
    role="dialog"
    aria-modal="true"
    aria-label={isIOS ? t.pwa.iosTitle : t.pwa.desktopGuideTitle}
  >
    <div className="siku-surface-elevated w-full max-w-md rounded-2xl p-6">
      <div className="flex items-start justify-between gap-4">
        <h3 className="sl-h3 text-[var(--sl-text)]">
          {isIOS ? t.pwa.iosTitle : t.pwa.desktopGuideTitle}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[var(--sl-text-muted)] hover:text-[var(--sl-text)]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {isIOS ? (
        <ol className="mt-5 space-y-4 text-sm leading-relaxed text-[var(--sl-text)]">
          <li className="flex items-start gap-3">
            <span className="font-mono-num text-xs text-[var(--sl-text-muted)]">01.</span>
            <span>
              {t.pwa.iosStep1}{' '}
              <Share className="inline h-4 w-4 align-text-bottom" />
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="font-mono-num text-xs text-[var(--sl-text-muted)]">02.</span>
            <span>{t.pwa.iosStep2}</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="font-mono-num text-xs text-[var(--sl-text-muted)]">03.</span>
            <span>{t.pwa.iosStep3}</span>
          </li>
        </ol>
      ) : (
        <p className="mt-4 text-sm leading-relaxed text-[var(--sl-text-muted)]">
          {t.pwa.desktopGuideDesc}
        </p>
      )}

      <button
        type="button"
        onClick={onClose}
        className="siku-btn-primary mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold"
      >
        {t.common.close}
      </button>
    </div>
  </div>
);
