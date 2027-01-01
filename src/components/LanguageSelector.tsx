import React from 'react';
import {SUPPORTED_LANGUAGES} from '../i18n/translations';
import type {Language} from '../types/siku';

interface LanguageSelectorProps {
  value: Language;
  onChange: (lang: Language) => void;
  variant?: 'compact' | 'detailed';
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  value,
  onChange,
  variant = 'compact',
}) => {
  if (variant === 'detailed') {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {SUPPORTED_LANGUAGES.map((lang) => {
          const active = value === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => onChange(lang.code)}
              aria-pressed={active}
              className={`flex min-h-[56px] flex-col items-start justify-center rounded-xl border px-4 py-3 text-left transition-colors ${
                active
                  ? 'border-[var(--sl-accent)] bg-[var(--sl-subtle-tint)] text-[var(--sl-text)]'
                  : 'border-[var(--sl-border)] text-[var(--sl-text-muted)] hover:border-[var(--sl-border-strong)] hover:text-[var(--sl-text)]'
              }`}
            >
              <span className="text-sm font-semibold whitespace-nowrap">{lang.nativeName}</span>
              {lang.regionHint && (
                <span className="mt-0.5 text-xs text-[var(--sl-text-muted)]">{lang.regionHint}</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className="siku-glass-subtle inline-flex items-center gap-1 rounded-xl p-1"
      role="group"
      aria-label="Language"
    >
      {SUPPORTED_LANGUAGES.map((lang) => {
        const active = value === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => onChange(lang.code)}
            aria-pressed={active}
            title={lang.regionHint ? `${lang.nativeName} (${lang.regionHint})` : lang.nativeName}
            className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              active
                ? 'siku-btn-primary'
                : 'text-[var(--sl-text-muted)] hover:text-[var(--sl-text)]'
            }`}
          >
            {lang.label}
          </button>
        );
      })}
    </div>
  );
};
