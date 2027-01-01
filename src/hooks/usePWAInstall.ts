import {useEffect, useState} from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome: 'accepted' | 'dismissed'; platform: string}>;
}

export type InstallOutcome = 'installed' | 'dismissed' | 'unavailable';

interface PWAInstallSnapshot {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
  isIOS: boolean;
}

let initialized = false;
const listeners = new Set<() => void>();

let snapshot: PWAInstallSnapshot = {
  deferredPrompt: null,
  isInstalled: false,
  isIOS: false,
};

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as {standalone?: boolean}).standalone === true
  );
}

function detectIOS(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(ua);
}

/**
 * Registers global beforeinstallprompt & appinstalled listeners once at startup
 * so the native browser install prompt is never missed before React mounts.
 */
export function initPWAInstallListener(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  snapshot = {
    deferredPrompt: snapshot.deferredPrompt,
    isInstalled: detectStandalone(),
    isIOS: detectIOS(),
  };

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    snapshot = {
      ...snapshot,
      deferredPrompt: e as BeforeInstallPromptEvent,
      isInstalled: false,
    };
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    snapshot = {
      ...snapshot,
      deferredPrompt: null,
      isInstalled: true,
    };
    notifyListeners();
  });

  const media = window.matchMedia?.('(display-mode: standalone)');
  if (media && typeof media.addEventListener === 'function') {
    media.addEventListener('change', (ev) => {
      snapshot = {
        ...snapshot,
        isInstalled: ev.matches || detectStandalone(),
        deferredPrompt: ev.matches ? null : snapshot.deferredPrompt,
      };
      notifyListeners();
    });
  }
}

export async function triggerDirectPWAInstall(): Promise<InstallOutcome> {
  initPWAInstallListener();
  const promptEvent = snapshot.deferredPrompt;
  if (!promptEvent) {
    return 'unavailable';
  }

  // A BeforeInstallPromptEvent can only be invoked once
  snapshot = {...snapshot, deferredPrompt: null};
  notifyListeners();

  try {
    await promptEvent.prompt();
    const {outcome} = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      snapshot = {...snapshot, isInstalled: true, deferredPrompt: null};
      notifyListeners();
      return 'installed';
    }
    return 'dismissed';
  } catch {
    return 'unavailable';
  }
}

export function usePWAInstall() {
  initPWAInstallListener();
  const [state, setState] = useState<PWAInstallSnapshot>(snapshot);

  useEffect(() => {
    const sync = () => setState(snapshot);
    listeners.add(sync);
    sync();
    return () => {
      listeners.delete(sync);
    };
  }, []);

  return {
    isInstallable: Boolean(state.deferredPrompt),
    isInstalled: state.isInstalled,
    isIOS: state.isIOS,
    install: triggerDirectPWAInstall,
  };
}
