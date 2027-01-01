import React, {useEffect, useRef, useState} from 'react';
import {ArrowLeft, Download, Plus, RotateCcw, Upload} from 'lucide-react';
import {CloudAccountCard} from '../components/CloudAccountCard';
import {EXTRA_TRANSLATIONS} from '../i18n/extraTranslations';
import {formatMonthDay, type TranslationDict} from '../i18n/translations';
import {
  estimateStorageUsage,
  exportFullBackup,
  importFullBackup,
} from '../services/storage';
import type {
  AppSettings,
  BackupPayload,
  EventRecord,
  Language,
  MemoryItem,
  WishItem,
} from '../types/siku';
import {formatBytes} from '../utils/dateCountdown';
import {MAX_BACKUP_FILE_BYTES, safeJsonParse} from '../utils/security';

interface AccountViewProps {
  t: TranslationDict;
  language: Language;
  settings: AppSettings;
  events: EventRecord[];
  memories?: MemoryItem[];
  wishes?: WishItem[];
  totalMemories: number;
  totalWishes: number;
  onSaveSettings: (next: AppSettings) => Promise<void>;
  onSelectEvent: (eventId: string) => void;
  onOpenCreate: () => void;
  onResetDemo: () => Promise<void>;
  onBackupRestored: (data: {
    events: EventRecord[];
    memories: BackupPayload['memories'];
    wishes: WishItem[];
    settings: AppSettings;
  }) => void;
  onBack: () => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  t,
  language,
  settings,
  events,
  memories = [],
  wishes = [],
  totalMemories,
  totalWishes,
  onSaveSettings,
  onSelectEvent,
  onOpenCreate,
  onResetDemo,
  onBackupRestored,
  onBack,
}) => {
  const tx = EXTRA_TRANSLATIONS[language];
  const restoreInputRef = useRef<HTMLInputElement | null>(null);
  const [displayName, setDisplayName] = useState(settings.owner.displayName);
  const [email, setEmail] = useState(settings.owner.email);
  const [city, setCity] = useState(settings.owner.city);
  const [storageInfo, setStorageInfo] = useState<{usageBytes: number; quotaBytes: number | null}>({
    usageBytes: 0,
    quotaBytes: null,
  });
  const [notice, setNotice] = useState<{type: 'ok' | 'err'; text: string} | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    estimateStorageUsage().then(setStorageInfo);
  }, [events.length, totalMemories]);

  const flash = (type: 'ok' | 'err', text: string) => {
    setNotice({type, text});
    window.setTimeout(() => setNotice((curr) => (curr?.text === text ? null : curr)), 4000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings({
      ...settings,
      owner: {
        ...settings.owner,
        displayName: displayName.trim(),
        email: email.trim(),
        city: city.trim(),
      },
    });
    flash('ok', t.common.saved);
  };

  const handleExport = async () => {
    const payload = await exportFullBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `siku-lako-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flash('ok', t.account.backupExported);
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_BACKUP_FILE_BYTES) {
      flash('err', t.account.backupError);
      return;
    }
    try {
      const text = await file.text();
      const parsed = safeJsonParse(text, MAX_BACKUP_FILE_BYTES);
      const restored = await importFullBackup(parsed);
      onBackupRestored(restored);
      flash('ok', t.account.backupRestored);
    } catch {
      flash('err', t.account.backupError);
    }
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
        <h1 className="sl-h1 text-[var(--sl-text)]">{t.account.title}</h1>
        <p className="mt-2 max-w-xl text-sm text-[var(--sl-text-muted)]">{t.account.subtitle}</p>
      </div>

      {notice && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${
            notice.type === 'ok'
              ? 'border-[var(--sl-border-strong)] bg-[var(--sl-surface-elevated)] text-[var(--sl-text)]'
              : 'border-amber-500/40 bg-amber-500/12 text-[var(--sl-text)]'
          }`}
        >
          {notice.text}
        </div>
      )}

      <CloudAccountCard
        language={language}
        settings={settings}
        events={events}
        memories={memories}
        wishes={wishes}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSaveProfile}
          className="siku-surface space-y-5 rounded-3xl p-6 lg:col-span-6 md:p-8"
        >
          <h2 className="sl-h2 text-[var(--sl-text)]">{t.account.profileSection}</h2>

          <label className="block space-y-1.5">
            <span className="text-xs text-[var(--sl-text-muted)]">{t.account.displayName}</span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs text-[var(--sl-text-muted)]">{t.account.email}</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs text-[var(--sl-text-muted)]">{t.account.city}</span>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
            />
          </label>

          <p className="text-xs leading-relaxed text-[var(--sl-text-muted)]">
            {t.account.privacyLocalNote}
          </p>

          <button
            type="submit"
            className="siku-btn-primary inline-flex min-h-[44px] items-center justify-center rounded-xl px-6 py-2 text-sm font-semibold"
          >
            {t.common.save}
          </button>
        </form>

        <div className="space-y-6 lg:col-span-6">
          <section className="siku-surface space-y-4 rounded-3xl p-6 md:p-8">
            <h2 className="sl-h2 text-[var(--sl-text)]">{t.account.storageSection}</h2>
            <div className="grid grid-cols-2 gap-4 border-t border-[var(--sl-border)] pt-4 sm:grid-cols-4">
              <div>
                <p className="text-xs text-[var(--sl-text-muted)]">
                  {t.account.storageEventsCount}
                </p>
                <p className="font-mono-num mt-1 text-xl font-semibold text-[var(--sl-text)]">
                  {events.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--sl-text-muted)]">
                  {t.account.storageMemoriesCount}
                </p>
                <p className="font-mono-num mt-1 text-xl font-semibold text-[var(--sl-text)]">
                  {totalMemories}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--sl-text-muted)]">{tx.wishes.storageLabel}</p>
                <p className="font-mono-num mt-1 text-xl font-semibold text-[var(--sl-text)]">
                  {totalWishes}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--sl-text-muted)]">{t.account.storageUsed}</p>
                <p className="font-mono-num mt-1 text-xl font-semibold text-[var(--sl-text)]">
                  {formatBytes(storageInfo.usageBytes)}
                </p>
              </div>
            </div>
          </section>

          <section className="siku-surface space-y-4 rounded-3xl p-6 md:p-8">
            <h2 className="sl-h2 text-[var(--sl-text)]">{t.account.backupSection}</h2>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExport}
                className="siku-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
              >
                <Download className="h-4 w-4" />
                <span>{t.account.exportBackup}</span>
              </button>

              <input
                ref={restoreInputRef}
                type="file"
                accept="application/json"
                onChange={handleRestoreFile}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => restoreInputRef.current?.click()}
                className="siku-btn-secondary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium"
              >
                <Upload className="h-4 w-4" />
                <span>{t.account.importBackup}</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--sl-border)] px-4 py-2 text-sm text-[var(--sl-text-muted)] hover:border-[var(--sl-border-strong)] hover:text-[var(--sl-text)]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.account.resetDemoBtn}</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      <section className="siku-surface space-y-4 rounded-3xl p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="sl-h2 text-[var(--sl-text)]">{t.account.eventsSection}</h2>
          <button
            type="button"
            onClick={onOpenCreate}
            className="siku-btn-secondary inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-1.5 text-xs font-medium"
          >
            <Plus className="h-4 w-4" />
            <span>{t.nav.newEvent}</span>
          </button>
        </div>

        <div className="divide-y divide-[var(--sl-border)]">
          {events.map((ev) => {
            const isActive = ev.id === settings.activeEventId;
            return (
              <div
                key={ev.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--sl-text)]">{ev.fullName}</p>
                  <p className="mt-0.5 text-xs text-[var(--sl-text-muted)]">
                    {formatMonthDay(ev.eventDay, ev.eventMonth, language)}
                    <span className="mx-1.5 opacity-40" aria-hidden="true">
                      ·
                    </span>
                    {ev.timezone}
                    {ev.isDemo && (
                      <>
                        <span className="mx-1.5 opacity-40" aria-hidden="true">
                          ·
                        </span>
                        <span>{t.common.demoLabel}</span>
                      </>
                    )}
                  </p>
                </div>
                {isActive ? (
                  <span className="text-xs font-semibold text-[var(--sl-accent)]">
                    {t.account.activeBadge}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectEvent(ev.id)}
                    className="siku-btn-secondary inline-flex min-h-[40px] items-center justify-center rounded-xl px-4 py-1.5 text-xs font-medium"
                  >
                    {t.account.switchEvent}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{backgroundColor: 'var(--sl-overlay-bg)'}}
          role="dialog"
          aria-modal="true"
        >
          <div className="siku-surface-elevated w-full max-w-sm rounded-2xl p-6">
            <h3 className="sl-h3 text-[var(--sl-text)]">{t.account.resetDemoBtn}</h3>
            <p className="mt-2 text-sm text-[var(--sl-text-muted)]">
              {t.account.resetDemoConfirm}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="siku-btn-secondary min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  setConfirmReset(false);
                  await onResetDemo();
                }}
                className="siku-btn-primary min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold"
              >
                {t.common.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
