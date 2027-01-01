import React, {useState} from 'react';
import {Check, Download, Loader2, Smartphone} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import type {TranslationDict} from '../i18n/translations';

interface PWAInstallButtonProps {
  t: TranslationDict;
  variant?: 'header' | 'button' | 'card';
  onUnavailable?: (message: string) => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  t,
  variant = 'button',
  onUnavailable,
}) => {
  const {isInstalled, isIOS, install} = usePWAInstall();
  const [installing, setInstalling] = useState(false);

  const handleInstallClick = async () => {
    if (installing) return;
    setInstalling(true);
    try {
      const result = await install();
      if (result === 'unavailable' && onUnavailable) {
        onUnavailable(isIOS ? `${t.pwa.iosStep1} ${t.pwa.iosStep2}` : t.pwa.desktopGuideDesc);
      }
    } finally {
      setInstalling(false);
    }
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
          disabled={installing}
          onClick={() => {
            void handleInstallClick();
          }}
          className="siku-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap disabled:opacity-70"
        >
          {installing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isIOS ? (
            <Smartphone className="h-4 w-4" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          <span>{t.pwa.installBtn}</span>
        </button>
      </div>
    );
  }

  if (isInstalled) {
    return null;
  }

  if (variant === 'header') {
    return (
      <button
        type="button"
        disabled={installing}
        onClick={() => {
          void handleInstallClick();
        }}
        aria-label={t.pwa.installBtn}
        title={t.pwa.installBtn}
        className="siku-btn-secondary inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium whitespace-nowrap sm:px-3.5 disabled:opacity-70"
      >
        {installing ? (
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
        ) : (
          <Download className="h-3.5 w-3.5 shrink-0" />
        )}
        <span className="hidden sm:inline">{t.pwa.installShort}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={installing}
      onClick={() => {
        void handleInstallClick();
      }}
      className="siku-btn-secondary inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap disabled:opacity-70"
    >
      {installing ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
      ) : (
        <Download className="h-4 w-4 shrink-0" />
      )}
      <span>{t.pwa.installShort}</span>
    </button>
  );
};
