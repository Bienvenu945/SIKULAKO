import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Clock,
  Home,
  Images,
  Menu,
  Plus,
  Share2,
  ShieldOff,
  WifiOff,
} from 'lucide-react';
import {BrandMark} from './components/BrandMark';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {EXTRA_TRANSLATIONS} from './i18n/extraTranslations';
import {TRANSLATIONS} from './i18n/translations';
import {maybeSendDueReminder} from './services/notifications';
import {
  deleteEventAndMemories,
  deleteMemory,
  initializeAndLoadAll,
  resetDemoData,
  saveEvent,
  saveMemoriesBatch,
  saveMemory,
  saveSettings,
} from './services/storage';
import {applyThemeToDocument, resolveThemePalette} from './theme/themes';
import type {
  AppSettings,
  AppView,
  CustomThemeConfig,
  EventRecord,
  Language,
  MemoryItem,
  ThemeId,
} from './types/siku';
import {calculateCountdown} from './utils/dateCountdown';
import {AboutView} from './views/AboutView';
import {AccountView} from './views/AccountView';
import {CountdownView} from './views/CountdownView';
import {EventFormView} from './views/EventFormView';
import {HomeView} from './views/HomeView';
import {MemoriesView} from './views/MemoriesView';
import {NotificationsView} from './views/NotificationsView';
import {OnboardingView} from './views/OnboardingView';
import {SettingsHubView} from './views/SettingsHubView';
import {ShareView} from './views/ShareView';
import {ThemesView} from './views/ThemesView';

interface GuestLinkState {
  active: boolean;
  revoked: boolean;
  eventId: string | null;
}

export default function App() {
  const isOnline = useOnlineStatus();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [view, setView] = useState<AppView>('home');
  const [editingEventMode, setEditingEventMode] = useState<'create' | 'edit'>('create');
  const [now, setNow] = useState<Date>(() => new Date());
  const [forceNextYear, setForceNextYear] = useState(false);
  const [guestLink, setGuestLink] = useState<GuestLinkState>({
    active: false,
    revoked: false,
    eventId: null,
  });

  useEffect(() => {
    let mounted = true;
    initializeAndLoadAll()
      .then((data) => {
        if (!mounted) return;
        setEvents(data.events);
        setMemories(data.memories);
        setSettings(data.settings);
        document.documentElement.lang = data.settings.language;
        applyThemeToDocument(
          resolveThemePalette(data.settings.themeId, data.settings.customTheme),
        );

        const params = new URLSearchParams(window.location.search);
        const slugParam = params.get('e');
        const tokenParam = params.get('t');

        if (slugParam && tokenParam) {
          const matched = data.events.find((ev) => ev.slug === slugParam);
          if (
            matched &&
            matched.share.enabled &&
            matched.share.token === tokenParam &&
            !matched.share.revokedTokens.includes(tokenParam)
          ) {
            setGuestLink({active: true, revoked: false, eventId: matched.id});
            setView('countdown');
          } else {
            setGuestLink({active: true, revoked: true, eventId: null});
          }
        }
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Re-apply theme whenever settings change
  useEffect(() => {
    if (!settings) return;
    applyThemeToDocument(resolveThemePalette(settings.themeId, settings.customTheme));
  }, [settings?.themeId, settings?.customTheme]);

  // 1-second real-time countdown clock
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const language: Language = settings?.language ?? 'fr';
  const t = TRANSLATIONS[language];
  const tx = EXTRA_TRANSLATIONS[language];

  const activeEvent = useMemo(() => {
    if (events.length === 0) return null;
    if (guestLink.active && guestLink.eventId) {
      return events.find((e) => e.id === guestLink.eventId) ?? events[0];
    }
    return events.find((e) => e.id === settings?.activeEventId) ?? events[0];
  }, [events, settings, guestLink]);

  const activeMemories = useMemo(() => {
    if (!activeEvent) return [];
    return memories
      .filter((m) => m.eventId === activeEvent.id)
      .sort((a, b) => a.order - b.order);
  }, [memories, activeEvent]);

  const countdown = useMemo(() => {
    if (!activeEvent) return null;
    return calculateCountdown(activeEvent, now, forceNextYear);
  }, [activeEvent, now, forceNextYear]);

  useEffect(() => {
    if (!activeEvent || guestLink.active || loading) return;
    let cancelled = false;
    maybeSendDueReminder(activeEvent, language).then((notifiedKey) => {
      if (cancelled || !notifiedKey) return;
      const updated: EventRecord = {
        ...activeEvent,
        reminders: {...activeEvent.reminders, lastNotifiedKey: notifiedKey},
      };
      saveEvent(updated).then(() => {
        setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      });
    });
    return () => {
      cancelled = true;
    };
  }, [activeEvent?.id, loading, guestLink.active, language]);

  const navigate = useCallback((next: AppView) => {
    setView(next);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const handleLanguageChange = useCallback(
    async (lang: Language) => {
      if (!settings) return;
      const next: AppSettings = {...settings, language: lang};
      setSettings(next);
      document.documentElement.lang = lang;
      await saveSettings(next);
    },
    [settings],
  );

  const handleSelectTheme = useCallback(
    async (themeId: ThemeId) => {
      if (!settings) return;
      const next: AppSettings = {...settings, themeId};
      setSettings(next);
      applyThemeToDocument(resolveThemePalette(next.themeId, next.customTheme));
      await saveSettings(next);
    },
    [settings],
  );

  const handleSaveCustomTheme = useCallback(
    async (customTheme: CustomThemeConfig) => {
      if (!settings) return;
      const next: AppSettings = {...settings, themeId: 'custom', customTheme};
      setSettings(next);
      applyThemeToDocument(resolveThemePalette('custom', customTheme));
      await saveSettings(next);
    },
    [settings],
  );

  const handleSaveSettings = useCallback(async (next: AppSettings) => {
    setSettings(next);
    document.documentElement.lang = next.language;
    applyThemeToDocument(resolveThemePalette(next.themeId, next.customTheme));
    await saveSettings(next);
  }, []);

  const handleCompleteOnboarding = useCallback(
    async (newEvent: EventRecord, ownerCity: string) => {
      await saveEvent(newEvent);
      setEvents((prev) => [...prev, newEvent]);
      if (settings) {
        const nextSettings: AppSettings = {
          ...settings,
          activeEventId: newEvent.id,
          onboardingCompleted: true,
          owner: {
            ...settings.owner,
            displayName: newEvent.fullName,
            city: ownerCity || settings.owner.city,
          },
        };
        setSettings(nextSettings);
        await saveSettings(nextSettings);
      }
      setForceNextYear(false);
      navigate('countdown');
    },
    [settings, navigate],
  );

  const handleSkipOnboarding = useCallback(async () => {
    if (settings) {
      const nextSettings: AppSettings = {...settings, onboardingCompleted: true};
      setSettings(nextSettings);
      await saveSettings(nextSettings);
    }
    navigate('home');
  }, [settings, navigate]);

  const handleUpdateEvent = useCallback(async (updated: EventRecord) => {
    await saveEvent(updated);
    setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  }, []);

  const handleSaveEventForm = useCallback(
    async (record: EventRecord, setAsActive: boolean) => {
      await saveEvent(record);
      setEvents((prev) => {
        const exists = prev.some((e) => e.id === record.id);
        return exists ? prev.map((e) => (e.id === record.id ? record : e)) : [...prev, record];
      });
      if (settings && (setAsActive || editingEventMode === 'edit')) {
        const nextSettings: AppSettings = {
          ...settings,
          activeEventId: record.id,
          onboardingCompleted: true,
        };
        setSettings(nextSettings);
        await saveSettings(nextSettings);
      }
      setForceNextYear(false);
      navigate('countdown');
    },
    [settings, editingEventMode, navigate],
  );

  const handleDeleteEvent = useCallback(
    async (eventId: string) => {
      if (events.length <= 1) return;
      await deleteEventAndMemories(eventId);
      const remaining = events.filter((e) => e.id !== eventId);
      setEvents(remaining);
      setMemories((prev) => prev.filter((m) => m.eventId !== eventId));
      if (settings && settings.activeEventId === eventId) {
        const nextSettings: AppSettings = {...settings, activeEventId: remaining[0].id};
        setSettings(nextSettings);
        await saveSettings(nextSettings);
      }
      navigate('account');
    },
    [events, settings, navigate],
  );

  const handleSelectEvent = useCallback(
    async (eventId: string) => {
      if (!settings) return;
      const nextSettings: AppSettings = {...settings, activeEventId: eventId};
      setSettings(nextSettings);
      await saveSettings(nextSettings);
      setForceNextYear(false);
      navigate('countdown');
    },
    [settings, navigate],
  );

  const handleAddMemories = useCallback(async (items: MemoryItem[]) => {
    await saveMemoriesBatch(items);
    setMemories((prev) => [...prev, ...items].sort((a, b) => a.order - b.order));
  }, []);

  const handleUpdateMemory = useCallback(async (item: MemoryItem) => {
    await saveMemory(item);
    setMemories((prev) => prev.map((m) => (m.id === item.id ? item : m)));
  }, []);

  const handleDeleteMemory = useCallback(async (id: string) => {
    await deleteMemory(id);
    setMemories((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const handleReorderMemories = useCallback(async (ordered: MemoryItem[]) => {
    await saveMemoriesBatch(ordered);
    setMemories((prev) => {
      const eventId = ordered[0]?.eventId;
      const others = prev.filter((m) => m.eventId !== eventId);
      return [...others, ...ordered];
    });
  }, []);

  const handleResetDemo = useCallback(async () => {
    const data = await resetDemoData();
    setEvents(data.events);
    setMemories(data.memories);
    setSettings(data.settings);
    document.documentElement.lang = data.settings.language;
    applyThemeToDocument(
      resolveThemePalette(data.settings.themeId, data.settings.customTheme),
    );
    setForceNextYear(false);
    navigate('countdown');
  }, [navigate]);

  const handleOpenCreate = useCallback(() => {
    setEditingEventMode('create');
    navigate('create');
  }, [navigate]);

  const handleOpenEdit = useCallback(() => {
    setEditingEventMode('edit');
    navigate('create');
  }, [navigate]);

  const handleExitGuest = useCallback(() => {
    setGuestLink({active: false, revoked: false, eventId: null});
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    navigate('home');
  }, [navigate]);

  if (loading || !settings || !activeEvent || !countdown) {
    return (
      <div className="siku-canvas flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center text-[var(--sl-text)]">
        <BrandMark size={38} />
        <p className="font-display text-2xl font-bold tracking-[0.14em]">SIKU LAKO</p>
        <p className="text-xs tracking-wide text-[var(--sl-text-muted)]">Your day. Your moment.</p>
      </div>
    );
  }

  if (guestLink.active && guestLink.revoked) {
    return (
      <div className="siku-canvas flex min-h-screen flex-col items-center justify-center px-6 py-12 text-center text-[var(--sl-text)]">
        <div className="siku-surface max-w-md space-y-5 rounded-3xl p-8">
          <div className="siku-surface-soft mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-[var(--sl-accent)]">
            <ShieldOff className="h-6 w-6" />
          </div>
          <h1 className="sl-h2 text-[var(--sl-text)]">{t.share.revokedScreenTitle}</h1>
          <p className="text-sm leading-relaxed text-[var(--sl-text-muted)]">
            {t.share.revokedScreenDesc}
          </p>
          <button
            type="button"
            onClick={handleExitGuest}
            className="siku-btn-primary inline-flex min-h-[44px] items-center justify-center rounded-xl px-6 py-2.5 text-sm font-semibold"
          >
            {t.common.exitGuestPreview}
          </button>
        </div>
      </div>
    );
  }

  // Strict 3-zone Top Bar Contract (desktop)
  const desktopNavItems: Array<{id: AppView; label: string}> = guestLink.active
    ? [
        {id: 'countdown', label: t.nav.countdown},
        {id: 'memories', label: t.nav.memories},
        {id: 'about', label: t.nav.about},
      ]
    : [
        {id: 'countdown', label: t.nav.countdown},
        {id: 'memories', label: t.nav.memories},
        {id: 'share', label: t.nav.share},
        {id: 'themes', label: tx.navThemes},
        {id: 'settings', label: t.nav.settings},
      ];

  const isNavActive = (id: AppView): boolean => {
    if (view === id) return true;
    if (
      id === 'settings' &&
      (view === 'account' || view === 'notifications' || view === 'about')
    ) {
      return true;
    }
    return false;
  };

  return (
    <div className="siku-canvas flex min-h-screen flex-col text-[var(--sl-text)]">
      {/* Top Bar — strict 3-zone single-row contract */}
      <header
        className="sticky top-0 z-30 border-b border-[var(--sl-border)] backdrop-blur-md pt-safe"
        style={{backgroundColor: 'var(--sl-header-bg)'}}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 md:h-16 md:px-8">
          {/* Zone 1: Geometric mark + single-line wordmark */}
          <button
            type="button"
            onClick={() => navigate(guestLink.active ? 'countdown' : 'home')}
            className="inline-flex shrink-0 items-center gap-2.5 text-[var(--sl-text)] whitespace-nowrap transition-opacity hover:opacity-85"
          >
            <BrandMark size={22} />
            <span className="font-display text-lg font-bold tracking-[0.12em] md:text-xl">
              SIKU LAKO
            </span>
          </button>

          {/* Zone 2: 5 concise single-line text nav links (desktop) */}
          <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
            {desktopNavItems.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`shrink-0 border-b-2 py-1 text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'border-[var(--sl-accent)] text-[var(--sl-text)]'
                      : 'border-transparent text-[var(--sl-text-muted)] hover:text-[var(--sl-text)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex shrink-0 items-center">
            {guestLink.active ? (
              <button
                type="button"
                onClick={handleExitGuest}
                className="siku-btn-secondary inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-xl px-4 py-1.5 text-xs font-medium whitespace-nowrap"
              >
                {t.common.exitGuestPreview}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="siku-btn-primary inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" />
                <span>{t.nav.newEvent}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 md:px-8 md:pt-10 md:pb-16">
        {guestLink.active && (
          <div className="siku-surface-soft mb-6 rounded-xl px-4 py-2.5 text-xs text-[var(--sl-text)]">
            {t.common.guestModeBanner}
          </div>
        )}

        {!isOnline && (
          <div
            role="status"
            className="mb-6 flex items-center gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/12 px-4 py-2.5 text-xs text-[var(--sl-text)]"
          >
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>{t.common.offlineBanner}</span>
          </div>
        )}

        {view === 'home' && !guestLink.active && (
          <HomeView
            t={t}
            language={language}
            onLanguageChange={handleLanguageChange}
            activeEvent={activeEvent}
            countdown={countdown}
            memoryCount={activeMemories.length}
            onNavigate={navigate}
            onStartOnboarding={() => navigate('onboarding')}
            onPreviewGuest={() => {
              setGuestLink({
                active: true,
                revoked: !activeEvent.share.enabled,
                eventId: activeEvent.id,
              });
              navigate('countdown');
            }}
          />
        )}

        {view === 'onboarding' && !guestLink.active && (
          <OnboardingView
            language={language}
            themeId={settings.themeId}
            onLanguageChange={handleLanguageChange}
            onSelectTheme={handleSelectTheme}
            onComplete={handleCompleteOnboarding}
            onSkipToDemo={handleSkipOnboarding}
          />
        )}

        {view === 'countdown' && (
          <CountdownView
            t={t}
            language={language}
            event={activeEvent}
            countdown={countdown}
            nextYearScheduled={forceNextYear}
            isGuestView={guestLink.active}
            onScheduleNextYear={() => setForceNextYear(true)}
            onNavigate={navigate}
            onEditEvent={handleOpenEdit}
          />
        )}

        {view === 'memories' && (
          <MemoriesView
            t={t}
            event={activeEvent}
            memories={activeMemories}
            isGuestView={guestLink.active}
            onAddMemories={handleAddMemories}
            onUpdateMemory={handleUpdateMemory}
            onDeleteMemory={handleDeleteMemory}
            onReorderMemories={handleReorderMemories}
          />
        )}

        {view === 'share' && !guestLink.active && (
          <ShareView
            t={t}
            language={language}
            event={activeEvent}
            onUpdateEvent={handleUpdateEvent}
            onPreviewGuest={() => {
              setGuestLink({
                active: true,
                revoked: !activeEvent.share.enabled,
                eventId: activeEvent.id,
              });
              navigate('countdown');
            }}
          />
        )}

        {view === 'themes' && !guestLink.active && (
          <ThemesView
            language={language}
            themeId={settings.themeId}
            customTheme={settings.customTheme}
            onSelectPreset={handleSelectTheme}
            onSaveCustomTheme={handleSaveCustomTheme}
          />
        )}

        {view === 'create' && !guestLink.active && (
          <EventFormView
            t={t}
            mode={editingEventMode}
            initialEvent={editingEventMode === 'edit' ? activeEvent : undefined}
            canDelete={events.length > 1}
            onSave={handleSaveEventForm}
            onDelete={handleDeleteEvent}
            onCancel={() => navigate(editingEventMode === 'edit' ? 'countdown' : 'home')}
          />
        )}

        {view === 'settings' && !guestLink.active && (
          <SettingsHubView
            t={t}
            language={language}
            onLanguageChange={handleLanguageChange}
            onNavigate={navigate}
            onEditActiveEvent={handleOpenEdit}
            onStartOnboarding={() => navigate('onboarding')}
          />
        )}

        {view === 'notifications' && !guestLink.active && (
          <NotificationsView
            t={t}
            event={activeEvent}
            onUpdateEvent={handleUpdateEvent}
            onBack={() => navigate('settings')}
          />
        )}

        {view === 'account' && !guestLink.active && (
          <AccountView
            t={t}
            language={language}
            settings={settings}
            events={events}
            totalMemories={memories.length}
            onSaveSettings={handleSaveSettings}
            onSelectEvent={handleSelectEvent}
            onOpenCreate={handleOpenCreate}
            onResetDemo={handleResetDemo}
            onBackupRestored={(data) => {
              setEvents(data.events);
              setMemories(data.memories);
              setSettings(data.settings);
              document.documentElement.lang = data.settings.language;
              applyThemeToDocument(
                resolveThemePalette(data.settings.themeId, data.settings.customTheme),
              );
            }}
            onBack={() => navigate('settings')}
          />
        )}

        {view === 'about' && <AboutView t={t} language={language} />}
      </main>

      {/* Quiet Editorial Footer with Creator Credit */}
      <footer className="hidden border-t border-[var(--sl-border)] md:block">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-8 py-6 text-xs text-[var(--sl-text-muted)]">
          <div className="flex items-center gap-2.5 text-[var(--sl-text)]">
            <BrandMark size={16} />
            <span className="font-display text-sm font-bold tracking-[0.12em]">SIKU LAKO</span>
            <span className="text-[var(--sl-text-muted)]" aria-hidden="true">
              ·
            </span>
            <span className="text-[var(--sl-text-muted)]">{t.brand.tagline}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('about')}
              className="transition-colors hover:text-[var(--sl-text)]"
            >
              {t.about.creatorName}
            </button>
            <span aria-hidden="true">·</span>
            <a
              href={`mailto:${t.about.creatorEmail}`}
              className="transition-colors hover:text-[var(--sl-text)]"
            >
              {t.about.creatorEmail}
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-30 border-t border-[var(--sl-border)] backdrop-blur-md pb-safe md:hidden"
        style={{backgroundColor: 'var(--sl-header-bg)'}}
      >
        <div
          className={`grid h-15 items-center ${guestLink.active ? 'grid-cols-3' : 'grid-cols-5'}`}
        >
          {guestLink.active ? (
            <>
              <MobileTab
                icon={<Clock className="h-5 w-5" />}
                label={t.nav.countdown}
                active={view === 'countdown'}
                onClick={() => navigate('countdown')}
              />
              <MobileTab
                icon={<Images className="h-5 w-5" />}
                label={t.nav.memories}
                active={view === 'memories'}
                onClick={() => navigate('memories')}
              />
              <MobileTab
                icon={<Menu className="h-5 w-5" />}
                label={t.nav.about}
                active={view === 'about'}
                onClick={() => navigate('about')}
              />
            </>
          ) : (
            <>
              <MobileTab
                icon={<Home className="h-5 w-5" />}
                label={t.nav.home}
                active={view === 'home' || view === 'onboarding'}
                onClick={() => navigate('home')}
              />
              <MobileTab
                icon={<Clock className="h-5 w-5" />}
                label={t.nav.countdown}
                active={view === 'countdown'}
                onClick={() => navigate('countdown')}
              />
              <MobileTab
                icon={<Images className="h-5 w-5" />}
                label={t.nav.memories}
                active={view === 'memories'}
                onClick={() => navigate('memories')}
              />
              <MobileTab
                icon={<Share2 className="h-5 w-5" />}
                label={t.nav.share}
                active={view === 'share'}
                onClick={() => navigate('share')}
              />
              <MobileTab
                icon={<Menu className="h-5 w-5" />}
                label={t.nav.more}
                active={
                  view === 'settings' ||
                  view === 'themes' ||
                  view === 'account' ||
                  view === 'notifications' ||
                  view === 'about'
                }
                onClick={() => navigate('settings')}
              />
            </>
          )}
        </div>
      </nav>
    </div>
  );
}

interface MobileTabProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

const MobileTab: React.FC<MobileTabProps> = ({icon, label, active, onClick}) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
      active ? 'text-[var(--sl-text)]' : 'text-[var(--sl-text-muted)]'
    }`}
  >
    {icon}
    <span className="max-w-full truncate text-[10px] font-medium tracking-tight">{label}</span>
  </button>
);
