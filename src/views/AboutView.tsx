import React from 'react';
import {Mail} from 'lucide-react';
import {BrandMark} from '../components/BrandMark';
import {OfficialCoverArt} from '../components/OfficialCoverArt';
import {EXTRA_TRANSLATIONS} from '../i18n/extraTranslations';
import type {TranslationDict} from '../i18n/translations';
import type {Language} from '../types/siku';

interface AboutViewProps {
  t: TranslationDict;
  language: Language;
}

const OFFICIAL_PALETTE = [
  {name: 'Midnight Blue', hex: '#071426'},
  {name: 'Deep Navy', hex: '#102B49'},
  {name: 'Titanium Silver', hex: '#D9E0E7'},
  {name: 'Light Titanium', hex: '#A9B5C2'},
  {name: 'Silver White', hex: '#F2F5F8'},
];

export const AboutView: React.FC<AboutViewProps> = ({t, language}) => {
  const tx = EXTRA_TRANSLATIONS[language];

  return (
    <div className="siku-enter space-y-10">
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center space-y-5 lg:col-span-7">
          <p className="text-xs tracking-[0.14em] text-[var(--sl-text-muted)]">
            {t.about.versionLabel}
            <span className="mx-2 opacity-40" aria-hidden="true">
              ·
            </span>
            {t.brand.tagline}
          </p>
          <h1 className="sl-h1 text-[var(--sl-text)]">{t.about.title}</h1>
          <p className="max-w-xl text-base leading-relaxed text-[var(--sl-text-muted)]">
            {t.about.missionBody}
          </p>

          <div className="siku-surface mt-2 rounded-2xl p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[var(--sl-text-muted)]">{t.about.creatorLabel}</p>
                <p className="font-display mt-1 text-2xl font-semibold text-[var(--sl-text)]">
                  {t.about.creatorName}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--sl-text-muted)]">{t.about.contactLabel}</p>
                <a
                  href={`mailto:${t.about.creatorEmail}`}
                  className="mt-1.5 inline-flex items-center gap-2 text-sm font-medium text-[var(--sl-text)] underline decoration-[var(--sl-border-strong)] underline-offset-4 transition-opacity hover:opacity-80"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span className="break-all">{t.about.creatorEmail}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="siku-surface h-full overflow-hidden rounded-3xl p-2">
            <OfficialCoverArt
              title="SIKU LAKO"
              subtitle="Your day. Your moment."
              compact
              className="h-full min-h-[260px] w-full rounded-[20px]"
            />
          </div>
        </div>
      </section>

      {/* Brand Mark & Self-Hosted Fonts */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="siku-surface flex items-start gap-5 rounded-3xl p-6 md:p-8">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--sl-accent)',
              color: 'var(--sl-accent-contrast)',
            }}
          >
            <BrandMark size={34} />
          </div>
          <div className="space-y-1.5">
            <h2 className="sl-h3 text-[var(--sl-text)]">{tx.identityTitle}</h2>
            <p className="text-sm leading-relaxed text-[var(--sl-text-muted)]">
              {tx.identityBody}
            </p>
          </div>
        </div>

        <div className="siku-surface space-y-2 rounded-3xl p-6 md:p-8">
          <h2 className="sl-h3 text-[var(--sl-text)]">{tx.fontsNoteTitle}</h2>
          <p className="text-sm leading-relaxed text-[var(--sl-text-muted)]">
            {tx.fontsNoteBody}
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="sl-h2 text-[var(--sl-text)]">{t.about.paletteTitle}</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {OFFICIAL_PALETTE.map((swatch) => (
            <div key={swatch.hex} className="siku-surface-soft overflow-hidden rounded-2xl">
              <div
                className="h-20 w-full border-b border-[var(--sl-border)]"
                style={{backgroundColor: swatch.hex}}
                aria-hidden="true"
              />
              <div className="p-3">
                <p className="text-xs font-medium text-[var(--sl-text)]">{swatch.name}</p>
                <p className="font-mono-num mt-0.5 text-xs text-[var(--sl-text-muted)]">
                  {swatch.hex}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="siku-surface space-y-4 rounded-3xl p-6 md:p-8">
          <h2 className="sl-h2 text-[var(--sl-text)]">{t.about.techTitle}</h2>
          <ul className="space-y-3 text-sm leading-relaxed text-[var(--sl-text-muted)]">
            {t.about.techItems.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span
                  className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--sl-accent)]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="siku-surface space-y-4 rounded-3xl p-6 md:p-8">
          <h2 className="sl-h2 text-[var(--sl-text)]">{t.about.privacyTitle}</h2>
          <p className="text-sm leading-relaxed text-[var(--sl-text-muted)]">
            {t.about.privacyBody}
          </p>
          <div className="border-t border-[var(--sl-border)] pt-4">
            <p className="text-xs text-[var(--sl-text-muted)]">{t.about.languagesTitle}</p>
            <p className="mt-1 text-sm font-medium text-[var(--sl-text)]">
              Français · English · Swahili
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
