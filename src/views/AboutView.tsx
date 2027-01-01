import React from 'react';
import {ArrowUpRight, Loader2, Mail, RefreshCw} from 'lucide-react';
import {BrandMark} from '../components/BrandMark';
import {APP_VERSION_INFO, formatVersionLabel} from '../config/appVersion';
import type {TranslationDict} from '../i18n/translations';
import type {ServiceWorkerLifecycleState, UpdateDiagnostics, UpdateStatus} from '../services/updateManager';
import type {Language} from '../types/siku';

interface AboutViewProps {
  t: TranslationDict;
  language: Language;
  updateDiagnostics?: UpdateDiagnostics;
  onCheckForUpdates?: () => Promise<void>;
  onApplyUpdate?: () => Promise<void>;
}

const ABOUT_COPY: Record<
  Language,
  {
    intro: string;
    philosophyTitle: string;
    philosophyBody: string;
    featuresTitle: string;
    features: Array<{name: string; detail: string}>;
    productTitle: string;
    appLabel: string;
    versionLabel: string;
    creatorLabel: string;
    languagesLabel: string;
    licenseLabel: string;
    licenseValue: string;
    linksLabel: string;
    appUrlLabel: string;
    repoUrlLabel: string;
    diagTitle: string;
    diagSubtitle: string;
    diagStatusLabel: string;
    diagSwLabel: string;
    diagOfflineLabel: string;
    diagLastCheckLabel: string;
    diagNeverChecked: string;
    diagYes: string;
    diagNo: string;
    diagCheckBtn: string;
    diagCheckingBtn: string;
    diagApplyBtn: string;
    diagStatusMap: Record<UpdateStatus, string>;
    diagSwMap: Record<ServiceWorkerLifecycleState, string>;
    diagGuardWarning: string;
  }
> = {
  fr: {
    intro:
      'Un espace personnel pensé pour attendre, célébrer et conserver chaque anniversaire avec sobriété.',
    philosophyTitle: 'Philosophie',
    philosophyBody:
      'Un anniversaire mérite mieux qu’une simple alerte sur un calendrier. SIKU LAKO réunit le temps qui rapproche, les souvenirs qui restent et les mots des proches dans une interface calme, privée et conçue pour durer.',
    featuresTitle: 'Fonctionnalités essentielles',
    features: [
      {name: 'Compte à rebours', detail: 'Calcul en temps réel et renouvellement annuel automatique.'},
      {name: 'Souvenirs personnels', detail: 'Galerie privée stockée directement sur votre appareil.'},
      {name: 'Personnalisation', detail: 'Thèmes sombres sur mesure et trois langues.'},
      {name: 'Partage', detail: 'Lien autonome, code QR téléchargeable, carte 9:16 et mur de vœux.'},
      {name: 'Expérience anniversaire', detail: 'Mode célébration dédié le jour venu.'},
    ],
    productTitle: 'Informations du produit',
    appLabel: 'Application',
    versionLabel: 'Version',
    creatorLabel: 'Créateur',
    languagesLabel: 'Langues',
    licenseLabel: 'Licence',
    licenseValue: 'Non spécifiée (dépôt personnel)',
    linksLabel: 'Ressources',
    appUrlLabel: 'sikulako.vercel.app',
    repoUrlLabel: 'GitHub · Bienvenu945/SIKULAKO',
    diagTitle: 'Mises à jour & cache',
    diagSubtitle: 'Vérifiez l’état de la version installée sans toucher à vos données locales.',
    diagStatusLabel: 'État',
    diagSwLabel: 'Cache hors ligne',
    diagOfflineLabel: 'Prêt hors ligne',
    diagLastCheckLabel: 'Dernière vérification',
    diagNeverChecked: 'Pas encore effectuée',
    diagYes: 'Oui',
    diagNo: 'En attente',
    diagCheckBtn: 'Vérifier les mises à jour',
    diagCheckingBtn: 'Vérification…',
    diagApplyBtn: 'Mettre à jour',
    diagStatusMap: {
      idle: 'En veille',
      checking: 'Vérification en cours',
      available: 'Nouvelle version disponible',
      updating: 'Mise à jour en cours',
      'up-to-date': 'À jour',
      offline: 'Hors ligne',
      error: 'Erreur de vérification',
    },
    diagSwMap: {
      unsupported: 'Non pris en charge',
      'disabled-dev': 'Désactivé en mode développement',
      registering: 'Initialisation',
      active: 'Actif',
      waiting: 'Nouvelle version en attente',
      error: 'Erreur du service de cache',
    },
    diagGuardWarning:
      'Le rechargement automatique a été suspendu pour éviter une boucle. Utilisez le bouton « Mettre à jour ».',
  },
  en: {
    intro:
      'A personal space crafted to anticipate, celebrate, and keep every birthday with quiet elegance.',
    philosophyTitle: 'Philosophy',
    philosophyBody:
      'A birthday deserves more than a fleeting calendar reminder. SIKU LAKO brings together the countdown ahead, the memories you cherish, and notes from loved ones in a calm, private interface built to endure.',
    featuresTitle: 'Core features',
    features: [
      {name: 'Countdown', detail: 'Live timezone-aware clock with automatic annual renewal.'},
      {name: 'Personal memories', detail: 'Private gallery kept directly on your device.'},
      {name: 'Personalization', detail: 'Custom dark themes across three languages.'},
      {name: 'Sharing', detail: 'Self-contained link, downloadable QR code, 9:16 card, and wishes wall.'},
      {name: 'Birthday experience', detail: 'Dedicated celebration view when the day arrives.'},
    ],
    productTitle: 'Product details',
    appLabel: 'Application',
    versionLabel: 'Version',
    creatorLabel: 'Creator',
    languagesLabel: 'Languages',
    licenseLabel: 'License',
    licenseValue: 'Unspecified (personal repository)',
    linksLabel: 'Resources',
    appUrlLabel: 'sikulako.vercel.app',
    repoUrlLabel: 'GitHub · Bienvenu945/SIKULAKO',
    diagTitle: 'Updates & cache',
    diagSubtitle: 'Inspect the installed build state without affecting your local data.',
    diagStatusLabel: 'Status',
    diagSwLabel: 'Offline cache',
    diagOfflineLabel: 'Offline ready',
    diagLastCheckLabel: 'Last check',
    diagNeverChecked: 'Not checked yet',
    diagYes: 'Yes',
    diagNo: 'Pending',
    diagCheckBtn: 'Check for updates',
    diagCheckingBtn: 'Checking…',
    diagApplyBtn: 'Update',
    diagStatusMap: {
      idle: 'Idle',
      checking: 'Checking',
      available: 'New version available',
      updating: 'Updating',
      'up-to-date': 'Up to date',
      offline: 'Offline',
      error: 'Check error',
    },
    diagSwMap: {
      unsupported: 'Unsupported',
      'disabled-dev': 'Disabled in development',
      registering: 'Initializing',
      active: 'Active',
      waiting: 'New version waiting',
      error: 'Cache worker error',
    },
    diagGuardWarning:
      'Automatic reload was paused to prevent a loop. Use the "Update" button.',
  },
  sw: {
    intro:
      'Nafasi ya kibinafsi iliyoundwa kusubiri, kusherehekea na kuhifadhi kila siku ya kuzaliwa kwa utulivu.',
    philosophyTitle: 'Falsafa',
    philosophyBody:
      'Siku ya kuzaliwa inastahili zaidi ya ukumbusho wa kawaida wa kalenda. SIKU LAKO inaunganisha muda uliobaki, kumbukumbu zako na ujumbe wa wapendwa ndani ya kiolesura tulivu na cha siri.',
    featuresTitle: 'Huduma muhimu',
    features: [
      {name: 'Kihesabu siku', detail: 'Hesabu ya muda halisi na kurudia kila mwaka peke yake.'},
      {name: 'Kumbukumbu binafsi', detail: 'Picha zako zinahifadhiwa moja kwa moja kwenye kifaa chako.'},
      {name: 'Ubinafsishaji', detail: 'Mandhari za giza zinazobadilishwa na lugha tatu.'},
      {name: 'Kushiriki', detail: 'Kiungo kinachojitegemea, QR ya kupakua, kadi 9:16 na ukuta wa matakwa.'},
      {name: 'Sherehe', detail: 'Mwonekano maalum wa sherehe siku ikifika.'},
    ],
    productTitle: 'Maelezo ya bidhaa',
    appLabel: 'Programu',
    versionLabel: 'Toleo',
    creatorLabel: 'Mbunifu',
    languagesLabel: 'Lugha',
    licenseLabel: 'Leseni',
    licenseValue: 'Haijaainishwa (hazina binafsi)',
    linksLabel: 'Viungo',
    appUrlLabel: 'sikulako.vercel.app',
    repoUrlLabel: 'GitHub · Bienvenu945/SIKULAKO',
    diagTitle: 'Masasisho na hifadhi',
    diagSubtitle: 'Angalia hali ya toleo bila kuathiri data zako kwenye kifaa.',
    diagStatusLabel: 'Hali',
    diagSwLabel: 'Hifadhi ya nje ya mtandao',
    diagOfflineLabel: 'Tayari nje ya mtandao',
    diagLastCheckLabel: 'Ukaguzi wa mwisho',
    diagNeverChecked: 'Bado haijakaguliwa',
    diagYes: 'Ndiyo',
    diagNo: 'Inasubiri',
    diagCheckBtn: 'Kagua masasisho',
    diagCheckingBtn: 'Inakagua…',
    diagApplyBtn: 'Sasisha',
    diagStatusMap: {
      idle: 'Imetulia',
      checking: 'Inakagua',
      available: 'Toleo jipya linapatikana',
      updating: 'Inasasisha',
      'up-to-date': 'Imesasishwa',
      offline: 'Nje ya mtandao',
      error: 'Hitilafu ya ukaguzi',
    },
    diagSwMap: {
      unsupported: 'Haitumiki',
      'disabled-dev': 'Imezimwa katika majaribio',
      registering: 'Inaanza',
      active: 'Inafanya kazi',
      waiting: 'Toleo jipya linasubiri',
      error: 'Hitilafu ya huduma',
    },
    diagGuardWarning:
      'Kupakia upya peke yake kumesitishwa kuzuia mzunguko. Tumia kitufe cha « Sasisha ».',
  },
};

function formatLastChecked(iso: string | null, language: Language, fallback: string): string {
  if (!iso) return fallback;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return fallback;
  const locale = language === 'fr' ? 'fr-FR' : language === 'sw' ? 'sw-KE' : 'en-US';
  return date.toLocaleString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short',
  });
}

export const AboutView: React.FC<AboutViewProps> = ({
  t,
  language,
  updateDiagnostics,
  onCheckForUpdates,
  onApplyUpdate,
}) => {
  const copy = ABOUT_COPY[language];
  const versionText = formatVersionLabel(APP_VERSION_INFO);
  const isChecking = updateDiagnostics?.status === 'checking';
  const isUpdating = updateDiagnostics?.status === 'updating';
  const updateReady =
    updateDiagnostics?.status === 'available' || updateDiagnostics?.status === 'updating';

  return (
    <article className="siku-enter mx-auto max-w-3xl space-y-12 md:space-y-14">
      {/* A. Identité */}
      <header className="space-y-5 border-b border-[var(--sl-border)] pb-10">
        <div className="flex items-center gap-4">
          <div className="siku-glass-primary flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-[var(--sl-text)]">
            <BrandMark size={28} />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold tracking-[0.06em] text-[var(--sl-text)] sm:text-4xl">
              SIKU LAKO
            </h1>
            <p className="mt-1 text-sm text-[var(--sl-text-muted)]">{t.brand.tagline}</p>
          </div>
        </div>
        <p className="max-w-xl text-base leading-relaxed text-[var(--sl-text-muted)] md:text-lg">
          {copy.intro}
        </p>
      </header>

      {/* B. Philosophie */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[var(--sl-text)]">
          {copy.philosophyTitle}
        </h2>
        <p className="max-w-2xl text-[15px] leading-relaxed text-[var(--sl-text-muted)]">
          {copy.philosophyBody}
        </p>
      </section>

      {/* C. Fonctionnalités essentielles — compact hairline list */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-[var(--sl-text)]">
          {copy.featuresTitle}
        </h2>
        <ul className="siku-solid divide-y divide-[var(--sl-border)] rounded-3xl px-6 py-1">
          {copy.features.map((item) => (
            <li
              key={item.name}
              className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
            >
              <span className="font-display text-sm font-semibold text-[var(--sl-text)] whitespace-nowrap">
                {item.name}
              </span>
              <span className="text-sm text-[var(--sl-text-muted)] sm:text-right">
                {item.detail}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* D. Informations du produit — understated real metadata */}
      <section className="space-y-4 border-t border-[var(--sl-border)] pt-10">
        <h2 className="font-display text-lg font-semibold text-[var(--sl-text)]">
          {copy.productTitle}
        </h2>
        <dl className="divide-y divide-[var(--sl-border)] text-sm">
          <InfoRow label={copy.appLabel} value="SIKU LAKO" />
          <InfoRow label={copy.versionLabel} value={versionText} mono />
          <InfoRow label={copy.languagesLabel} value="Français · English · Swahili" />
          <InfoRow label={copy.licenseLabel} value={copy.licenseValue} />
          <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-[var(--sl-text-muted)]">{copy.creatorLabel}</dt>
            <dd className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[var(--sl-text)]">
              <span className="font-medium">{t.about.creatorName}</span>
              <a
                href={`mailto:${t.about.creatorEmail}`}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--sl-text-muted)] underline decoration-[var(--sl-border-strong)] underline-offset-4 transition-colors hover:text-[var(--sl-text)]"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span>{t.about.creatorEmail}</span>
              </a>
            </dd>
          </div>
          <div className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-[var(--sl-text-muted)]">{copy.linksLabel}</dt>
            <dd className="flex flex-wrap items-center gap-4">
              <a
                href="https://sikulako.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--sl-text)] underline decoration-[var(--sl-border-strong)] underline-offset-4 transition-opacity hover:opacity-75"
              >
                <span>{copy.appUrlLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </a>
              <a
                href="https://github.com/Bienvenu945/SIKULAKO"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--sl-text)] underline decoration-[var(--sl-border-strong)] underline-offset-4 transition-opacity hover:opacity-75"
              >
                <span>{copy.repoUrlLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </a>
            </dd>
          </div>
        </dl>
      </section>

      {/* E. Mises à jour & diagnostic du cache */}
      {updateDiagnostics && (
        <section className="siku-glass-secondary space-y-5 rounded-3xl p-6 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-semibold text-[var(--sl-text)]">
                {copy.diagTitle}
              </h2>
              <p className="text-xs leading-relaxed text-[var(--sl-text-muted)]">
                {copy.diagSubtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onCheckForUpdates && (
                <button
                  type="button"
                  disabled={isChecking || isUpdating}
                  onClick={() => {
                    void onCheckForUpdates();
                  }}
                  className="siku-btn-secondary inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium whitespace-nowrap disabled:opacity-60"
                >
                  {isChecking ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  <span>{isChecking ? copy.diagCheckingBtn : copy.diagCheckBtn}</span>
                </button>
              )}
              {updateReady && onApplyUpdate && (
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => {
                    void onApplyUpdate();
                  }}
                  className="siku-btn-primary inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold whitespace-nowrap disabled:opacity-60"
                >
                  {isUpdating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{copy.diagApplyBtn}</span>
                </button>
              )}
            </div>
          </div>

          <dl className="divide-y divide-[var(--sl-border)] text-xs sm:text-sm">
            <InfoRow
              label={copy.diagStatusLabel}
              value={copy.diagStatusMap[updateDiagnostics.status]}
            />
            <InfoRow
              label={copy.diagSwLabel}
              value={copy.diagSwMap[updateDiagnostics.swState]}
            />
            <InfoRow
              label={copy.diagOfflineLabel}
              value={updateDiagnostics.offlineReady ? copy.diagYes : copy.diagNo}
            />
            <InfoRow
              label={copy.diagLastCheckLabel}
              value={formatLastChecked(
                updateDiagnostics.lastCheckedAt,
                language,
                copy.diagNeverChecked,
              )}
              mono
            />
            {updateDiagnostics.availableVersion && (
              <InfoRow
                label={copy.versionLabel}
                value={`v${updateDiagnostics.availableVersion}${
                  updateDiagnostics.availableBuildId
                    ? ` · ${updateDiagnostics.availableBuildId}`
                    : ''
                }`}
                mono
              />
            )}
          </dl>

          {updateDiagnostics.reloadBlockedByGuard && (
            <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-[var(--sl-text)]">
              {copy.diagGuardWarning}
            </p>
          )}
          {updateDiagnostics.errorMessage && !updateDiagnostics.reloadBlockedByGuard && (
            <p className="font-mono-num text-[11px] text-[var(--sl-text-muted)]">
              {updateDiagnostics.errorMessage}
            </p>
          )}
        </section>
      )}
    </article>
  );
};

const InfoRow: React.FC<{label: string; value: string; mono?: boolean}> = ({
  label,
  value,
  mono = false,
}) => (
  <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
    <dt className="text-[var(--sl-text-muted)]">{label}</dt>
    <dd className={`text-[var(--sl-text)] ${mono ? 'font-mono-num' : ''}`}>{value}</dd>
  </div>
);
