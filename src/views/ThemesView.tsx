import React, {useEffect, useMemo, useState} from 'react';
import {Check, Eye, RotateCcw, X} from 'lucide-react';
import {BrandMark} from '../components/BrandMark';
import {EXTRA_TRANSLATIONS} from '../i18n/extraTranslations';
import {
  applyThemeToDocument,
  buildCustomPalette,
  DEFAULT_CUSTOM_THEME,
  hexToRgba,
  PRESET_THEMES,
  resolveThemePalette,
} from '../theme/themes';
import type {CustomThemeConfig, Language, ThemeId} from '../types/siku';

interface ThemesViewProps {
  language: Language;
  themeId: ThemeId;
  customTheme: CustomThemeConfig;
  onSelectPreset: (id: ThemeId) => Promise<void>;
  onSaveCustomTheme: (config: CustomThemeConfig) => Promise<void>;
}

const PREVIEW_LABELS: Record<
  Language,
  {previewing: string; apply: string; cancel: string; previewHint: string}
> = {
  fr: {
    previewing: 'Aperçu actif',
    apply: 'Appliquer ce thème',
    cancel: 'Annuler',
    previewHint: 'Cliquez sur un thème pour l’essayer en direct avant de l’enregistrer.',
  },
  en: {
    previewing: 'Live preview',
    apply: 'Apply theme',
    cancel: 'Cancel',
    previewHint: 'Select any theme to preview it live before saving.',
  },
  sw: {
    previewing: 'Mwonekano wa majaribio',
    apply: 'Tumia mandhari hii',
    cancel: 'Ghairi',
    previewHint: 'Chagua mandhari yoyote ili kuijaribu moja kwa moja kabla ya kuihifadhi.',
  },
};

export const ThemesView: React.FC<ThemesViewProps> = ({
  language,
  themeId,
  customTheme,
  onSelectPreset,
  onSaveCustomTheme,
}) => {
  const tx = EXTRA_TRANSLATIONS[language].themes;
  const pl = PREVIEW_LABELS[language];
  const [previewId, setPreviewId] = useState<ThemeId | null>(null);
  const [draft, setDraft] = useState<CustomThemeConfig>({...customTheme, mode: 'dark'});
  const [notice, setNotice] = useState<string | null>(null);

  const draftPreview = useMemo(() => buildCustomPalette({...draft, mode: 'dark'}), [draft]);

  // Revert live preview cleanly when leaving ThemesView without applying
  useEffect(() => {
    return () => {
      applyThemeToDocument(resolveThemePalette(themeId, customTheme));
    };
  }, [themeId, customTheme]);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 3000);
  };

  const handlePreviewPreset = (id: ThemeId) => {
    if (id === themeId) {
      setPreviewId(null);
      applyThemeToDocument(resolveThemePalette(themeId, customTheme));
      return;
    }
    setPreviewId(id);
    applyThemeToDocument(resolveThemePalette(id, customTheme));
  };

  const handleConfirmPreview = async () => {
    if (!previewId) return;
    const chosen = previewId;
    setPreviewId(null);
    await onSelectPreset(chosen);
    flash(tx.savedNotice);
  };

  const handleCancelPreview = () => {
    setPreviewId(null);
    applyThemeToDocument(resolveThemePalette(themeId, customTheme));
  };

  const handleApplyCustom = async () => {
    setPreviewId(null);
    await onSaveCustomTheme({...draft, mode: 'dark'});
    flash(tx.savedNotice);
  };

  const handleResetCustom = async () => {
    setPreviewId(null);
    setDraft({...DEFAULT_CUSTOM_THEME});
    await onSaveCustomTheme({...DEFAULT_CUSTOM_THEME});
    flash(tx.savedNotice);
  };

  const previewedPreset = previewId
    ? PRESET_THEMES.find((p) => p.id === previewId)
    : undefined;

  return (
    <div className="siku-enter space-y-10">
      <header className="space-y-2">
        <h1 className="sl-h1 text-[var(--sl-text)]">{tx.title}</h1>
        <p className="max-w-xl text-sm text-[var(--sl-text-muted)]">{tx.subtitle}</p>
        <p className="text-xs text-[var(--sl-text-muted)]">{pl.previewHint}</p>
      </header>

      {/* Live Preview Confirmation Bar */}
      {previewedPreset && (
        <div
          role="status"
          className="siku-glass-primary flex flex-col justify-between gap-4 rounded-2xl px-5 py-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3">
            <Eye className="h-4 w-4 shrink-0 text-[var(--sl-accent)]" />
            <div className="text-sm">
              <span className="text-[var(--sl-text-muted)]">{pl.previewing} · </span>
              <span className="font-display font-semibold text-[var(--sl-text)]">
                {tx.presets[previewedPreset.id].name}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCancelPreview}
              className="siku-btn-secondary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-medium whitespace-nowrap"
            >
              <X className="h-3.5 w-3.5" />
              <span>{pl.cancel}</span>
            </button>
            <button
              type="button"
              onClick={handleConfirmPreview}
              className="siku-btn-primary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold whitespace-nowrap"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{pl.apply}</span>
            </button>
          </div>
        </div>
      )}

      {notice && !previewedPreset && (
        <div
          role="status"
          className="siku-solid rounded-2xl px-4 py-3 text-sm font-medium text-[var(--sl-text)]"
        >
          {notice}
        </div>
      )}

      {/* Preset Themes Gallery — Authentic Miniature App Fragments */}
      <section className="space-y-5">
        <h2 className="sl-h2 text-[var(--sl-text)]">{tx.presetsTitle}</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PRESET_THEMES.map((preset) => {
            const isSavedActive = themeId === preset.id;
            const isPreviewing = previewId === preset.id;
            const copy = tx.presets[preset.id];
            const p = preset.palette;

            const miniGlass = hexToRgba(p.bgAccent, 0.56);
            const miniHighlight = 'rgba(255, 255, 255, 0.16)';

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePreviewPreset(preset.id)}
                className={`siku-glass-interactive group flex flex-col overflow-hidden rounded-[24px] border text-left ${
                  isPreviewing
                    ? 'border-[var(--sl-accent)] ring-2 ring-[var(--sl-accent)]/35'
                    : isSavedActive
                      ? 'border-[var(--sl-accent)] ring-1 ring-[var(--sl-accent)]/25'
                      : 'border-[var(--sl-border)] hover:border-[var(--sl-border-strong)]'
                }`}
                style={{
                  background: `radial-gradient(ellipse 90% 70% at 15% 0%, ${p.bgAccent} 0%, transparent 65%), ${p.bg}`,
                  boxShadow: p.shadow,
                }}
              >
                {/* Miniature App Viewport */}
                <div className="space-y-3 p-3.5 pb-4">
                  {/* Mini Liquid Glass Header */}
                  <div
                    className="flex items-center justify-between rounded-xl px-3 py-2"
                    style={{
                      backgroundColor: miniGlass,
                      border: `1px solid ${p.border}`,
                      boxShadow: `inset 0 1px 0 ${miniHighlight}`,
                    }}
                  >
                    <div className="flex items-center gap-1.5" style={{color: p.text}}>
                      <BrandMark size={13} />
                      <span className="font-display text-[10px] font-bold tracking-[0.12em]">
                        SIKU LAKO
                      </span>
                    </div>
                    <div className="flex items-center gap-2" aria-hidden="true">
                      <span
                        className="h-1 w-4 rounded-full"
                        style={{backgroundColor: p.accent}}
                      />
                      <span
                        className="h-1 w-3 rounded-full opacity-40"
                        style={{backgroundColor: p.textMuted}}
                      />
                    </div>
                  </div>

                  {/* Mini Glass Countdown Panel */}
                  <div
                    className="rounded-2xl p-3.5"
                    style={{
                      backgroundColor: miniGlass,
                      border: `1px solid ${p.border}`,
                      boxShadow: `inset 0 1px 0 ${miniHighlight}`,
                    }}
                  >
                    <p
                      className="font-display text-xs font-semibold tracking-tight"
                      style={{color: p.text}}
                    >
                      {copy.name}
                    </p>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span
                        className="font-mono-num text-3xl leading-none font-medium tracking-tight"
                        style={{color: p.text}}
                      >
                        14
                      </span>
                      <span
                        className="font-mono-num text-[11px]"
                        style={{color: p.textMuted}}
                      >
                        08 : 22
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span
                        className="inline-flex h-6 items-center rounded-lg px-2.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: p.accent,
                          color: p.accentContrast,
                        }}
                      >
                        {isSavedActive ? tx.activeLabel : isPreviewing ? pl.previewing : pl.apply}
                      </span>
                      <span
                        className="text-[10px] font-medium"
                        style={{color: p.textMuted}}
                      >
                        Liquid Glass
                      </span>
                    </div>
                  </div>
                </div>

                {/* Preset Label Footer */}
                <div
                  className="flex flex-1 items-start justify-between gap-3 border-t px-4 py-3.5"
                  style={{
                    borderColor: p.border,
                    backgroundColor: 'rgba(0,0,0,0.18)',
                  }}
                >
                  <div>
                    <p className="font-display text-sm font-semibold" style={{color: p.text}}>
                      {copy.name}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug" style={{color: p.textMuted}}>
                      {copy.desc}
                    </p>
                  </div>
                  {(isSavedActive || isPreviewing) && (
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: p.accent,
                        color: p.accentContrast,
                      }}
                    >
                      {isSavedActive ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Custom Theme Builder */}
      <section className="siku-solid grid grid-cols-1 gap-8 rounded-3xl p-6 md:p-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h2 className="sl-h2 text-[var(--sl-text)]">{tx.customTitle}</h2>
              {themeId === 'custom' && (
                <span className="text-xs font-medium text-[var(--sl-accent)]">
                  · {tx.activeLabel}
                </span>
              )}
            </div>
            <p className="text-sm text-[var(--sl-text-muted)]">{tx.customSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ColorField
              label={tx.bgColor}
              value={draft.bg}
              onChange={(bg) => setDraft((prev) => ({...prev, bg}))}
            />
            <ColorField
              label={tx.surfaceColor}
              value={draft.surface}
              onChange={(surface) => setDraft((prev) => ({...prev, surface}))}
            />
            <ColorField
              label={tx.textColor}
              value={draft.text}
              onChange={(text) => setDraft((prev) => ({...prev, text}))}
            />
            <ColorField
              label={tx.accentColor}
              value={draft.accent}
              onChange={(accent) => setDraft((prev) => ({...prev, accent}))}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleApplyCustom}
              className="siku-btn-primary inline-flex min-h-[44px] items-center justify-center rounded-2xl px-6 py-2.5 text-sm font-semibold whitespace-nowrap"
            >
              {tx.applyCustom}
            </button>
            <button
              type="button"
              onClick={handleResetCustom}
              className="siku-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{tx.resetCustom}</span>
            </button>
          </div>
        </div>

        {/* Live Miniature Custom Preview */}
        <div className="flex flex-col justify-center lg:col-span-5">
          <div
            className="space-y-3 rounded-3xl border p-4"
            style={{
              background: `radial-gradient(ellipse 90% 70% at 15% 0%, ${draftPreview.bgAccent} 0%, transparent 65%), ${draftPreview.bg}`,
              borderColor: draftPreview.border,
              boxShadow: draftPreview.shadow,
            }}
          >
            <div
              className="flex items-center justify-between rounded-xl px-3 py-2"
              style={{
                backgroundColor: draftPreview.surface,
                border: `1px solid ${draftPreview.border}`,
              }}
            >
              <span className="text-[11px] font-medium" style={{color: draftPreview.textMuted}}>
                {tx.livePreviewTitle}
              </span>
              <span className="flex items-center gap-1.5" style={{color: draftPreview.text}}>
                <BrandMark size={14} />
                <span className="font-display text-[11px] font-bold tracking-wider">
                  SIKU LAKO
                </span>
              </span>
            </div>

            <div
              className="space-y-3 rounded-2xl border p-4"
              style={{
                backgroundColor: draftPreview.surface,
                borderColor: draftPreview.border,
              }}
            >
              <p
                className="font-display text-lg font-semibold"
                style={{color: draftPreview.text}}
              >
                {tx.livePreviewSample}
              </p>
              <p
                className="font-mono-num text-3xl font-medium tracking-tight"
                style={{color: draftPreview.text}}
              >
                12 : 08 : 45
              </p>
              <div className="pt-1">
                <span
                  className="inline-flex min-h-[38px] items-center rounded-xl px-4 py-1.5 text-xs font-semibold"
                  style={{
                    backgroundColor: draftPreview.accent,
                    color: draftPreview.accentContrast,
                  }}
                >
                  {tx.livePreviewBtn}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}

const ColorField: React.FC<ColorFieldProps> = ({label, value, onChange}) => (
  <label className="siku-glass-subtle flex min-h-[60px] cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
    <div>
      <span className="block text-xs text-[var(--sl-text-muted)]">{label}</span>
      <span className="font-mono-num text-sm font-medium uppercase text-[var(--sl-text)]">
        {value}
      </span>
    </div>
    <input
      type="color"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 w-11 cursor-pointer rounded-lg border border-[var(--sl-border)] bg-transparent p-0.5"
    />
  </label>
);
