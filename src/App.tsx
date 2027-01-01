import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Clock,
  Home,
  Images,
  Menu,
  MessageSquareHeart,
  Plus,
  Share2,
  ShieldOff,
  WifiOff,
} from 'lucide-react';
import {BrandMark} from './components/BrandMark';
import {PWAInstallButton} from './components/PWAInstallButton';
import {UpdatePrompt} from './components/UpdatePrompt';
import {useAppUpdate} from './hooks/useAppUpdate';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {EXTRA_TRANSLATIONS} from './i18n/extraTranslations';
import {TRANSLATIONS} from './i18n/translations';
import {maybeSendDueReminder} from './services/notifications';
import {
  buildDemoEvent,
  buildDemoMemories,
  buildDemoWishes,
  deleteEventAndMemories,
  deleteMemory,
  deleteWish,
  DEMO_EVENT_ID,
  initializeAndLoadAll,
  resetDemoData,
  saveEvent,
  saveMemoriesBatch,
  saveMemory,
  saveSettings,
  saveWish,
} from './services/storage';
import {applyThemeToDocument, DEFAULT_CUSTOM_THEME, resolveThemePalette} from './theme/themes';
import type {
  AppSettings,
  AppView,
  CustomThemeConfig,
  EventRecord,
  Language,
  MemoryItem,
  PortableWishPayload,
  ThemeId,
  WishItem,
} from './types/siku';
import {calculateCountdown} from './utils/dateCountdown';
import {
  decodeShareFragment,
  decodeWishFragment,
  payloadToGuestEvent,
} from './utils/portableLinks';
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
import {WishesView} from './views/WishesView';

interface GuestLinkState {
  active: boolean;
  revoked: boolean;
  invalid: boolean;
  isPortable: boolean;
  eventId: string | null;
  portableEvent: EventRecord | null;
  portableThemeId: ThemeId | null;
  portableCustomTheme: CustomThemeConfig | null;
  portableLanguage: Language | null;
}

const EMPTY_GUEST_STATE: GuestLinkState = {
  active: false,
  revoked: false,
  invalid: false,
  isPortable: false,
  eventId: null,
  portableEvent: null,
  portableThemeId: null,
  portableCustomTheme: null,
  portableLanguage: null,
};

interface DemoSessionState {
  event: EventRecord;
  memories: MemoryItem[];
  wishes: WishItem[];
  themeId: ThemeId;
  customTheme: CustomThemeConfig;
  language: Language;
}

function createFreshDemoSession(): DemoSessionState {
  const demoEvent = buildDemoEvent();
  return {
    event: demoEvent,
    memories: buildDemoMemories(DEMO_EVENT_ID),
    wishes: buildDemoWishes(DEMO_EVENT_ID),
    themeId: 'midnight-titanium',
    customTheme: {...DEFAULT_CUSTOM_THEME},
    language: 'fr',
  };
}

export default function App() {
  const isOnline = useOnlineStatus();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [demoSession, setDemoSession] = useState<DemoSessionState | null>(null);
  const [view, setView] = useState<AppView>('home');
  const [editingEventMode, setEditingEventMode] = useState<'create' | 'edit'>('create');
  const [now, setNow] = useState<Date>(() => new Date());
  const [forceNextYear, setForceNextYear] = useState(false);
  const [guestLink, setGuestLink] = useState<GuestLinkState>(EMPTY_GUEST_STATE);
  const [pendingWishImport, setPendingWishImport] = useState<PortableWishPayload | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const demoModeActive = demoSession !== null;
  const hasUnsavedChanges =
    view === 'create' || view === 'onboarding' || pendingWishImport !== null;
  const appUpdate = useAppUpdate({hasUnsavedChanges});

  const showToast = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => {
      setToast((curr) => (curr === text ? null : curr));
    }, 3600);
  }, []);

  useEffect(() => {
    let mounted = true;
    initializeAndLoadAll()
      .then((data) => {
        if (!mounted) return;
        setEvents(data.events);
        setMemories(data.memories);
        setWishes(data.wishes);
        setSettings(data.settings);

        const hash = window.location.hash || '';
        const params = new URLSearchParams(window.location.search);
        const slugParam = params.get('e');
        const tokenParam = params.get('t');

        let handledDeepLink = false;

        // 1. Autonomous portable share link (#s=...)
        if (hash.startsWith('#s=')) {
          handledDeepLink = true;
          const decoded = decodeShareFragment(hash);
          if (decoded) {
            const guestEv = payloadToGuestEvent(decoded);
            setGuestLink({
              active: true,
              revoked: false,
              invalid: false,
              isPortable: true,
              eventId: guestEv.id,
              portableEvent: guestEv,
              portableThemeId: decoded.th,
              portableCustomTheme: decoded.ct ?? null,
              portableLanguage: decoded.lang,
            });
            document.documentElement.lang = decoded.lang;
            applyThemeToDocument(
              resolveThemePalette(decoded.th, decoded.ct ?? data.settings.customTheme),
            );
            setView('countdown');
          } else {
            document.documentElement.lang = data.settings.language;
            applyThemeToDocument(
              resolveThemePalette(data.settings.themeId, data.settings.customTheme),
            );
            setGuestLink({
              ...EMPTY_GUEST_STATE,
              active: true,
              invalid: true,
              isPortable: true,
            });
          }
        } else {
          // Standard theme & language initialization
          document.documentElement.lang = data.settings.language;
          applyThemeToDocument(
            resolveThemePalette(data.settings.themeId, data.settings.customTheme),
          );
        }

        // 2. Portable incoming wish link (#w=...)
        if (!handledDeepLink && hash.startsWith('#w=')) {
          handledDeepLink = true;
          const wishPayload = decodeWishFragment(hash);
          if (wishPayload) {
            setPendingWishImport(wishPayload);
            setView('wishes');
          }
          // Remove #w= from URL bar to avoid re-prompting on reload
          window.history.replaceState({}, '', `${window.location.pathname}${window.location.search}`);
        }

        // 3. Legacy same-device link (?e=&t=)
        if (!handledDeepLink && slugParam && tokenParam) {
          handledDeepLink = true;
          const matched = data.events.find((ev) => ev.slug === slugParam);
          if (
            matched &&
            matched.share.enabled &&
            matched.share.token === tokenParam &&
            !matched.share.revokedTokens.includes(tokenParam)
          ) {
            setGuestLink({
              ...EMPTY_GUEST_STATE,
              active: true,
              eventId: matched.id,
            });
            setView('countdown');
          } else {
            setGuestLink({
              ...EMPTY_GUEST_STATE,
              active: true,
              revoked: true,
            });
          }
        }

        // 4. First-visit experience: open onboarding assistant automatically
        if (!handledDeepLink && !data.settings.onboardingCompleted) {
          setView('onboarding');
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

  // Re-apply theme whenever owner settings, demo session, or portable guest theme changes
  useEffect(() => {
    if (!settings) return;
    if (guestLink.active && guestLink.isPortable && guestLink.portableThemeId) {
      applyThemeToDocument(
        resolveThemePalette(
          guestLink.portableThemeId,
          guestLink.portableCustomTheme ?? settings.customTheme,
        ),
      );
      return;
    }
    if (demoSession) {
      applyThemeToDocument(resolveThemePalette(demoSession.themeId, demoSession.customTheme));
      return;
    }
    applyThemeToDocument(resolveThemePalette(settings.themeId, settings.customTheme));
  }, [
    settings?.themeId,
    settings?.customTheme,
    demoSession?.themeId,
    demoSession?.customTheme,
    demoModeActive,
    guestLink.active,
    guestLink.isPortable,
    guestLink.portableThemeId,
    guestLink.portableCustomTheme,
  ]);

  // 1-second real-time countdown clock
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const language: Language =
    guestLink.active && guestLink.isPortable && guestLink.portableLanguage
      ? guestLink.portableLanguage
      : demoSession
        ? demoSession.language
        : (settings?.language ?? 'fr');
  const t = TRANSLATIONS[language];
  const tx = EXTRA_TRANSLATIONS[language];

  const effectiveThemeId: ThemeId =
    guestLink.active && guestLink.isPortable && guestLink.portableThemeId
      ? guestLink.portableThemeId
      : demoSession
        ? demoSession.themeId
        : (settings?.themeId ?? 'midnight-titanium');

  const effectiveCustomTheme: CustomThemeConfig =
    guestLink.active && guestLink.isPortable && guestLink.portableCustomTheme
      ? guestLink.portableCustomTheme
      : demoSession
        ? demoSession.customTheme
        : (settings?.customTheme ?? {...DEFAULT_CUSTOM_THEME});

  const activeEvent = useMemo(() => {
    if (guestLink.active && guestLink.isPortable && guestLink.portableEvent) {
      return guestLink.portableEvent;
    }
    if (demoSession) {
      return demoSession.event;
    }
    if (events.length === 0) return null;
    if (guestLink.active && guestLink.eventId) {
      return events.find((e) => e.id === guestLink.eventId) ?? events[0];
    }
    return events.find((e) => e.id === settings?.activeEventId) ?? events[0];
  }, [events, settings, guestLink, demoSession]);

  const activeMemories = useMemo(() => {
    if (!activeEvent || guestLink.isPortable) return [];
    if (demoSession) {
      return [...demoSession.memories].sort((a, b) => a.order - b.order);
    }
    return memories
      .filter((m) => m.eventId === activeEvent.id)
      .sort((a, b) => a.order - b.order);
  }, [memories, activeEvent, guestLink.isPortable, demoSession]);

  const activeWishes = useMemo(() => {
    if (!activeEvent) return [];
    if (demoSession) {
      return [...demoSession.wishes].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return wishes
      .filter((w) => w.eventId === activeEvent.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [wishes, activeEvent, demoSession]);

  const countdown = useMemo(() => {
    if (!activeEvent) return null;
    return calculateCountdown(activeEvent, now, forceNextYear);
  }, [activeEvent, now, forceNextYear]);

  useEffect(() => {
    if (!activeEvent || guestLink.active || demoModeActive || loading) return;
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
  }, [activeEvent?.id, loading, guestLink.active, demoModeActive, language]);

  const navigate = useCallback((next: AppView) => {
    setView(next);
    if (window.scrollY > 0) {
      window.scrollTo({top: 0, behavior: 'auto'});
    }
  }, []);

  const handleEnterDemo = useCallback(() => {
    const fresh = createFreshDemoSession();
    setGuestLink(EMPTY_GUEST_STATE);
    setDemoSession(fresh);
    setForceNextYear(false);
    document.documentElement.lang = fresh.language;
    applyThemeToDocument(resolveThemePalette(fresh.themeId, fresh.customTheme));
    navigate('home');
  }, [navigate]);

  const handleExitDemo = useCallback(() => {
    setDemoSession(null);
    setForceNextYear(false);
    if (settings) {
      document.documentElement.lang = settings.language;
      applyThemeToDocument(resolveThemePalette(settings.themeId, settings.customTheme));
      navigate(settings.onboardingCompleted ? 'home' : 'onboarding');
      return;
    }
    navigate('home');
  }, [settings, navigate]);

  const handleLanguageChange = useCallback(
    async (lang: Language) => {
      if (demoModeActive) {
        setDemoSession((prev) => (prev ? {...prev, language: lang} : prev));
        document.documentElement.lang = lang;
        return;
      }
      if (!settings) return;
      const next: AppSettings = {...settings, language: lang};
      setSettings(next);
      document.documentElement.lang = lang;
      await saveSettings(next);
    },
    [demoModeActive, settings],
  );

  const handleSelectTheme = useCallback(
    async (themeId: ThemeId) => {
      if (demoModeActive) {
        setDemoSession((prev) => {
          if (!prev) return prev;
          applyThemeToDocument(resolveThemePalette(themeId, prev.customTheme));
          return {...prev, themeId};
        });
        return;
      }
      if (!settings) return;
      const next: AppSettings = {...settings, themeId};
      setSettings(next);
      applyThemeToDocument(resolveThemePalette(next.themeId, next.customTheme));
      await saveSettings(next);
    },
    [demoModeActive, settings],
  );

  const handleSaveCustomTheme = useCallback(
    async (customTheme: CustomThemeConfig) => {
      const safeCustom: CustomThemeConfig = {...customTheme, mode: 'dark'};
      if (demoModeActive) {
        setDemoSession((prev) => {
          if (!prev) return prev;
          applyThemeToDocument(resolveThemePalette('custom', safeCustom));
          return {...prev, themeId: 'custom', customTheme: safeCustom};
        });
        return;
      }
      if (!settings) return;
      const next: AppSettings = {...settings, themeId: 'custom', customTheme: safeCustom};
      setSettings(next);
      applyThemeToDocument(resolveThemePalette('custom', safeCustom));
      await saveSettings(next);
    },
    [demoModeActive, settings],
  );

  const handleSaveSettings = useCallback(
    async (next: AppSettings) => {
      if (demoModeActive) {
        showToast(tx.demoMode.readOnlyNotice);
        return;
      }
      setSettings(next);
      document.documentElement.lang = next.language;
      applyThemeToDocument(resolveThemePalette(next.themeId, next.customTheme));
      await saveSettings(next);
    },
    [demoModeActive, showToast, tx.demoMode.readOnlyNotice],
  );

  const handleCompleteOnboarding = useCallback(
    async (newEvent: EventRecord, ownerCity: string) => {
      setDemoSession(null);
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
    handleEnterDemo();
  }, [handleEnterDemo]);

  const handleUpdateEvent = useCallback(
    async (updated: EventRecord) => {
      if (demoModeActive) {
        setDemoSession((prev) => (prev ? {...prev, event: {...updated, isDemo: true}} : prev));
        return;
      }
      await saveEvent(updated);
      setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    },
    [demoModeActive],
  );

  const handleSaveEventForm = useCallback(
    async (record: EventRecord, setAsActive: boolean) => {
      if (demoModeActive) {
        setDemoSession((prev) => (prev ? {...prev, event: {...record, isDemo: true}} : prev));
        showToast(tx.demoMode.readOnlyNotice);
        setForceNextYear(false);
        navigate('countdown');
        return;
      }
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
    [demoModeActive, settings, editingEventMode, navigate, showToast, tx.demoMode.readOnlyNotice],
  );

  const handleDeleteEvent = useCallback(
    async (eventId: string) => {
      if (demoModeActive) {
        showToast(tx.demoMode.readOnlyNotice);
        return;
      }
      if (events.length <= 1) return;
      await deleteEventAndMemories(eventId);
      const remaining = events.filter((e) => e.id !== eventId);
      setEvents(remaining);
      setMemories((prev) => prev.filter((m) => m.eventId !== eventId));
      setWishes((prev) => prev.filter((w) => w.eventId !== eventId));
      if (settings && settings.activeEventId === eventId) {
        const nextSettings: AppSettings = {...settings, activeEventId: remaining[0].id};
        setSettings(nextSettings);
        await saveSettings(nextSettings);
      }
      navigate('account');
    },
    [demoModeActive, events, settings, navigate, showToast, tx.demoMode.readOnlyNotice],
  );

  const handleSelectEvent = useCallback(
    async (eventId: string) => {
      if (demoModeActive) {
        handleExitDemo();
        return;
      }
      if (!settings) return;
      const nextSettings: AppSettings = {...settings, activeEventId: eventId};
      setSettings(nextSettings);
      await saveSettings(nextSettings);
      setForceNextYear(false);
      navigate('countdown');
    },
    [demoModeActive, handleExitDemo, settings, navigate],
  );

  const handleAddMemories = useCallback(
    async (items: MemoryItem[]) => {
      if (demoModeActive) {
        setDemoSession((prev) =>
          prev
            ? {
                ...prev,
                memories: [...prev.memories, ...items.map((m) => ({...m, isDemo: true}))].sort(
                  (a, b) => a.order - b.order,
                ),
              }
            : prev,
        );
        showToast(tx.demoMode.readOnlyNotice);
        return;
      }
      await saveMemoriesBatch(items);
      setMemories((prev) => [...prev, ...items].sort((a, b) => a.order - b.order));
    },
    [demoModeActive, showToast, tx.demoMode.readOnlyNotice],
  );

  const handleUpdateMemory = useCallback(
    async (item: MemoryItem) => {
      if (demoModeActive) {
        setDemoSession((prev) =>
          prev
            ? {
                ...prev,
                memories: prev.memories.map((m) => (m.id === item.id ? {...item, isDemo: true} : m)),
              }
            : prev,
        );
        return;
      }
      await saveMemory(item);
      setMemories((prev) => prev.map((m) => (m.id === item.id ? item : m)));
    },
    [demoModeActive],
  );

  const handleDeleteMemory = useCallback(
    async (id: string) => {
      if (demoModeActive) {
        setDemoSession((prev) =>
          prev ? {...prev, memories: prev.memories.filter((m) => m.id !== id)} : prev,
        );
        return;
      }
      await deleteMemory(id);
      setMemories((prev) => prev.filter((m) => m.id !== id));
    },
    [demoModeActive],
  );

  const handleReorderMemories = useCallback(
    async (ordered: MemoryItem[]) => {
      if (demoModeActive) {
        setDemoSession((prev) => (prev ? {...prev, memories: ordered} : prev));
        return;
      }
      await saveMemoriesBatch(ordered);
      setMemories((prev) => {
        const eventId = ordered[0]?.eventId;
        const others = prev.filter((m) => m.eventId !== eventId);
        return [...others, ...ordered];
      });
    },
    [demoModeActive],
  );

  const handleAddWish = useCallback(
    async (wish: WishItem) => {
      if (demoModeActive) {
        setDemoSession((prev) =>
          prev ? {...prev, wishes: [{...wish, isDemo: true}, ...prev.wishes]} : prev,
        );
        showToast(tx.demoMode.readOnlyNotice);
        return;
      }
      await saveWish(wish);
      setWishes((prev) => [wish, ...prev]);
    },
    [demoModeActive, showToast, tx.demoMode.readOnlyNotice],
  );

  const handleToggleWishVisibility = useCallback(
    async (wish: WishItem) => {
      const updated: WishItem = {...wish, visible: !wish.visible};
      if (demoModeActive) {
        setDemoSession((prev) =>
          prev
            ? {...prev, wishes: prev.wishes.map((w) => (w.id === wish.id ? updated : w))}
            : prev,
        );
        return;
      }
      await saveWish(updated);
      setWishes((prev) => prev.map((w) => (w.id === wish.id ? updated : w)));
    },
    [demoModeActive],
  );

  const handleDeleteWish = useCallback(
    async (wishId: string) => {
      if (demoModeActive) {
        setDemoSession((prev) =>
          prev ? {...prev, wishes: prev.wishes.filter((w) => w.id !== wishId)} : prev,
        );
        return;
      }
      await deleteWish(wishId);
      setWishes((prev) => prev.filter((w) => w.id !== wishId));
    },
    [demoModeActive],
  );

  const handleConfirmWishImport = useCallback(async () => {
    if (!pendingWishImport || events.length === 0) {
      setPendingWishImport(null);
      return;
    }
    const targetEvent =
      events.find((e) => e.slug === pendingWishImport.slug) ??
      events.find((e) => e.id === settings?.activeEventId) ??
      events[0];

    const newWish: WishItem = {
      id: `wish-imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      eventId: targetEvent.id,
      authorName: pendingWishImport.a,
      relationship: pendingWishImport.r,
      message: pendingWishImport.msg,
      visible: true,
      isDemo: false,
      createdAt: pendingWishImport.at,
    };
    await handleAddWish(newWish);
    if (settings && settings.activeEventId !== targetEvent.id) {
      const nextSettings: AppSettings = {...settings, activeEventId: targetEvent.id};
      setSettings(nextSettings);
      await saveSettings(nextSettings);
    }
    setPendingWishImport(null);
    showToast(tx.wishes.importSuccess);
    navigate('wishes');
  }, [pendingWishImport, events, settings, handleAddWish, showToast, tx.wishes.importSuccess, navigate]);

  const handleResetDemo = useCallback(async () => {
    const data = await resetDemoData();
    setEvents(data.events);
    setMemories(data.memories);
    setWishes(data.wishes);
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
    setGuestLink(EMPTY_GUEST_STATE);
    if (settings) {
      document.documentElement.lang = settings.language;
      applyThemeToDocument(resolveThemePalette(settings.themeId, settings.customTheme));
    }
    if (window.location.search || window.location.hash) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    navigate('home');
  }, [navigate, settings]);

  if (loading || !settings || (!activeEvent && !guestLink.invalid) || (!countdown && !guestLink.invalid)) {
    return (
      <div className="siku-canvas flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center text-[var(--sl-text)]">
        <BrandMark size={38} />
        <p className="font-display text-2xl font-bold tracking-[0.14em]">SIKU LAKO</p>
        <p className="text-xs tracking-wide text-[var(--sl-text-muted)]">Your day. Your moment.</p>
      </div>
    );
  }

  if (guestLink.active && (guestLink.revoked || guestLink.invalid)) {
    return (
      <div className="siku-canvas flex min-h-screen flex-col items-center justify-center px-6 py-12 text-center text-[var(--sl-text)]">
        <div className="siku-surface max-w-md space-y-5 rounded-3xl p-8">
          <div className="siku-surface-soft mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-[var(--sl-accent)]">
            <ShieldOff className="h-6 w-6" />
          </div>
          <h1 className="sl-h2 text-[var(--sl-text)]">
            {guestLink.invalid ? tx.portableShare.invalidLinkTitle : t.share.revokedScreenTitle}
          </h1>
          <p className="text-sm leading-relaxed text-[var(--sl-text-muted)]">
            {guestLink.invalid ? tx.portableShare.invalidLinkDesc : t.share.revokedScreenDesc}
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

  // Strict 3-zone Top Bar Contract (desktop, max 5 concise single-line links)
  const desktopNavItems: Array<{id: AppView; label: string}> = guestLink.active
    ? guestLink.isPortable
      ? [
          {id: 'countdown', label: t.nav.countdown},
          {id: 'wishes', label: tx.navWishes},
          {id: 'about', label: t.nav.about},
        ]
      : [
          {id: 'countdown', label: t.nav.countdown},
          {id: 'memories', label: t.nav.memories},
          {id: 'wishes', label: tx.navWishes},
          {id: 'about', label: t.nav.about},
        ]
    : [
        {id: 'countdown', label: t.nav.countdown},
        {id: 'memories', label: t.nav.memories},
        {id: 'wishes', label: tx.navWishes},
        {id: 'share', label: t.nav.share},
        {id: 'settings', label: t.nav.settings},
      ];

  const isNavActive = (id: AppView): boolean => {
    if (view === id) return true;
    if (
      id === 'settings' &&
      (view === 'themes' || view === 'account' || view === 'notifications' || view === 'about')
    ) {
      return true;
    }
    return false;
  };

  return (
    <div className="siku-canvas flex min-h-screen flex-col overflow-x-hidden text-[var(--sl-text)]">
      {/* Top Bar — strict 3-zone single-row Liquid Glass chrome */}
      <header className="siku-nav-chrome sticky top-0 z-30 pt-safe">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 md:h-16 md:px-8">
          {/* Zone 1: Geometric mark + single-line wordmark */}
          <button
            type="button"
            onClick={() => navigate(guestLink.active ? 'countdown' : 'home')}
            className="inline-flex shrink-0 items-center gap-2.5 text-[var(--sl-text)] whitespace-nowrap transition-opacity hover:opacity-80"
          >
            <BrandMark size={22} />
            <span className="font-display text-lg font-bold tracking-[0.12em] md:text-xl">
              SIKU LAKO
            </span>
          </button>

          {/* Zone 2: Concise single-line text nav links (desktop) */}
          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex lg:gap-7">
            {desktopNavItems.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`relative shrink-0 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'text-[var(--sl-text)]'
                      : 'text-[var(--sl-text-muted)] hover:text-[var(--sl-text)]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute right-0 -bottom-0.5 left-0 h-[1.5px] rounded-full bg-[var(--sl-accent)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Direct Install button (always visible at top) + primary action */}
          <div className="flex shrink-0 items-center gap-2">
            <PWAInstallButton t={t} variant="header" onUnavailable={showToast} />
            {guestLink.active ? (
              <button
                type="button"
                onClick={handleExitGuest}
                className="siku-btn-secondary inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-xl px-4 py-1.5 text-xs font-medium whitespace-nowrap"
              >
                {t.common.exitGuestPreview}
              </button>
            ) : demoModeActive ? (
              <button
                type="button"
                onClick={handleExitDemo}
                className="siku-btn-secondary inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-xl px-4 py-1.5 text-xs font-semibold whitespace-nowrap"
              >
                {tx.demoMode.exitBtn}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="siku-btn-primary inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap sm:px-4"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" />
                <span>{t.nav.newEvent}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 md:px-8 md:pt-10 md:pb-16">
        {toast && (
          <div
            role="status"
            className="siku-surface mb-6 rounded-xl px-4 py-3 text-sm font-medium text-[var(--sl-text)]"
          >
            {toast}
          </div>
        )}

        {demoModeActive && !guestLink.active && (
          <div
            role="status"
            className="siku-glass-subtle mb-6 flex flex-col justify-between gap-3 rounded-2xl px-4 py-3 sm:flex-row sm:items-center"
          >
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--sl-text)]">
              <span className="font-mono-num font-semibold tracking-wider uppercase text-[var(--sl-accent)]">
                {tx.demoMode.badge}
              </span>
              <span className="text-[var(--sl-text-muted)]" aria-hidden="true">
                ·
              </span>
              <span className="text-[var(--sl-text-muted)]">{tx.demoMode.banner}</span>
            </div>
            <button
              type="button"
              onClick={handleExitDemo}
              className="siku-btn-secondary inline-flex min-h-[36px] shrink-0 items-center justify-center self-start rounded-xl px-3.5 py-1 text-xs font-semibold whitespace-nowrap sm:self-auto"
            >
              {tx.demoMode.exitBtn}
            </button>
          </div>
        )}

        {guestLink.active && (
          <div className="siku-surface-soft mb-6 rounded-xl px-4 py-2.5 text-xs text-[var(--sl-text)]">
            {guestLink.isPortable
              ? `${t.common.guestModeBanner} — ${tx.portableShare.photosLocalNote}`
              : t.common.guestModeBanner}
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

        {view === 'home' && !guestLink.active && activeEvent && countdown && (
          <HomeView
            t={t}
            language={language}
            onLanguageChange={handleLanguageChange}
            activeEvent={activeEvent}
            countdown={countdown}
            memoryCount={activeMemories.length}
            wishCount={activeWishes.length}
            demoModeActive={demoModeActive}
            onNavigate={navigate}
            onStartOnboarding={() => {
              setDemoSession(null);
              navigate('onboarding');
            }}
            onEnterDemo={handleEnterDemo}
            onPreviewGuest={() => {
              setGuestLink({
                ...EMPTY_GUEST_STATE,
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
            themeId={effectiveThemeId}
            onLanguageChange={handleLanguageChange}
            onSelectTheme={handleSelectTheme}
            onComplete={handleCompleteOnboarding}
            onSkipToDemo={handleSkipOnboarding}
          />
        )}

        {view === 'countdown' && activeEvent && countdown && (
          <CountdownView
            t={t}
            language={language}
            event={activeEvent}
            countdown={countdown}
            themeId={effectiveThemeId}
            customTheme={effectiveCustomTheme}
            nextYearScheduled={forceNextYear}
            isGuestView={guestLink.active}
            isPortableGuest={guestLink.isPortable}
            onScheduleNextYear={() => setForceNextYear(true)}
            onNavigate={navigate}
            onEditEvent={handleOpenEdit}
          />
        )}

        {view === 'memories' && activeEvent && !guestLink.isPortable && (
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

        {view === 'wishes' && activeEvent && (
          <WishesView
            t={t}
            language={language}
            event={activeEvent}
            wishes={activeWishes}
            isGuestView={guestLink.active}
            isPortableGuest={guestLink.isPortable}
            onAddWish={handleAddWish}
            onToggleVisibility={handleToggleWishVisibility}
            onDeleteWish={handleDeleteWish}
          />
        )}

        {view === 'share' && !guestLink.active && activeEvent && countdown && (
          <ShareView
            t={t}
            language={language}
            event={activeEvent}
            countdown={countdown}
            themeId={effectiveThemeId}
            customTheme={effectiveCustomTheme}
            onUpdateEvent={handleUpdateEvent}
            onPreviewGuest={() => {
              setGuestLink({
                ...EMPTY_GUEST_STATE,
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
            themeId={effectiveThemeId}
            customTheme={effectiveCustomTheme}
            onSelectPreset={handleSelectTheme}
            onSaveCustomTheme={handleSaveCustomTheme}
          />
        )}

        {view === 'create' && !guestLink.active && activeEvent && (
          <EventFormView
            t={t}
            mode={editingEventMode}
            initialEvent={editingEventMode === 'edit' ? activeEvent : undefined}
            canDelete={!demoModeActive && events.length > 1}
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
            demoModeActive={demoModeActive}
            onEditActiveEvent={handleOpenEdit}
            onStartOnboarding={() => {
              setDemoSession(null);
              navigate('onboarding');
            }}
            onEnterDemo={handleEnterDemo}
            onExitDemo={handleExitDemo}
            onNotify={showToast}
          />
        )}

        {view === 'notifications' && !guestLink.active && activeEvent && (
          <NotificationsView
            t={t}
            event={activeEvent}
            onUpdateEvent={handleUpdateEvent}
            onBack={() => navigate('settings')}
          />
        )}

        {view === 'account' && !guestLink.active && !demoModeActive && (
          <AccountView
            t={t}
            language={language}
            settings={settings}
            events={events}
            memories={memories}
            wishes={wishes}
            totalMemories={memories.length}
            totalWishes={wishes.length}
            onSaveSettings={handleSaveSettings}
            onSelectEvent={handleSelectEvent}
            onOpenCreate={handleOpenCreate}
            onResetDemo={handleResetDemo}
            onBackupRestored={(data) => {
              setEvents(data.events);
              setMemories(data.memories);
              setWishes(data.wishes);
              setSettings(data.settings);
              document.documentElement.lang = data.settings.language;
              applyThemeToDocument(
                resolveThemePalette(data.settings.themeId, data.settings.customTheme),
              );
            }}
            onBack={() => navigate('settings')}
          />
        )}

        {view === 'about' && !demoModeActive && (
          <AboutView
            t={t}
            language={language}
            updateDiagnostics={appUpdate.diagnostics}
            onCheckForUpdates={() => appUpdate.checkForUpdates(true)}
            onApplyUpdate={appUpdate.applyUpdate}
          />
        )}
      </main>

      {/* Quiet Editorial Footer — creator attribution hidden strictly inside Demo Mode */}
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
          {demoModeActive ? (
            <button
              type="button"
              onClick={handleExitDemo}
              className="text-xs font-medium text-[var(--sl-text-muted)] transition-colors hover:text-[var(--sl-text)]"
            >
              {tx.demoMode.badge} · {tx.demoMode.exitBtn}
            </button>
          ) : (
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
          )}
        </div>
      </footer>

      {/* Mobile Fixed Liquid Glass Bottom Dock (Thumb Zone) */}
      <nav
        aria-label="Mobile navigation"
        className="siku-dock-chrome fixed right-0 bottom-0 left-0 z-30 border-t border-[var(--sl-border)] pb-safe md:hidden"
      >
        <div
          className={`grid h-15 items-center ${
            guestLink.active
              ? guestLink.isPortable
                ? 'grid-cols-3'
                : 'grid-cols-4'
              : 'grid-cols-5'
          }`}
        >
          {guestLink.active ? (
            <>
              <MobileTab
                icon={<Clock className="h-5 w-5" />}
                label={t.nav.countdown}
                active={view === 'countdown'}
                onClick={() => navigate('countdown')}
              />
              {!guestLink.isPortable && (
                <MobileTab
                  icon={<Images className="h-5 w-5" />}
                  label={t.nav.memories}
                  active={view === 'memories'}
                  onClick={() => navigate('memories')}
                />
              )}
              <MobileTab
                icon={<MessageSquareHeart className="h-5 w-5" />}
                label={tx.navWishes}
                active={view === 'wishes'}
                onClick={() => navigate('wishes')}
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
                  view === 'wishes' ||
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

      {/* Incoming Portable Wish Import Modal */}
      {pendingWishImport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{backgroundColor: 'var(--sl-overlay-bg)'}}
          role="dialog"
          aria-modal="true"
        >
          <div className="siku-surface-elevated w-full max-w-md space-y-5 rounded-3xl p-6 sm:p-7">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-[var(--sl-accent)]">
                <MessageSquareHeart className="h-5 w-5" />
                <h2 className="sl-h3 text-[var(--sl-text)]">{tx.wishes.importTitle}</h2>
              </div>
              <p className="text-xs leading-relaxed text-[var(--sl-text-muted)]">
                {tx.wishes.importDesc}
              </p>
            </div>

            <div className="siku-surface-soft space-y-2 rounded-2xl p-4">
              <p className="font-display text-sm font-semibold text-[var(--sl-text)]">
                {pendingWishImport.a}
                {pendingWishImport.r ? (
                  <span className="ml-1.5 text-xs font-normal text-[var(--sl-text-muted)]">
                    · {pendingWishImport.r}
                  </span>
                ) : null}
              </p>
              <p className="text-sm leading-relaxed text-[var(--sl-text)]">
                « {pendingWishImport.msg} »
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingWishImport(null)}
                className="siku-btn-secondary min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmWishImport}
                className="siku-btn-primary min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold"
              >
                {tx.wishes.importConfirmBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      <UpdatePrompt
        language={language}
        diagnostics={appUpdate.diagnostics}
        updateAvailable={appUpdate.updateAvailable}
        snoozed={appUpdate.snoozed}
        hasUnsavedChanges={hasUnsavedChanges}
        offlineReadyToast={appUpdate.offlineReadyToast}
        onApplyUpdate={appUpdate.applyUpdate}
        onSnooze={appUpdate.snoozeUpdate}
        onDismissOfflineReady={appUpdate.dismissOfflineReady}
      />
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
    className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
      active ? 'text-[var(--sl-text)]' : 'text-[var(--sl-text-muted)]'
    }`}
  >
    {active && (
      <span
        className="absolute top-0 h-[2px] w-7 rounded-full bg-[var(--sl-accent)]"
        aria-hidden="true"
      />
    )}
    {icon}
    <span className="max-w-full truncate text-[10px] font-medium tracking-tight">{label}</span>
  </button>
);
