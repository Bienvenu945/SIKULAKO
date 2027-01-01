import type {EventRecord, Language} from '../types/siku';
import {TRANSLATIONS} from '../i18n/translations';
import {calculateCountdown} from '../utils/dateCountdown';

export type NotificationStatus = 'granted' | 'denied' | 'default' | 'unsupported';

export function getNotificationPermission(): NotificationStatus {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission as NotificationStatus;
}

export async function requestNotificationPermission(): Promise<NotificationStatus> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  const result = await Notification.requestPermission();
  return result as NotificationStatus;
}

export async function showPersistentNotification(title: string, body: string): Promise<boolean> {
  if (getNotificationPermission() !== 'granted') return false;

  // Prefer persistent Service Worker notification when available (mobile PWA)
  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(title, {
        body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: 'siku-lako-reminder',
      });
      return true;
    } catch {
      // Fallback to standard Notification API
    }
  }

  try {
    new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
    });
    return true;
  } catch {
    return false;
  }
}

export function getPendingReminderKey(event: EventRecord): {key: string; daysRemaining: number} | null {
  if (!event.reminders.enabled) return null;
  const cd = calculateCountdown(event);
  if (cd.isBirthdayToday && event.reminders.dayOf) {
    return {key: `${cd.targetDateISO}:0`, daysRemaining: 0};
  }
  const dayTriggers: Array<{enabled: boolean; days: number}> = [
    {enabled: event.reminders.days7, days: 7},
    {enabled: event.reminders.days3, days: 3},
    {enabled: event.reminders.days1, days: 1},
  ];
  for (const t of dayTriggers) {
    if (t.enabled && cd.days === t.days) {
      return {key: `${cd.targetDateISO}:${t.days}`, daysRemaining: t.days};
    }
  }
  return null;
}

export async function maybeSendDueReminder(
  event: EventRecord,
  lang: Language,
): Promise<string | null> {
  if (getNotificationPermission() !== 'granted') return null;
  const pending = getPendingReminderKey(event);
  if (!pending) return null;
  if (event.reminders.lastNotifiedKey === pending.key) return null;

  const dict = TRANSLATIONS[lang];
  const body =
    pending.daysRemaining === 0
      ? dict.notifications.notificationBodyToday.replace('{name}', event.fullName)
      : dict.notifications.notificationBodyDays
          .replace('{days}', String(pending.daysRemaining))
          .replace('{name}', event.fullName);

  const sent = await showPersistentNotification(dict.notifications.notificationTitle, body);
  return sent ? pending.key : null;
}
