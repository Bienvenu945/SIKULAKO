import React, {useState} from 'react';
import {ArrowLeft, Bell, Info} from 'lucide-react';
import type {TranslationDict} from '../i18n/translations';
import {
  getNotificationPermission,
  requestNotificationPermission,
  showPersistentNotification,
  type NotificationStatus,
} from '../services/notifications';
import type {EventRecord} from '../types/siku';

interface NotificationsViewProps {
  t: TranslationDict;
  event: EventRecord;
  onUpdateEvent: (updated: EventRecord) => Promise<void>;
  onBack: () => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  t,
  event,
  onUpdateEvent,
  onBack,
}) => {
  const [permission, setPermission] = useState<NotificationStatus>(getNotificationPermission());
  const [notice, setNotice] = useState<string | null>(null);

  const permissionLabel =
    permission === 'granted'
      ? t.notifications.permissionGranted
      : permission === 'denied'
        ? t.notifications.permissionDenied
        : permission === 'unsupported'
          ? t.notifications.permissionUnsupported
          : t.notifications.permissionDefault;

  const handleRequestPermission = async () => {
    const next = await requestNotificationPermission();
    setPermission(next);
  };

  const handleTestNotification = async () => {
    const sent = await showPersistentNotification(
      t.notifications.notificationTitle,
      t.notifications.notificationBodyDays
        .replace('{days}', '3')
        .replace('{name}', event.fullName),
    );
    if (sent) {
      setNotice(t.notifications.testSent);
      window.setTimeout(() => setNotice(null), 3500);
    }
  };

  const updateReminder = async (patch: Partial<EventRecord['reminders']>) => {
    await onUpdateEvent({
      ...event,
      reminders: {...event.reminders, ...patch},
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="siku-enter space-y-8">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex min-h-[40px] items-center gap-2 text-sm text-[var(--sl-text-muted)] hover:text-[var(--sl-text)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.common.back}</span>
        </button>
        <h1 className="sl-h1 text-[var(--sl-text)]">{t.notifications.title}</h1>
        <p className="mt-2 max-w-xl text-sm text-[var(--sl-text-muted)]">
          {t.notifications.subtitle}
        </p>
      </div>

      {notice && (
        <div
          role="status"
          className="siku-surface rounded-xl px-4 py-3 text-sm font-medium text-[var(--sl-text)]"
        >
          {notice}
        </div>
      )}

      <section className="siku-surface space-y-5 rounded-3xl p-6 md:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs text-[var(--sl-text-muted)]">
              {t.notifications.permissionLabel}
            </p>
            <p className="mt-1 text-base font-semibold text-[var(--sl-text)]">
              {permissionLabel}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {permission !== 'granted' && permission !== 'unsupported' && (
              <button
                type="button"
                onClick={handleRequestPermission}
                className="siku-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold"
              >
                <Bell className="h-4 w-4" />
                <span>{t.notifications.requestPermissionBtn}</span>
              </button>
            )}
            {permission === 'granted' && (
              <button
                type="button"
                onClick={handleTestNotification}
                className="siku-btn-secondary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2 text-sm font-medium"
              >
                <Bell className="h-4 w-4" />
                <span>{t.notifications.testNotificationBtn}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="siku-surface space-y-4 rounded-3xl p-6 md:p-8">
        <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-4 border-b border-[var(--sl-border)] pb-4">
          <span className="text-base font-semibold text-[var(--sl-text)]">
            {t.notifications.enableReminders}
          </span>
          <input
            type="checkbox"
            checked={event.reminders.enabled}
            onChange={(e) => updateReminder({enabled: e.target.checked})}
            className="h-5 w-5 accent-[var(--sl-accent)]"
          />
        </label>

        <h2 className="pt-2 text-xs text-[var(--sl-text-muted)]">
          {t.notifications.scheduleTitle}
        </h2>

        <div className="divide-y divide-[var(--sl-border)]">
          {[
            {key: 'days7' as const, label: t.notifications.days7},
            {key: 'days3' as const, label: t.notifications.days3},
            {key: 'days1' as const, label: t.notifications.days1},
            {key: 'dayOf' as const, label: t.notifications.dayOf},
          ].map((item) => (
            <label
              key={item.key}
              className="flex min-h-[52px] cursor-pointer items-center justify-between gap-4 py-2"
            >
              <span
                className={`text-sm ${
                  event.reminders.enabled ? 'text-[var(--sl-text)]' : 'text-[var(--sl-text-muted)] opacity-50'
                }`}
              >
                {item.label}
              </span>
              <input
                type="checkbox"
                disabled={!event.reminders.enabled}
                checked={event.reminders[item.key]}
                onChange={(e) => updateReminder({[item.key]: e.target.checked})}
                className="h-5 w-5 accent-[var(--sl-accent)] disabled:opacity-40"
              />
            </label>
          ))}
        </div>
      </section>

      <div className="siku-surface-soft flex items-start gap-3 rounded-2xl p-5">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sl-accent)]" />
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[var(--sl-text)]">
            {t.notifications.honestNoteTitle}
          </p>
          <p className="text-xs leading-relaxed text-[var(--sl-text-muted)]">
            {t.notifications.honestNoteDesc}
          </p>
        </div>
      </div>
    </div>
  );
};
