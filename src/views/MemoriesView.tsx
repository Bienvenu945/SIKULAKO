import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {TranslationDict} from '../i18n/translations';
import type {EventRecord, MemoryCategory, MemoryItem} from '../types/siku';
import {formatBytes} from '../utils/dateCountdown';
import {processUploadedImage} from '../utils/imageProcessor';

interface MemoriesViewProps {
  t: TranslationDict;
  event: EventRecord;
  memories: MemoryItem[];
  isGuestView: boolean;
  onAddMemories: (items: MemoryItem[]) => Promise<void>;
  onUpdateMemory: (item: MemoryItem) => Promise<void>;
  onDeleteMemory: (id: string) => Promise<void>;
  onReorderMemories: (ordered: MemoryItem[]) => Promise<void>;
}

const CATEGORIES: MemoryCategory[] = [
  'celebration',
  'family',
  'friends',
  'milestone',
  'travel',
  'other',
];

export const MemoriesView: React.FC<MemoriesViewProps> = ({
  t,
  event,
  memories,
  isGuestView,
  onAddMemories,
  onUpdateMemory,
  onDeleteMemory,
  onReorderMemories,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<MemoryCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [feedback, setFeedback] = useState<{type: 'ok' | 'err'; text: string} | null>(null);
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);
  const [isSlideshowPlaying, setIsSlideshowPlaying] = useState(false);
  const [editingItem, setEditingItem] = useState<MemoryItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<MemoryItem | null>(null);

  const visibleMemories = useMemo(() => {
    const base = isGuestView ? memories.filter((m) => m.allowShare) : memories;
    const q = searchQuery.trim().toLowerCase();
    return base.filter((m) => {
      if (selectedCategory !== 'all' && m.category !== selectedCategory) return false;
      if (q) {
        return (
          m.title.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q) ||
          m.date.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [memories, isGuestView, selectedCategory, searchQuery]);

  const hasDemoItems = memories.some((m) => m.isDemo);

  useEffect(() => {
    if (activeLightboxIndex === null) {
      setIsSlideshowPlaying(false);
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveLightboxIndex((idx) =>
          idx === null ? null : (idx + 1) % Math.max(1, visibleMemories.length),
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveLightboxIndex((idx) =>
          idx === null
            ? null
            : (idx - 1 + visibleMemories.length) % Math.max(1, visibleMemories.length),
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLightboxIndex, visibleMemories.length]);

  useEffect(() => {
    if (!isSlideshowPlaying || activeLightboxIndex === null || visibleMemories.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveLightboxIndex((idx) =>
        idx === null ? null : (idx + 1) % visibleMemories.length,
      );
    }, 3800);
    return () => window.clearInterval(timer);
  }, [isSlideshowPlaying, activeLightboxIndex, visibleMemories.length]);

  const flash = (type: 'ok' | 'err', text: string) => {
    setFeedback({type, text});
    window.setTimeout(() => {
      setFeedback((curr) => (curr?.text === text ? null : curr));
    }, 4000);
  };

  const handleImportFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    setIsImporting(true);
    const created: MemoryItem[] = [];
    let failedCount = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const processed = await processUploadedImage(file);
        const nowIso = new Date().toISOString();
        const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
        created.push({
          id: `mem-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
          eventId: event.id,
          title: baseName || `${t.memories.title} ${memories.length + i + 1}`,
          description: '',
          date: nowIso.slice(0, 10),
          category: 'celebration',
          order: memories.length + created.length,
          mimeType: processed.mimeType,
          fileSizeBytes: processed.fileSizeBytes,
          width: processed.width,
          height: processed.height,
          dataUrl: processed.dataUrl,
          thumbnailUrl: processed.thumbnailUrl,
          allowShare: true,
          allowDownload: event.share.allowDownload,
          isDemo: false,
          createdAt: nowIso,
          updatedAt: nowIso,
        });
      } catch (err) {
        failedCount++;
        const code = err instanceof Error ? err.message : '';
        if (code === 'INVALID_TYPE') {
          flash('err', t.memories.invalidFileType);
        } else if (code === 'FILE_TOO_LARGE') {
          flash('err', t.memories.fileTooLarge);
        } else {
          flash('err', t.memories.importError);
        }
      }
    }

    if (created.length > 0) {
      await onAddMemories(created);
      flash('ok', `${created.length} ${t.memories.importSuccess}`);
    } else if (failedCount > 0 && !feedback) {
      flash('err', t.memories.importError);
    }
    setIsImporting(false);
  };

  const canDownloadMemory = (item: MemoryItem): boolean => {
    if (!isGuestView) return true;
    return event.share.allowDownload && item.allowDownload;
  };

  const handleDownload = (item: MemoryItem) => {
    if (!canDownloadMemory(item)) {
      flash('err', t.memories.downloadDisabled);
      return;
    }
    const link = document.createElement('a');
    link.href = item.dataUrl;
    const ext = item.mimeType.includes('webp')
      ? 'webp'
      : item.mimeType.includes('svg')
        ? 'svg'
        : item.mimeType.includes('png')
          ? 'png'
          : 'jpg';
    const safeTitle = item.title.replace(/[^a-zA-Z0-9-_]+/g, '-').toLowerCase() || 'souvenir';
    link.download = `siku-lako-${safeTitle}.${ext}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleMove = async (indexInAll: number, direction: -1 | 1) => {
    const target = indexInAll + direction;
    if (target < 0 || target >= memories.length) return;
    const cloned = [...memories];
    const [moved] = cloned.splice(indexInAll, 1);
    cloned.splice(target, 0, moved);
    const reindexed = cloned.map((m, idx) => ({...m, order: idx}));
    await onReorderMemories(reindexed);
  };

  const activeLightboxItem =
    activeLightboxIndex !== null ? visibleMemories[activeLightboxIndex] ?? null : null;

  return (
    <div className="siku-enter space-y-8">
      <section className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="space-y-2">
          <p className="text-xs text-[var(--sl-text-muted)]">
            {event.fullName}
            <span className="mx-2 opacity-40" aria-hidden="true">
              ·
            </span>
            <span className="font-mono-num">
              {visibleMemories.length} {t.memories.photoCount}
            </span>
          </p>
          <h1 className="sl-h1 text-[var(--sl-text)]">{t.memories.title}</h1>
          <p className="max-w-xl text-sm text-[var(--sl-text-muted)]">
            {isGuestView ? t.memories.sharedOnlyVisible : t.memories.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {visibleMemories.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setActiveLightboxIndex(0);
                setIsSlideshowPlaying(true);
              }}
              className="siku-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap"
            >
              <Play className="h-4 w-4" />
              <span>{t.memories.slideshow}</span>
            </button>
          )}

          {!isGuestView && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/*"
                multiple
                onChange={handleImportFiles}
                className="sr-only"
              />
              <button
                type="button"
                disabled={isImporting}
                onClick={() => fileInputRef.current?.click()}
                className="siku-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60 whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>{isImporting ? t.memories.importing : t.memories.importPhotos}</span>
              </button>
            </>
          )}
        </div>
      </section>

      {feedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-[var(--sl-border-strong)] bg-[var(--sl-surface-elevated)] text-[var(--sl-text)]'
              : 'border-amber-500/40 bg-amber-500/12 text-[var(--sl-text)]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {!isGuestView && hasDemoItems && (
        <p className="border-b border-[var(--sl-border)] pb-4 text-xs leading-relaxed text-[var(--sl-text-muted)]">
          {t.memories.demoNotice} {t.memories.importHint}
        </p>
      )}

      <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--sl-border)] bg-[var(--sl-surface-soft)] p-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              selectedCategory === 'all'
                ? 'siku-btn-primary'
                : 'text-[var(--sl-text-muted)] hover:text-[var(--sl-text)]'
            }`}
          >
            {t.common.all}
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'siku-btn-primary'
                  : 'text-[var(--sl-text-muted)] hover:text-[var(--sl-text)]'
              }`}
            >
              {t.memories.categories[cat]}
            </button>
          ))}
        </div>

        <label className="relative block w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--sl-text-muted)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.common.searchPlaceholder}
            className="siku-input min-h-[44px] w-full rounded-xl py-2 pr-4 pl-10 text-sm"
          />
        </label>
      </section>

      {visibleMemories.length === 0 ? (
        <div className="siku-surface flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
          <h2 className="sl-h2 text-[var(--sl-text)]">
            {memories.length === 0 ? t.memories.emptyTitle : t.common.noResults}
          </h2>
          <p className="mt-2 max-w-md text-sm text-[var(--sl-text-muted)]">
            {t.memories.emptyDesc}
          </p>
          {!isGuestView && memories.length === 0 && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="siku-btn-primary mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>{t.memories.importPhotos}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleMemories.map((item, visibleIdx) => {
            const indexInAll = memories.findIndex((m) => m.id === item.id);
            const showReorder = !isGuestView && selectedCategory === 'all' && !searchQuery.trim();
            return (
              <article
                key={item.id}
                className="siku-surface group flex flex-col overflow-hidden rounded-2xl transition-colors hover:border-[var(--sl-border-strong)]"
              >
                <button
                  type="button"
                  onClick={() => setActiveLightboxIndex(visibleIdx)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#071426] text-left focus-visible:outline-offset-[-2px]"
                  aria-label={item.title}
                >
                  <img
                    src={item.thumbnailUrl || item.dataUrl}
                    alt={item.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[var(--sl-text-muted)]">
                      <span>{t.memories.categories[item.category]}</span>
                      <span className="mx-1.5 opacity-40" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono-num">{item.date}</span>
                      {item.isDemo && (
                        <>
                          <span className="mx-1.5 opacity-40" aria-hidden="true">
                            ·
                          </span>
                          <span>{t.common.demoLabel}</span>
                        </>
                      )}
                    </p>
                    <h2 className="sl-h3 truncate text-[var(--sl-text)]">{item.title}</h2>
                    {item.description && (
                      <p className="line-clamp-2 text-xs leading-relaxed text-[var(--sl-text-muted)]">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-[var(--sl-border)] pt-3">
                    {!isGuestView ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateMemory({
                              ...item,
                              allowShare: !item.allowShare,
                              updatedAt: new Date().toISOString(),
                            })
                          }
                          title={item.allowShare ? t.memories.sharedFlag : t.memories.privateFlag}
                          className="inline-flex min-h-[36px] items-center gap-1.5 text-xs text-[var(--sl-text-muted)] transition-colors hover:text-[var(--sl-text)]"
                        >
                          {item.allowShare ? (
                            <>
                              <Eye className="h-3.5 w-3.5 text-[var(--sl-accent)]" />
                              <span>{t.memories.sharedFlag}</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              <span>{t.memories.privateFlag}</span>
                            </>
                          )}
                        </button>

                        <div className="flex items-center gap-1">
                          {showReorder && (
                            <>
                              <button
                                type="button"
                                disabled={indexInAll <= 0}
                                onClick={() => handleMove(indexInAll, -1)}
                                aria-label={t.common.moveUp}
                                className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[var(--sl-text-muted)] hover:bg-[var(--sl-subtle-tint)] hover:text-[var(--sl-text)] disabled:opacity-30"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={indexInAll >= memories.length - 1}
                                onClick={() => handleMove(indexInAll, 1)}
                                aria-label={t.common.moveDown}
                                className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[var(--sl-text-muted)] hover:bg-[var(--sl-subtle-tint)] hover:text-[var(--sl-text)] disabled:opacity-30"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => setEditingItem(item)}
                            aria-label={t.common.edit}
                            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[var(--sl-text-muted)] hover:bg-[var(--sl-subtle-tint)] hover:text-[var(--sl-text)]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingItem(item)}
                            aria-label={t.common.delete}
                            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[var(--sl-text-muted)] hover:bg-red-500/15 hover:text-red-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="flex w-full items-center justify-between text-xs text-[var(--sl-text-muted)]">
                        <span>
                          {canDownloadMemory(item)
                            ? t.memories.downloadAllowed
                            : t.memories.viewOnlyFlag}
                        </span>
                        {canDownloadMemory(item) && (
                          <button
                            type="button"
                            onClick={() => handleDownload(item)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 text-[var(--sl-accent)] hover:opacity-80"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>{t.common.download}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox stays dark for optimal photography contrast */}
      {activeLightboxItem && activeLightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#060C18]/96 text-[#F2F5F8] backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
        >
          <div className="flex items-center justify-between gap-4 border-b border-white/12 px-4 py-3 md:px-8">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{activeLightboxItem.title}</p>
              <p className="font-mono-num text-xs text-slate-300">
                {activeLightboxIndex + 1} / {visibleMemories.length}
                <span className="mx-2 opacity-40" aria-hidden="true">
                  ·
                </span>
                {activeLightboxItem.date}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {visibleMemories.length > 1 && (
                <button
                  type="button"
                  onClick={() => setIsSlideshowPlaying((p) => !p)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-medium text-white hover:border-white/50 whitespace-nowrap"
                >
                  {isSlideshowPlaying ? (
                    <>
                      <Pause className="h-4 w-4" />
                      <span className="hidden sm:inline">{t.memories.stopSlideshow}</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      <span className="hidden sm:inline">{t.memories.slideshow}</span>
                    </>
                  )}
                </button>
              )}
              {canDownloadMemory(activeLightboxItem) && (
                <button
                  type="button"
                  onClick={() => handleDownload(activeLightboxItem)}
                  aria-label={t.common.download}
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-white/20 text-white hover:border-white/50"
                >
                  <Download className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveLightboxIndex(null)}
                aria-label={t.common.close}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-200 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden p-4 md:p-8">
            {visibleMemories.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setActiveLightboxIndex(
                    (activeLightboxIndex - 1 + visibleMemories.length) % visibleMemories.length,
                  )
                }
                aria-label={t.common.previous}
                className="absolute left-3 z-10 flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-white/25 bg-black/50 text-white hover:border-white/60 md:left-6"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}

            <img
              src={activeLightboxItem.dataUrl}
              alt={activeLightboxItem.title}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
            />

            {visibleMemories.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setActiveLightboxIndex((activeLightboxIndex + 1) % visibleMemories.length)
                }
                aria-label={t.common.next}
                className="absolute right-3 z-10 flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-white/25 bg-black/50 text-white hover:border-white/60 md:right-6"
              >
                <ArrowRight className="h-5 w-5" />
              </button>
            )}
          </div>

          <div className="border-t border-white/12 px-4 py-4 text-center md:px-8">
            {activeLightboxItem.description && (
              <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-200">
                {activeLightboxItem.description}
              </p>
            )}
            <p className="mt-1.5 text-xs text-slate-400">
              {t.memories.categories[activeLightboxItem.category]}
              <span className="mx-2 opacity-40" aria-hidden="true">
                ·
              </span>
              <span className="font-mono-num">
                {activeLightboxItem.width} × {activeLightboxItem.height}
              </span>
              <span className="mx-2 opacity-40" aria-hidden="true">
                ·
              </span>
              <span className="font-mono-num">{formatBytes(activeLightboxItem.fileSizeBytes)}</span>
            </p>
          </div>
        </div>
      )}

      {editingItem && (
        <EditMemoryModal
          t={t}
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSave={async (updated) => {
            await onUpdateMemory(updated);
            setEditingItem(null);
            flash('ok', t.common.saved);
          }}
        />
      )}

      {deletingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{backgroundColor: 'var(--sl-overlay-bg)'}}
          role="dialog"
          aria-modal="true"
        >
          <div className="siku-surface-elevated w-full max-w-sm rounded-2xl p-6">
            <h3 className="sl-h3 text-[var(--sl-text)]">{t.memories.deleteConfirmTitle}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--sl-text-muted)]">
              {t.memories.deleteConfirmDesc}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="siku-btn-secondary min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = deletingItem.id;
                  setDeletingItem(null);
                  await onDeleteMemory(id);
                }}
                className="min-h-[44px] rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
              >
                {t.common.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface EditMemoryModalProps {
  t: TranslationDict;
  item: MemoryItem;
  onClose: () => void;
  onSave: (item: MemoryItem) => Promise<void>;
}

const EditMemoryModal: React.FC<EditMemoryModalProps> = ({t, item, onClose, onSave}) => {
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description);
  const [date, setDate] = useState(item.date);
  const [category, setCategory] = useState<MemoryCategory>(item.category);
  const [allowShare, setAllowShare] = useState(item.allowShare);
  const [allowDownload, setAllowDownload] = useState(item.allowDownload);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      ...item,
      title: title.trim() || item.title,
      description: description.trim(),
      date,
      category,
      allowShare,
      allowDownload,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{backgroundColor: 'var(--sl-overlay-bg)'}}
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="siku-surface-elevated max-h-[90vh] w-full max-w-lg space-y-5 overflow-y-auto rounded-2xl p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <h3 className="sl-h3 text-[var(--sl-text)]">{t.memories.editModalTitle}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[var(--sl-text-muted)] hover:text-[var(--sl-text)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs text-[var(--sl-text-muted)]">{t.memories.fields.title}</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs text-[var(--sl-text-muted)]">
            {t.memories.fields.description}
          </span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="siku-input w-full rounded-xl px-4 py-2.5 text-sm"
          />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs text-[var(--sl-text-muted)]">{t.memories.fields.date}</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="siku-input font-mono-num min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs text-[var(--sl-text-muted)]">
              {t.memories.fields.category}
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MemoryCategory)}
              className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.memories.categories[cat]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="space-y-3 border-t border-[var(--sl-border)] pt-4">
          <label className="flex min-h-[40px] cursor-pointer items-center justify-between gap-3">
            <span className="text-sm text-[var(--sl-text)]">{t.memories.fields.allowShare}</span>
            <input
              type="checkbox"
              checked={allowShare}
              onChange={(e) => setAllowShare(e.target.checked)}
              className="h-5 w-5 accent-[var(--sl-accent)]"
            />
          </label>
          <label className="flex min-h-[40px] cursor-pointer items-center justify-between gap-3">
            <span className="text-sm text-[var(--sl-text)]">
              {t.memories.fields.allowDownload}
            </span>
            <input
              type="checkbox"
              checked={allowDownload}
              onChange={(e) => setAllowDownload(e.target.checked)}
              className="h-5 w-5 accent-[var(--sl-accent)]"
            />
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="siku-btn-secondary min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium"
          >
            {t.common.cancel}
          </button>
          <button
            type="submit"
            className="siku-btn-primary min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold"
          >
            {t.common.save}
          </button>
        </div>
      </form>
    </div>
  );
};
