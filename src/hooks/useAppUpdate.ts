import {useCallback, useEffect, useRef, useState} from 'react';
import {registerSW} from 'virtual:pwa-register';
import {APP_VERSION_INFO} from '../config/appVersion';
import {
  clearChunkReloadGuard,
  createUpdateBroadcastChannel,
  evaluateChunkReloadGuard,
  fetchRemoteVersion,
  isChunkLoadError,
  isNewerBuildAvailable,
  resolveRemoteUpdateAction,
  shouldCheckForUpdates,
  UPDATE_CHECK_INTERVAL_MS,
  type UpdateBroadcastMessage,
  type UpdateDiagnostics,
} from '../services/updateManager';

interface UseAppUpdateOptions {
  hasUnsavedChanges: boolean;
}

export interface UseAppUpdateReturn {
  diagnostics: UpdateDiagnostics;
  updateAvailable: boolean;
  offlineReadyToast: boolean;
  dismissOfflineReady: () => void;
  snoozed: boolean;
  snoozeUpdate: () => void;
  applyUpdate: () => Promise<void>;
  checkForUpdates: (force?: boolean) => Promise<void>;
}

const SNOOZE_DURATION_MS = 15 * 60 * 1000;

export function useAppUpdate({hasUnsavedChanges}: UseAppUpdateOptions): UseAppUpdateReturn {
  const isProd = import.meta.env.PROD;
  const swSupported = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;

  const [diagnostics, setDiagnostics] = useState<UpdateDiagnostics>({
    status:
      typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'idle',
    swState: !swSupported ? 'unsupported' : isProd ? 'registering' : 'disabled-dev',
    currentVersion: APP_VERSION_INFO.version,
    currentBuildId: APP_VERSION_INFO.buildId,
    availableVersion: null,
    availableBuildId: null,
    lastCheckedAt: null,
    offlineReady: false,
    errorMessage: null,
    reloadBlockedByGuard: false,
  });

  const [offlineReadyToast, setOfflineReadyToast] = useState(false);
  const [snoozedUntil, setSnoozedUntil] = useState<number>(0);

  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const updateSWRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const lastCheckMsRef = useRef<number | null>(null);
  const refreshingRef = useRef(false);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const hasUnsavedRef = useRef(hasUnsavedChanges);
  const userRequestedUpdateRef = useRef(false);

  useEffect(() => {
    hasUnsavedRef.current = hasUnsavedChanges;
  }, [hasUnsavedChanges]);

  const safeReload = useCallback(() => {
    if (refreshingRef.current) return;
    refreshingRef.current = true;
    clearChunkReloadGuard(typeof sessionStorage !== 'undefined' ? sessionStorage : null);
    window.location.reload();
  }, []);

  const broadcastUpdate = useCallback((msg: UpdateBroadcastMessage) => {
    try {
      channelRef.current?.postMessage(msg);
    } catch {
      // ignore closed/unsupported channels
    }
  }, []);

  const markUpdateAvailable = useCallback(
    (version?: string | null, buildId?: string | null, broadcast = true) => {
      setDiagnostics((prev) => ({
        ...prev,
        status: 'available',
        swState: registrationRef.current?.waiting ? 'waiting' : prev.swState,
        availableVersion: version ?? prev.availableVersion,
        availableBuildId: buildId ?? prev.availableBuildId,
        errorMessage: null,
      }));
      if (broadcast) {
        broadcastUpdate({
          type: 'UPDATE_AVAILABLE',
          version: version ?? undefined,
          buildId: buildId ?? undefined,
        });
      }
    },
    [broadcastUpdate],
  );

  const checkForUpdates = useCallback(
    async (force = false) => {
      const online = typeof navigator === 'undefined' ? true : navigator.onLine;
      if (!online) {
        setDiagnostics((prev) => ({
          ...prev,
          status: prev.status === 'available' ? 'available' : 'offline',
        }));
        return;
      }

      const nowMs = Date.now();
      if (!shouldCheckForUpdates(lastCheckMsRef.current, nowMs, online, force)) {
        return;
      }
      lastCheckMsRef.current = nowMs;

      setDiagnostics((prev) => ({
        ...prev,
        status: prev.status === 'available' ? 'available' : 'checking',
        errorMessage: null,
      }));

      try {
        // 1. Trigger standard Service Worker update check in production
        if (isProd && registrationRef.current) {
          await registrationRef.current.update().catch(() => {
            // Network drop during SW update check handled gracefully below
          });
        }

        // 2. Compare fresh /version.json (NetworkOnly, no-store) against embedded buildId
        const remote = await fetchRemoteVersion();
        const checkedAt = new Date().toISOString();

        if (isNewerBuildAvailable(APP_VERSION_INFO, remote)) {
          setSnoozedUntil(0);
          markUpdateAvailable(remote?.version ?? null, remote?.buildId ?? null, true);
          setDiagnostics((prev) => ({
            ...prev,
            lastCheckedAt: checkedAt,
          }));
          return;
        }

        // Also detect waiting SW even if version.json matched
        if (registrationRef.current?.waiting) {
          markUpdateAvailable(remote?.version ?? null, remote?.buildId ?? null, false);
          setDiagnostics((prev) => ({
            ...prev,
            swState: 'waiting',
            lastCheckedAt: checkedAt,
          }));
          return;
        }

        setDiagnostics((prev) => ({
          ...prev,
          status: prev.status === 'available' ? 'available' : 'up-to-date',
          lastCheckedAt: checkedAt,
          errorMessage: null,
        }));
      } catch (err) {
        setDiagnostics((prev) => ({
          ...prev,
          status: prev.status === 'available' ? 'available' : 'error',
          lastCheckedAt: new Date().toISOString(),
          errorMessage: err instanceof Error ? err.message : 'UPDATE_CHECK_FAILED',
        }));
      }
    },
    [isProd, markUpdateAvailable],
  );

  const applyUpdate = useCallback(async () => {
    setSnoozedUntil(0);
    userRequestedUpdateRef.current = true;
    setDiagnostics((prev) => ({...prev, status: 'updating', errorMessage: null}));
    broadcastUpdate({type: 'UPDATE_APPLYING'});

    try {
      // Clear only reload guard before explicit update; IndexedDB user data is never touched
      clearChunkReloadGuard(typeof sessionStorage !== 'undefined' ? sessionStorage : null);

      if (isProd && updateSWRef.current && registrationRef.current?.waiting) {
        await updateSWRef.current(true);
        // Fallback if controllerchange doesn't fire within 2.5s
        window.setTimeout(() => {
          safeReload();
        }, 2500);
        return;
      }

      if (isProd && registrationRef.current) {
        await registrationRef.current.update().catch(() => {});
        if (registrationRef.current.waiting && updateSWRef.current) {
          await updateSWRef.current(true);
          window.setTimeout(() => {
            safeReload();
          }, 2500);
          return;
        }
      }

      safeReload();
    } catch (err) {
      userRequestedUpdateRef.current = false;
      setDiagnostics((prev) => ({
        ...prev,
        status: 'error',
        errorMessage: err instanceof Error ? err.message : 'UPDATE_APPLY_FAILED',
      }));
    }
  }, [broadcastUpdate, isProd, safeReload]);

  const snoozeUpdate = useCallback(() => {
    setSnoozedUntil(Date.now() + SNOOZE_DURATION_MS);
  }, []);

  const dismissOfflineReady = useCallback(() => {
    setOfflineReadyToast(false);
  }, []);

  // Register single Service Worker in production only; unregister stale dev SWs in development
  useEffect(() => {
    if (!swSupported) return;

    if (!isProd) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => {
          for (const reg of regs) {
            reg.unregister().catch(() => {});
          }
        })
        .catch(() => {});
      return;
    }

    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        markUpdateAvailable(null, null, true);
      },
      onOfflineReady() {
        setDiagnostics((prev) => ({
          ...prev,
          swState: 'active',
          offlineReady: true,
        }));
        setOfflineReadyToast(true);
      },
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;
        registrationRef.current = registration;
        setDiagnostics((prev) => ({
          ...prev,
          swState: registration.waiting ? 'waiting' : 'active',
        }));
        if (registration.waiting) {
          markUpdateAvailable(null, null, false);
        }
      },
      onRegisterError(err) {
        setDiagnostics((prev) => ({
          ...prev,
          swState: 'error',
          errorMessage: err instanceof Error ? err.message : 'SW_REGISTER_FAILED',
        }));
      },
    });
    updateSWRef.current = updateSW;

    const handleControllerChange = () => {
      // Only auto-reload when the user explicitly clicked "Mettre à jour"
      // or when there are zero unsaved edits in this tab.
      if (userRequestedUpdateRef.current || !hasUnsavedRef.current) {
        safeReload();
      } else {
        markUpdateAvailable(null, null, false);
      }
    };
    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
    };
  }, [isProd, markUpdateAvailable, safeReload, swSupported]);

  // Multi-tab sync via BroadcastChannel
  useEffect(() => {
    const channel = createUpdateBroadcastChannel();
    channelRef.current = channel;
    if (!channel) return;

    const onMessage = (event: MessageEvent<UpdateBroadcastMessage>) => {
      if (!event.data || typeof event.data !== 'object') return;
      const action = resolveRemoteUpdateAction(event.data, hasUnsavedRef.current);
      if (action === 'prompt') {
        markUpdateAvailable(event.data.version ?? null, event.data.buildId ?? null, false);
      } else if (action === 'reload' && isProd) {
        safeReload();
      }
    };
    channel.addEventListener('message', onMessage);

    return () => {
      channel.removeEventListener('message', onMessage);
      channel.close();
      channelRef.current = null;
    };
  }, [isProd, markUpdateAvailable, safeReload]);

  // Startup, foreground visibility/focus, reconnect, and periodic update checks
  useEffect(() => {
    const startupTimer = window.setTimeout(() => {
      checkForUpdates(false);
    }, 2200);

    const intervalId = window.setInterval(() => {
      checkForUpdates(false);
    }, UPDATE_CHECK_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkForUpdates(false);
      }
    };
    const onFocus = () => {
      checkForUpdates(false);
    };
    const onOnline = () => {
      checkForUpdates(true);
    };
    const onOffline = () => {
      setDiagnostics((prev) => ({
        ...prev,
        status: prev.status === 'available' ? 'available' : 'offline',
      }));
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onFocus);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.clearTimeout(startupTimer);
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [checkForUpdates]);

  // Safe Vite preload & dynamic-import recovery without infinite reload loops
  useEffect(() => {
    const handlePreloadFailure = (event: Event, errorLike?: unknown) => {
      if (!isProd) return;
      const online = typeof navigator === 'undefined' ? true : navigator.onLine;
      if (!online) return;

      const decision = evaluateChunkReloadGuard(
        typeof sessionStorage !== 'undefined' ? sessionStorage : null,
      );
      if (decision.shouldReload) {
        event.preventDefault();
        registrationRef.current?.update().catch(() => {});
        window.location.reload();
        return;
      }

      setDiagnostics((prev) => ({
        ...prev,
        status: 'available',
        reloadBlockedByGuard: true,
        errorMessage:
          errorLike instanceof Error ? errorLike.message : 'ASSET_PRELOAD_OUTDATED',
      }));
    };

    const onVitePreloadError = (event: Event) => {
      handlePreloadFailure(event, (event as CustomEvent)?.detail);
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (isChunkLoadError(event.reason)) {
        handlePreloadFailure(event, event.reason);
      }
    };

    window.addEventListener('vite:preloadError', onVitePreloadError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);
    return () => {
      window.removeEventListener('vite:preloadError', onVitePreloadError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
    };
  }, [isProd]);

  // Clear stale reload guard after a healthy session boots
  useEffect(() => {
    const healthyTimer = window.setTimeout(() => {
      clearChunkReloadGuard(typeof sessionStorage !== 'undefined' ? sessionStorage : null);
    }, 10000);
    return () => window.clearTimeout(healthyTimer);
  }, []);

  const snoozed = snoozedUntil > Date.now();
  const updateAvailable = diagnostics.status === 'available' || diagnostics.status === 'updating';

  return {
    diagnostics,
    updateAvailable,
    offlineReadyToast,
    dismissOfflineReady,
    snoozed,
    snoozeUpdate,
    applyUpdate,
    checkForUpdates,
  };
}
