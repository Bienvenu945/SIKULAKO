import React from 'react';
import {
  Bell,
  Calendar,
  ChevronRight,
  Eye,
  Info,
  LogOut,
  MessageSquareHeart,
  Palette,
  User,
  UserPlus,
} from 'lucide-react';
import {LanguageSelector} from '../components/LanguageSelector';
import {PWAInstallButton} from '../components/PWAInstallButton';
import {EXTRA_TRANSLATIONS} from '../i18n/extraTranslations';
import type {TranslationDict} from '../i18n/translations';
import type {AppView, Language} from '../types/siku';

interface SettingsHubViewProps {
  t: TranslationDict;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onNavigate: (view: AppView) => void;
  demoModeActive?: boolean;
  onEditActiveEvent: () => void;
  onStartOnboarding: () => void;
  onEnterDemo: () => void;
  onExitDemo: () => void;
  onNotify?: (message: string) => void;
}

export const SettingsHubView: React.FC<SettingsHubViewProps> = ({
  t,
  language,
  onLanguageChange,
  onNavigate,
  demoModeActive = false,
  onEditActiveEvent,
  onStartOnboarding,
  onEnterDemo,
  onExitDemo,
  onNotify,
}) => {
  const tx = EXTRA_TRANSLATIONS[language];

  return (
    <div className="siku-enter space-y-10">
      <header className="space-y-2">
        <h1 className="sl-h1 text-[var(--sl-text)]">{t.settings.title}</h1>
        <p className="max-w-xl text-sm text-[var(--sl-text-muted)]">{t.settings.subtitle}</p>
      </header>

      <section className="siku-surface space-y-4 rounded-3xl p-6 md:p-8">
        <div className="space-y-1">
          <h2 className="sl-h2 text-[var(--sl-text)]">{t.settings.languageSection}</h2>
          <p className="text-sm text-[var(--sl-text-muted)]">{t.settings.languageDesc}</p>
        </div>
        <LanguageSelector value={language} onChange={onLanguageChange} variant="detailed" />
      </section>

      <section className="siku-surface divide-y divide-[var(--sl-border)] overflow-hidden rounded-3xl">
        <SettingsRow
          icon={<Palette className="h-5 w-5" />}
          title={tx.themes.title}
          description={tx.themes.subtitle}
          onClick={() => onNavigate('themes')}
        />
        <SettingsRow
          icon={<MessageSquareHeart className="h-5 w-5" />}
          title={tx.wishes.title}
          description={tx.wishes.subtitle}
          onClick={() => onNavigate('wishes')}
        />
        <SettingsRow
          icon={<UserPlus className="h-5 w-5" />}
          title={tx.setupMySpace}
          description={tx.onboarding.subtitle}
          onClick={onStartOnboarding}
        />
        {demoModeActive ? (
          <SettingsRow
            icon={<LogOut className="h-5 w-5" />}
            title={tx.demoMode.exitBtn}
            description={tx.demoMode.banner}
            onClick={onExitDemo}
          />
        ) : (
          <SettingsRow
            icon={<Eye className="h-5 w-5" />}
            title={tx.demoMode.openBtn}
            description={tx.demoMode.openDesc}
            onClick={onEnterDemo}
          />
        )}
        <SettingsRow
          icon={<Calendar className="h-5 w-5" />}
          title={t.settings.eventSection}
          description={t.settings.eventDesc}
          onClick={onEditActiveEvent}
        />
        <SettingsRow
          icon={<Bell className="h-5 w-5" />}
          title={t.settings.notificationsSection}
          description={t.settings.notificationsDesc}
          onClick={() => onNavigate('notifications')}
        />
        {!demoModeActive && (
          <>
            <SettingsRow
              icon={<User className="h-5 w-5" />}
              title={t.settings.accountSection}
              description={t.settings.accountDesc}
              onClick={() => onNavigate('account')}
            />
            <SettingsRow
              icon={<Info className="h-5 w-5" />}
              title={t.about.title}
              description={t.about.footerCredit}
              onClick={() => onNavigate('about')}
            />
          </>
        )}
      </section>

      <section className="siku-surface space-y-4 rounded-3xl p-6 md:p-8">
        <div className="space-y-1">
          <h2 className="sl-h2 text-[var(--sl-text)]">{t.settings.pwaSection}</h2>
          <p className="text-sm text-[var(--sl-text-muted)]">{t.settings.pwaDesc}</p>
        </div>
        <PWAInstallButton t={t} variant="card" onUnavailable={onNotify} />
      </section>
    </div>
  );
};

interface SettingsRowProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}

const SettingsRow: React.FC<SettingsRowProps> = ({icon, title, description, onClick}) => (
  <button
    type="button"
    onClick={onClick}
    className="flex min-h-[72px] w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-[var(--sl-subtle-tint)]"
  >
    <div className="flex items-center gap-4">
      <div className="siku-surface-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--sl-text)]">
        {icon}
      </div>
      <div>
        <p className="text-sm font-semibold text-[var(--sl-text)]">{title}</p>
        <p className="mt-0.5 line-clamp-1 text-xs text-[var(--sl-text-muted)]">{description}</p>
      </div>
    </div>
    <ChevronRight className="h-5 w-5 shrink-0 text-[var(--sl-text-muted)]" />
  </button>
);
