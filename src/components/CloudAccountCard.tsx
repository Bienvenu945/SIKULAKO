import React, {useEffect, useState} from 'react';
import type {Session} from '@supabase/supabase-js';
import {Cloud, CloudOff, Loader2, LogOut, RefreshCw, ShieldCheck} from 'lucide-react';
import {getSupabaseClient, isSupabaseConfigured} from '../infrastructure/supabase/client';
import {migrateGuestDataToCloud, type MigrationReport} from '../services/cloudSync';
import type {AppSettings, EventRecord, Language, MemoryItem, WishItem} from '../types/siku';

interface CloudAccountCardProps {
  language: Language;
  settings: AppSettings;
  events: EventRecord[];
  memories: MemoryItem[];
  wishes: WishItem[];
}

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    notConfiguredTitle: string;
    notConfiguredBody: string;
    guestBadge: string;
    connectedBadge: string;
    modeSignIn: string;
    modeSignUp: string;
    emailLabel: string;
    passwordLabel: string;
    signInBtn: string;
    signUpBtn: string;
    resetPasswordBtn: string;
    signOutBtn: string;
    syncNowBtn: string;
    syncingBtn: string;
    privacyHint: string;
    demoExclusionHint: string;
    checkEmailNotice: string;
    resetSentNotice: string;
    syncSuccess: (r: MigrationReport) => string;
    syncPartial: (failed: number) => string;
    lastSyncLabel: string;
    genericError: string;
  }
> = {
  fr: {
    title: 'Compte cloud & synchronisation',
    subtitle: 'Facultatif : votre espace fonctionne toujours hors ligne sans compte.',
    notConfiguredTitle: 'Mode local actif (synchronisation non activée)',
    notConfiguredBody:
      'Ajoutez les variables publiques VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY sur Vercel puis redéployez pour activer la connexion et la sauvegarde multi-appareils.',
    guestBadge: 'Invité local',
    connectedBadge: 'Connecté',
    modeSignIn: 'Se connecter',
    modeSignUp: 'Créer mon compte',
    emailLabel: 'Adresse e-mail',
    passwordLabel: 'Mot de passe (8 caractères min.)',
    signInBtn: 'Connexion',
    signUpBtn: 'Créer mon compte',
    resetPasswordBtn: 'Mot de passe oublié',
    signOutBtn: 'Se déconnecter',
    syncNowBtn: 'Sauvegarder & synchroniser',
    syncingBtn: 'Synchronisation…',
    privacyHint:
      'Catégories transférées : profil, événements, souvenirs (stockage privé), vœux et thème. Vos données locales ne sont jamais supprimées.',
    demoExclusionHint: 'Les données de démonstration ne sont jamais envoyées vers le cloud.',
    checkEmailNotice: 'Compte créé. Vérifiez votre boîte e-mail pour confirmer votre adresse.',
    resetSentNotice: 'Si cette adresse existe, un lien de réinitialisation a été envoyé.',
    syncSuccess: (r) =>
      `Synchronisé : ${r.uploadedEvents} événement(s), ${r.uploadedMemories} souvenir(s), ${r.uploadedWishes} vœu(x).`,
    syncPartial: (n) => `${n} élément(s) restent en attente de reprise réseau.`,
    lastSyncLabel: 'Dernière synchronisation',
    genericError: 'Opération impossible pour le moment. Vérifiez vos identifiants et la connexion.',
  },
  en: {
    title: 'Cloud account & sync',
    subtitle: 'Optional: your workspace always works offline without an account.',
    notConfiguredTitle: 'Local mode active (cloud sync not configured)',
    notConfiguredBody:
      'Add the public VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY variables in Vercel and redeploy to enable sign-in and multi-device sync.',
    guestBadge: 'Local guest',
    connectedBadge: 'Signed in',
    modeSignIn: 'Sign in',
    modeSignUp: 'Create account',
    emailLabel: 'Email address',
    passwordLabel: 'Password (min. 8 characters)',
    signInBtn: 'Sign in',
    signUpBtn: 'Create account',
    resetPasswordBtn: 'Forgot password',
    signOutBtn: 'Sign out',
    syncNowBtn: 'Back up & sync',
    syncingBtn: 'Syncing…',
    privacyHint:
      'Synced categories: profile, events, memories (private storage), wishes, and theme. Local data is never deleted.',
    demoExclusionHint: 'Demo Mode records are never uploaded to the cloud.',
    checkEmailNotice: 'Account created. Check your inbox to confirm your email address.',
    resetSentNotice: 'If this email exists, a reset link has been sent.',
    syncSuccess: (r) =>
      `Synced: ${r.uploadedEvents} event(s), ${r.uploadedMemories} memory(ies), ${r.uploadedWishes} wish(es).`,
    syncPartial: (n) => `${n} item(s) waiting for retry.`,
    lastSyncLabel: 'Last sync',
    genericError: 'Action unavailable right now. Check your credentials and connection.',
  },
  sw: {
    title: 'Akaunti ya wingu na usawazishaji',
    subtitle: 'Si lazima: programu inafanya kazi bila mtandao hata bila akaunti.',
    notConfiguredTitle: 'Hali ya kifaa (usawazishaji bado haujawashwa)',
    notConfiguredBody:
      'Weka VITE_SUPABASE_URL na VITE_SUPABASE_PUBLISHABLE_KEY kwenye Vercel kisha pakia upya ili kuwasha akaunti na hifadhi ya vifaa vingi.',
    guestBadge: 'Mgeni wa kifaa',
    connectedBadge: 'Imeunganishwa',
    modeSignIn: 'Ingia',
    modeSignUp: 'Fungua akaunti',
    emailLabel: 'Barua pepe',
    passwordLabel: 'Nenosiri (angalau herufi 8)',
    signInBtn: 'Ingia',
    signUpBtn: 'Fungua akaunti',
    resetPasswordBtn: 'Umesahau nenosiri',
    signOutBtn: 'Toka',
    syncNowBtn: 'Hifadhi na sawazisha',
    syncingBtn: 'Inasawazisha…',
    privacyHint:
      'Vitu vinavyohifadhiwa: wasifu, matukio, kumbukumbu (hifadhi ya siri), matakwa na mandhari. Data za kifaa hazifutwi.',
    demoExclusionHint: 'Data za onyesho hazitumwi kamwe kwenye wingu.',
    checkEmailNotice: 'Akaunti imeundwa. Angalia barua pepe yako kuthibitisha.',
    resetSentNotice: 'Ikiwa barua pepe ipo, kiungo kimetumwa.',
    syncSuccess: (r) =>
      `Imesawazishwa: matukio ${r.uploadedEvents}, kumbukumbu ${r.uploadedMemories}, matakwa ${r.uploadedWishes}.`,
    syncPartial: (n) => `Vipengele ${n} vinasubiri mtandao.`,
    lastSyncLabel: 'Usawazishaji wa mwisho',
    genericError: 'Haijawezekana sasa. Angalia taarifa zako na mtandao.',
  },
};

export const CloudAccountCard: React.FC<CloudAccountCardProps> = ({
  language,
  settings,
  events,
  memories,
  wishes,
}) => {
  const copy = COPY[language];
  const client = getSupabaseClient();

  const [session, setSession] = useState<Session | null>(null);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [feedback, setFeedback] = useState<{type: 'ok' | 'err'; text: string} | null>(null);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);

  useEffect(() => {
    if (!client) return;
    let mounted = true;
    client.auth.getSession().then(({data}) => {
      if (mounted) setSession(data.session ?? null);
    });
    const {data: sub} = client.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) setSession(nextSession ?? null);
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [client]);

  if (!isSupabaseConfigured || !client) {
    return (
      <section className="siku-glass-secondary space-y-3 rounded-3xl p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 text-[var(--sl-text)]">
            <CloudOff className="h-5 w-5 text-[var(--sl-text-muted)]" />
            <h2 className="sl-h3">{copy.title}</h2>
          </div>
          <span className="font-mono-num text-[11px] font-medium text-[var(--sl-text-muted)] uppercase tracking-wider">
            {copy.guestBadge}
          </span>
        </div>
        <p className="text-sm font-medium text-[var(--sl-text)]">{copy.notConfiguredTitle}</p>
        <p className="text-xs leading-relaxed text-[var(--sl-text-muted)]">
          {copy.notConfiguredBody}
        </p>
      </section>
    );
  }

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const cleanEmail = email.trim();
      if (authMode === 'signup') {
        const {data, error} = await client.auth.signUp({email: cleanEmail, password});
        if (error) throw error;
        if (!data.session) {
          setFeedback({type: 'ok', text: copy.checkEmailNotice});
        }
        setPassword('');
      } else {
        const {error} = await client.auth.signInWithPassword({email: cleanEmail, password});
        if (error) throw error;
        setPassword('');
      }
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error && err.message ? err.message : copy.genericError,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      await client.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/`,
      });
      setFeedback({type: 'ok', text: copy.resetSentNotice});
    } catch {
      setFeedback({type: 'ok', text: copy.resetSentNotice});
    } finally {
      setBusy(false);
    }
  };

  const handleSyncNow = async () => {
    if (!session?.user?.id || syncing) return;
    setSyncing(true);
    setFeedback(null);
    try {
      const report = await migrateGuestDataToCloud(client, session.user.id, {
        settings,
        events,
        memories,
        wishes,
      });
      setLastSyncAt(report.completedAt);
      const summary =
        report.failedCount > 0
          ? `${copy.syncSuccess(report)} ${copy.syncPartial(report.failedCount)}`
          : copy.syncSuccess(report);
      setFeedback({type: report.failedCount > 0 ? 'err' : 'ok', text: summary});
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error && err.message ? err.message : copy.genericError,
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await client.auth.signOut();
      setFeedback(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="siku-glass-secondary space-y-5 rounded-3xl p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 text-[var(--sl-text)]">
            <Cloud className="h-5 w-5 text-[var(--sl-accent)]" />
            <h2 className="sl-h2">{copy.title}</h2>
          </div>
          <p className="text-xs leading-relaxed text-[var(--sl-text-muted)]">{copy.subtitle}</p>
        </div>
        <span className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[var(--sl-accent)]">
          {session ? copy.connectedBadge : copy.guestBadge}
        </span>
      </div>

      {feedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
            feedback.type === 'ok'
              ? 'border-[var(--sl-border-strong)] bg-[var(--sl-surface-elevated)] text-[var(--sl-text)]'
              : 'border-amber-500/40 bg-amber-500/12 text-[var(--sl-text)]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {session ? (
        <div className="space-y-4">
          <div className="siku-solid flex flex-col gap-2 rounded-2xl p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="truncate font-medium text-[var(--sl-text)]">{session.user.email}</p>
              {lastSyncAt && (
                <p className="font-mono-num mt-0.5 text-[11px] text-[var(--sl-text-muted)]">
                  {copy.lastSyncLabel} : {new Date(lastSyncAt).toLocaleString()}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={syncing}
                onClick={() => {
                  void handleSyncNow();
                }}
                className="siku-btn-primary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap disabled:opacity-70"
              >
                {syncing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                <span>{syncing ? copy.syncingBtn : copy.syncNowBtn}</span>
              </button>
              <button
                type="button"
                disabled={busy || syncing}
                onClick={() => {
                  void handleSignOut();
                }}
                className="siku-btn-secondary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{copy.signOutBtn}</span>
              </button>
            </div>
          </div>
          <p className="flex items-center gap-2 text-xs text-[var(--sl-text-muted)]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--sl-accent)]" />
            <span>{copy.demoExclusionHint}</span>
          </p>
        </div>
      ) : (
        <form onSubmit={handleAuthSubmit} className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--sl-border)] pb-3">
            <button
              type="button"
              onClick={() => setAuthMode('signup')}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                authMode === 'signup'
                  ? 'bg-[var(--sl-subtle-tint)] text-[var(--sl-text)]'
                  : 'text-[var(--sl-text-muted)] hover:text-[var(--sl-text)]'
              }`}
            >
              {copy.modeSignUp}
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('signin')}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                authMode === 'signin'
                  ? 'bg-[var(--sl-subtle-tint)] text-[var(--sl-text)]'
                  : 'text-[var(--sl-text-muted)] hover:text-[var(--sl-text)]'
              }`}
            >
              {copy.modeSignIn}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs text-[var(--sl-text-muted)]">{copy.emailLabel}</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-[var(--sl-text-muted)]">{copy.passwordLabel}</span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="siku-input min-h-[44px] w-full rounded-xl px-4 py-2 text-sm"
              />
            </label>
          </div>

          <p className="text-xs leading-relaxed text-[var(--sl-text-muted)]">
            {copy.privacyHint} {copy.demoExclusionHint}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={busy}
              className="siku-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-70"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{authMode === 'signup' ? copy.signUpBtn : copy.signInBtn}</span>
            </button>
            {authMode === 'signin' && (
              <button
                type="button"
                disabled={busy || !email.trim()}
                onClick={() => {
                  void handleResetPassword();
                }}
                className="text-xs font-medium text-[var(--sl-text-muted)] underline decoration-[var(--sl-border-strong)] underline-offset-4 transition-colors hover:text-[var(--sl-text)] disabled:opacity-45"
              >
                {copy.resetPasswordBtn}
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
};
