import React from 'react';
import {ArrowUpRight, Mail} from 'lucide-react';
import pkg from '../../package.json';
import {BrandMark} from '../components/BrandMark';
import type {TranslationDict} from '../i18n/translations';
import type {Language} from '../types/siku';

interface AboutViewProps {
  t: TranslationDict;
  language: Language;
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
      {name: 'Personnalisation', detail: 'Thèmes clairs, sombres ou sur mesure, et trois langues.'},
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
      {name: 'Personalization', detail: 'Light, dark, and custom themes across three languages.'},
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
      {name: 'Ubinafsishaji', detail: 'Mandhari za mwanga, giza au rangi zako, na lugha tatu.'},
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
  },
};

export const AboutView: React.FC<AboutViewProps> = ({t, language}) => {
  const copy = ABOUT_COPY[language];
  const appVersion = typeof pkg.version === 'string' && pkg.version ? pkg.version : '0.0.0';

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
          <InfoRow label={copy.versionLabel} value={appVersion} mono />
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
