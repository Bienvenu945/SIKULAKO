import React, {useMemo, useState} from 'react';
import {Check, Moon, RotateCcw, Sun} from 'lucide-react';
import {BrandMark} from '../components/BrandMark';
import {EXTRA_TRANSLATIONS} from '../i18n/extraTranslations';
import {
  buildCustomPalette,
  DEFAULT_CUSTOM_THEME,
  PRESET_THEMES,
} from '../theme/themes';
import type {CustomThemeConfig, Language, ThemeId, ThemeMode} from '../types/siku';

interface ThemesViewProps {
  language: Language;
  themeId: ThemeId;
  customTheme: CustomThemeConfig;
  onSelectPreset: (id: ThemeId) => Promise<void>;
  onSaveCustomTheme: (config: CustomThemeConfig) => Promise<void>;
}

export const ThemesView: React.FC<ThemesViewProps> = ({
  language,
  themeId,
  customTheme,
  onSelectPreset,
  onSaveCustomTheme,
}) => {
  const tx = EXTRA_TRANSLATIONS[language].themes;
  const [filter, setFilter] = useState<'all' | ThemeMode>('all');
  const [draft, setDraft] = useState<CustomThemeConfig>(customTheme);
  const [notice, setNotice] = useState<string | null>(null);

  const filteredPresets = useMemo(() => {
    if (filter === 'all') return PRESET_THEMES;
    return PRESET_THEMES.filter((p) => p.mode === filter);
  }, [filter]);

  const draftPreview = useMemo(() => buildCustomPalette(draft), [draft]);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 3000);
  };

  const handleSelectPreset = async (id: ThemeId) => {
    await onSelectPreset(id);
    flash(tx.savedNotice);
  };

  const handleApplyCustom = async () => {
    await onSaveCustomTheme(draft);
    flash(tx.savedNotice);
  };

  const handleResetCustom = async () => {
    setDraft({...DEFAULT_CUSTOM_THEME});
    await onSaveCustomTheme({...DEFAULT_CUSTOM_THEME});
    flash(tx.savedNotice);
  };

  return (
    <div className="siku-enter space-y-10">
      <header className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div className="space-y-2">
          <h1 className="sl-h1 text-[var(--sl-text)]">{tx.title}</h1>
          <p className="max-w-xl text-sm text-[var(--sl-text-muted)]">{tx.subtitle}</p>
        </div>

        {/* Interactive Mode Filter */}
        <div className="inline-flex items-center gap-1 self-start rounded-xl border border-[var(--sl-border)] bg-[var(--sl-surface-soft)] p-1">
          {(['all', 'light', 'dark'] as const).map((mode) => {
            const active = filter === mode;
            const label =
              mode === 'all' ? tx.allModes : mode === 'light' ? tx.modeLight : tx.modeDark;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setFilter(mode)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'siku-btn-primary'
                    : 'text-[var(--sl-text-muted)] hover:text-[var(--sl-text)]'
                }`}
              >
                {mode === 'light' && <Sun className="h-3.5 w-3.5" />}
                {mode === 'dark' && <Moon className="h-3.5 w-3.5" />}
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {notice && (
        <div
          role="status"
          className="siku-surface rounded-xl px-4 py-3 text-sm font-medium text-[var(--sl-text)]"
        >
          {notice}
        </div>
      )}

      {/* Preset Themes Grid */}
      <section className="space-y-5">
        <h2 className="sl-h2 text-[var(--sl-text)]">{tx.presetsTitle}</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPresets.map((preset) => {
            const isActive = themeId === preset.id;
            const copy = tx.presets[preset.id];
            const p = preset.palette;

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                  isActive
                    ? 'border-[var(--sl-accent)] ring-2 ring-[var(--sl-accent)]/25'
                    : 'border-[var(--sl-border)] hover:border-[var(--sl-border-strong)]'
                }`}
                style={{backgroundColor: p.bg, boxShadow: p.shadow}}
              >
                {/* Live Miniature UI Preview */}
                <div className="space-y-3 p-4 pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5" style={{color: p.text}}>
                      <BrandMark size={16} />
                      <span className="font-display text-xs font-semibold tracking-wider">
                        SIKU LAKO
                      </span>
                    </div>
                    <span
                      className="text-[11px] font-medium"
                      style={{color: p.textMuted}}
                    >
                      {preset.mode === 'light' ? tx.modeLight : tx.modeDark}
                    </span>
                  </div>

                  <div
                    className="rounded-xl p-3"
                    style={{
                      backgroundColor: p.surfaceElevated,
                      border: `1px solid ${p.border}`,
                    }}
                  >
                    <p
                      className="font-mono-num text-2xl font-medium tracking-tight"
                      style={{color: p.text}}
                    >
                      03 : 14 : 28
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {preset.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="h-3.5 w-3.5 rounded-full border border-black/10"
                            style={{backgroundColor: hex}}
                          />
                        ))}
                      </div>
                      <span
                        className="rounded-md px-2.5 py-1 text-[10px] font-semibold"
                        style={{
                          backgroundColor: p.accent,
                          color: p.accentContrast,
                        }}
                      >
                        {isActive ? tx.activeLabel : 'OK'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Preset Label Footer */}
                <div
                  className="flex flex-1 items-start justify-between gap-3 border-t px-4 py-3.5"
                  style={{
                    borderColor: p.border,
                    backgroundColor: p.surfaceSoft,
                  }}
                >
                  <div>
                    <p className="text-sm font-semibold" style={{color: p.text}}>
                      {copy.name}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug" style={{color: p.textMuted}}>
                      {copy.desc}
                    </p>
                  </div>
                  {isActive && (
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: p.accent,
                        color: p.accentContrast,
                      }}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Custom Theme Builder */}
      <section className="siku-surface grid grid-cols-1 gap-8 rounded-3xl p-6 md:p-8 lg:grid-cols-12">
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

          <div className="space-y-2">
            <span className="text-xs text-[var(--sl-text-muted)]">{tx.baseModeLabel}</span>
            <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--sl-border)] bg-[var(--sl-surface-soft)] p-1">
              {(['light', 'dark'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDraft((prev) => ({...prev, mode: m}))}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-medium transition-colors ${
                    draft.mode === m
                      ? 'siku-btn-primary'
                      : 'text-[var(--sl-text-muted)] hover:text-[var(--sl-text)]'
                  }`}
                >
                  {m === 'light' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                  <span>{m === 'light' ? tx.modeLight : tx.modeDark}</span>
                </button>
              ))}
            </div>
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
              className="siku-btn-primary inline-flex min-h-[44px] items-center justify-center rounded-xl px-6 py-2.5 text-sm font-semibold whitespace-nowrap"
            >
              {tx.applyCustom}
            </button>
            <button
              type="button"
              onClick={handleResetCustom}
              className="siku-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{tx.resetCustom}</span>
            </button>
          </div>
        </div>

        {/* Live Custom Preview */}
        <div className="flex flex-col justify-center lg:col-span-5">
          <div
            className="space-y-4 rounded-2xl border p-5"
            style={{
              backgroundColor: draftPreview.bg,
              borderColor: draftPreview.border,
              boxShadow: draftPreview.shadow,
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium" style={{color: draftPreview.textMuted}}>
                {tx.livePreviewTitle}
              </span>
              <span className="flex items-center gap-1.5" style={{color: draftPreview.text}}>
                <BrandMark size={16} />
                <span className="font-display text-xs font-semibold tracking-wider">
                  SIKU LAKO
                </span>
              </span>
            </div>

            <div
              className="space-y-3 rounded-xl border p-4"
              style={{
                backgroundColor: draftPreview.surfaceElevated,
                borderColor: draftPreview.border,
              }}
            >
              <p
                className="font-display text-xl font-semibold"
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
                  className="inline-flex min-h-[38px] items-center rounded-lg px-4 py-1.5 text-xs font-semibold"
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
  <label className="siku-surface-soft flex min-h-[60px] cursor-pointer items-center justify-between gap-3 rounded-xl px-4 py-2.5">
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
