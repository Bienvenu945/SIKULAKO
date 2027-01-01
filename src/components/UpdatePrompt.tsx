import React from 'react';
import {CheckCircle2, Loader2, RefreshCw, X} from 'lucide-react';
import type {UpdateDiagnostics} from '../services/updateManager';
import type {Language} from '../types/siku';

interface UpdatePromptProps {
  language: Language;
  diagnostics: UpdateDiagnostics;
  updateAvailable: boolean;
  snoozed: boolean;
  hasUnsavedChanges: boolean;
  offlineReadyToast: boolean;
  onApplyUpdate: () => Promise<void>;
  onSnooze: () => void;
  onDismissOfflineReady: () => void;
}

const COPY: Record<
  Language,
  {
    availableTitle: string;
    availableHint: string;
    unsavedHint: string;
    guardHint: string;
    updatingLabel: string;
    updateBtn: string;
    laterBtn: string;
    offlineReady: string;
    dismissLabel: string;
  }
> = {
  fr: {
    availableTitle: 'Une nouvelle version est disponible.',
    availableHint: 'Vos données, souvenirs, vœux et thèmes seront conservés.',
    unsavedHint:
      'Vous avez une saisie en cours. Terminez-la avant d’appliquer la mise à jour.',
    guardHint:
      'Certains fichiers ont changé depuis l’ouverture. Touchez « Mettre à jour » pour recharger proprement.',
    updatingLabel: 'Mise à jour…',
    updateBtn: 'Mettre à jour',
    laterBtn: 'Plus tard',
    offlineReady: 'Prêt pour une utilisation hors ligne.',
    dismissLabel: 'Fermer',
  },
  en: {
    availableTitle: 'A new version is available.',
    availableHint: 'Your data, memories, wishes, and themes are safely preserved.',
    unsavedHint:
      'You have unsaved work open. Finish editing before applying the update.',
    guardHint:
      'Some assets changed since this tab opened. Select "Update" to reload cleanly.',
    updatingLabel: 'Updating…',
    updateBtn: 'Update',
    laterBtn: 'Later',
    offlineReady: 'Ready for offline use.',
    dismissLabel: 'Dismiss',
  },
  sw: {
    availableTitle: 'Toleo jipya linapatikana.',
    availableHint: 'Data, kumbukumbu, matakwa na mandhari zako zitahifadhiwa salama.',
    unsavedHint:
      'Una fomu inayoendelea. Maliza kuhariri kabla ya kusasisha programu.',
    guardHint:
      'Baadhi ya faili zimebadilika. Gusa « Sasisha » ili kupakia upya kwa usalama.',
    updatingLabel: 'Inasasisha…',
    updateBtn: 'Sasisha',
    laterBtn: 'Baadaye',
    offlineReady: 'Tayari kutumika bila mtandao.',
    dismissLabel: 'Funga',
  },
};

export const UpdatePrompt: React.FC<UpdatePromptProps> = ({
  language,
  diagnostics,
  updateAvailable,
  snoozed,
  hasUnsavedChanges,
  offlineReadyToast,
  onApplyUpdate,
  onSnooze,
  onDismissOfflineReady,
}) => {
  const copy = COPY[language];
  const isUpdating = diagnostics.status === 'updating';
  const showUpdateSheet = updateAvailable && !snoozed;

  if (!showUpdateSheet && !offlineReadyToast) {
    return null;
  }

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-20 left-4 z-40 mx-auto flex max-w-md flex-col gap-2.5 md:right-6 md:bottom-6 md:left-auto"
      aria-live="polite"
    >
      {showUpdateSheet && (
        <section
          role="status"
          aria-atomic="true"
          className="siku-glass-primary sl-update-sheet pointer-events-auto rounded-2xl p-4"
        >
          <div className="flex items-start gap-3">
            <div className="siku-glass-subtle flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--sl-accent)]">
              {isUpdating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-display text-sm font-semibold leading-snug text-[var(--sl-text)]">
                {copy.availableTitle}
              </p>
              <p className="text-xs leading-relaxed text-[var(--sl-text-muted)]">
                {diagnostics.reloadBlockedByGuard
                  ? copy.guardHint
                  : hasUnsavedChanges
                    ? copy.unsavedHint
                    : copy.availableHint}
              </p>
              {diagnostics.availableVersion && (
                <p className="font-mono-num text-[11px] text-[var(--sl-text-muted)] opacity-80">
                  v{diagnostics.availableVersion}
                  {diagnostics.availableBuildId ? ` · ${diagnostics.availableBuildId}` : ''}
                </p>
              )}
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={isUpdating}
              onClick={onSnooze}
              className="siku-btn-secondary inline-flex min-h-[38px] items-center justify-center rounded-xl px-3.5 py-1.5 text-xs font-medium disabled:opacity-50"
            >
              {copy.laterBtn}
            </button>
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => {
                void onApplyUpdate();
              }}
              className="siku-btn-primary inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold disabled:opacity-70"
            >
              {isUpdating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{isUpdating ? copy.updatingLabel : copy.updateBtn}</span>
            </button>
          </div>
        </section>
      )}

      {offlineReadyToast && !showUpdateSheet && (
        <div
          role="status"
          className="siku-glass-primary sl-update-sheet pointer-events-auto flex items-center justify-between gap-3 rounded-2xl px-4 py-3"
        >
          <div className="flex items-center gap-2.5 text-xs font-medium text-[var(--sl-text)]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--sl-accent)]" />
            <span>{copy.offlineReady}</span>
          </div>
          <button
            type="button"
            onClick={onDismissOfflineReady}
            aria-label={copy.dismissLabel}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--sl-text-muted)] transition-colors hover:bg-[var(--sl-subtle-tint)] hover:text-[var(--sl-text)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
