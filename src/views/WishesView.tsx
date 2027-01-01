import React, {useState} from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  MessageCircle,
  MessageSquareHeart,
  Send,
  Trash2,
} from 'lucide-react';
import {EXTRA_TRANSLATIONS} from '../i18n/extraTranslations';
import type {TranslationDict} from '../i18n/translations';
import type {EventRecord, Language, WishItem} from '../types/siku';
import {buildWishReturnUrl} from '../utils/portableLinks';

interface WishesViewProps {
  t: TranslationDict;
  language: Language;
  event: EventRecord;
  wishes: WishItem[];
  isGuestView: boolean;
  isPortableGuest: boolean;
  onAddWish: (wish: WishItem) => Promise<void>;
  onToggleVisibility: (wish: WishItem) => Promise<void>;
  onDeleteWish: (wishId: string) => Promise<void>;
}

export const WishesView: React.FC<WishesViewProps> = ({
  t,
  language,
  event,
  wishes,
  isGuestView,
  isPortableGuest,
  onAddWish,
  onToggleVisibility,
  onDeleteWish,
}) => {
  const tx = EXTRA_TRANSLATIONS[language];
  const [authorName, setAuthorName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [lastCreatedWish, setLastCreatedWish] = useState<WishItem | null>(null);
  const [copiedWishLink, setCopiedWishLink] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const visibleWishes = isGuestView ? wishes.filter((w) => w.visible) : wishes;

  const flash = (text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice((curr) => (curr === text ? null : curr)), 4000);
  };

  const formatWishDate = (iso: string): string => {
    try {
      const locale = language === 'fr' ? 'fr-FR' : language === 'sw' ? 'sw-KE' : 'en-GB';
      return new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  const buildShareData = (wish: WishItem) => {
    const url = buildWishReturnUrl({
      eventSlug: event.slug,
      authorName: wish.authorName,
      relationship: wish.relationship,
      message: wish.message,
      createdAt: wish.createdAt,
    });
    const text = tx.wishes.whatsappTemplate
      .replace('{name}', event.fullName)
      .replace('{msg}', wish.message)
      .replace('{author}', wish.authorName)
      .replace('{url}', url);
    return {url, text};
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAuthor = authorName.trim();
    const cleanMsg = message.trim();
    if (!cleanAuthor || !cleanMsg) {
      setError(tx.wishes.requiredError);
      return;
    }
    setError(null);

    const newWish: WishItem = {
      id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      eventId: event.id,
      authorName: cleanAuthor.slice(0, 60),
      relationship: relationship.trim().slice(0, 40) || undefined,
      message: cleanMsg.slice(0, 500),
      visible: true,
      isDemo: false,
      createdAt: new Date().toISOString(),
    };

    await onAddWish(newWish);
    setLastCreatedWish(newWish);
    setAuthorName('');
    setRelationship('');
    setMessage('');
    flash(isGuestView ? tx.wishes.guestSentHint : tx.wishes.savedLocalNotice);
  };

  const handleSendWhatsApp = (wish: WishItem) => {
    const {text} = buildShareData(wish);
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleCopyWishLink = async (wish: WishItem) => {
    const {url} = buildShareData(wish);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopiedWishLink(true);
    window.setTimeout(() => setCopiedWishLink(false), 2200);
  };

  return (
    <div className="siku-enter space-y-10">
      <header className="space-y-2">
        <h1 className="sl-h1 text-[var(--sl-text)]">{tx.wishes.title}</h1>
        <p className="max-w-2xl text-sm text-[var(--sl-text-muted)]">
          {isGuestView ? tx.wishes.guestSubtitle : tx.wishes.subtitle}
        </p>
        {!isGuestView && (
          <p className="font-mono-num text-xs text-[var(--sl-text-muted)]">
            {wishes.length} {tx.wishes.countLabel}
          </p>
        )}
      </header>

      {notice && (
        <div
          role="status"
          className="siku-surface rounded-xl px-4 py-3 text-sm font-medium text-[var(--sl-text)]"
        >
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Form column */}
        <section className="siku-surface space-y-5 self-start rounded-3xl p-6 lg:col-span-5 md:p-7">
          <h2 className="sl-h3 text-[var(--sl-text)]">{tx.wishes.formTitle}</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs text-[var(--sl-text-muted)]">{tx.wishes.authorLabel}</span>
              <input
                type="text"
                value={authorName}
                maxLength={60}
                placeholder={tx.wishes.authorPlaceholder}
                onChange={(e) => setAuthorName(e.target.value)}
                className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-[var(--sl-text-muted)]">
                {tx.wishes.relationshipLabel}
              </span>
              <input
                type="text"
                value={relationship}
                maxLength={40}
                placeholder={tx.wishes.relationshipPlaceholder}
                onChange={(e) => setRelationship(e.target.value)}
                className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-[var(--sl-text-muted)]">{tx.wishes.messageLabel}</span>
              <textarea
                value={message}
                maxLength={500}
                rows={4}
                placeholder={tx.wishes.messagePlaceholder}
                onChange={(e) => setMessage(e.target.value)}
                className="siku-input w-full rounded-xl px-4 py-3 text-sm leading-relaxed"
              />
            </label>

            {error && <p className="text-xs font-medium text-amber-500">{error}</p>}

            <button
              type="submit"
              className="siku-btn-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap"
            >
              <Send className="h-4 w-4 shrink-0" />
              <span>{tx.wishes.submitBtn}</span>
            </button>
          </form>

          {lastCreatedWish && (isGuestView || isPortableGuest) && (
            <div className="siku-surface-soft space-y-3 rounded-2xl p-4">
              <p className="text-xs leading-relaxed text-[var(--sl-text-muted)]">
                {tx.wishes.guestSentHint}
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => handleSendWhatsApp(lastCreatedWish)}
                  className="siku-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>{tx.wishes.sendWhatsAppBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyWishLink(lastCreatedWish)}
                  className="siku-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-medium whitespace-nowrap"
                >
                  {copiedWishLink ? (
                    <>
                      <Check className="h-4 w-4 shrink-0" />
                      <span>{t.common.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 shrink-0" />
                      <span>{tx.wishes.copyWishLinkBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Wishes wall column */}
        <section className="space-y-4 lg:col-span-7">
          {visibleWishes.length === 0 ? (
            <div className="siku-surface flex flex-col items-center justify-center space-y-3 rounded-3xl px-6 py-16 text-center">
              <div className="siku-surface-soft flex h-12 w-12 items-center justify-center rounded-2xl text-[var(--sl-accent)]">
                <MessageSquareHeart className="h-6 w-6" />
              </div>
              <h3 className="sl-h3 text-[var(--sl-text)]">{tx.wishes.emptyTitle}</h3>
              <p className="max-w-sm text-sm text-[var(--sl-text-muted)]">{tx.wishes.emptyDesc}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleWishes.map((wish) => (
                <article
                  key={wish.id}
                  className={`siku-surface rounded-2xl p-5 transition-opacity sm:p-6 ${
                    !wish.visible ? 'opacity-65' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="font-display text-base font-semibold text-[var(--sl-text)]">
                        {wish.authorName}
                      </h3>
                      {wish.relationship && (
                        <span className="text-xs text-[var(--sl-text-muted)]">
                          · {wish.relationship}
                        </span>
                      )}
                      {wish.isDemo && (
                        <span className="text-[11px] font-medium text-[var(--sl-accent)]">
                          · {tx.wishes.demoNote}
                        </span>
                      )}
                      {!wish.visible && (
                        <span className="text-[11px] font-medium text-amber-500">
                          · {tx.wishes.hiddenLabel}
                        </span>
                      )}
                    </div>
                    <time className="font-mono-num text-[11px] text-[var(--sl-text-muted)]">
                      {formatWishDate(wish.createdAt)}
                    </time>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[var(--sl-text)]">
                    « {wish.message} »
                  </p>

                  {!isGuestView && (
                    <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-[var(--sl-border)] pt-3">
                      <button
                        type="button"
                        onClick={() => onToggleVisibility(wish)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--sl-border)] px-3 py-1.5 text-xs font-medium text-[var(--sl-text-muted)] transition-colors hover:border-[var(--sl-border-strong)] hover:text-[var(--sl-text)] whitespace-nowrap"
                      >
                        {wish.visible ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            <span>{tx.wishes.hideBtn}</span>
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            <span>{tx.wishes.showBtn}</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(wish.id)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--sl-border)] px-3 py-1.5 text-xs font-medium text-[var(--sl-text-muted)] transition-colors hover:border-amber-500/50 hover:text-amber-500 whitespace-nowrap"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{tx.wishes.deleteBtn}</span>
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {pendingDeleteId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{backgroundColor: 'var(--sl-overlay-bg)'}}
          role="dialog"
          aria-modal="true"
        >
          <div className="siku-surface-elevated w-full max-w-sm rounded-2xl p-6">
            <h3 className="sl-h3 text-[var(--sl-text)]">{tx.wishes.deleteBtn}</h3>
            <p className="mt-2 text-sm text-[var(--sl-text-muted)]">{tx.wishes.deleteConfirm}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingDeleteId(null)}
                className="siku-btn-secondary min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = pendingDeleteId;
                  setPendingDeleteId(null);
                  await onDeleteWish(id);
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
