# SIKU LAKO

**Your day. Your moment.**

Application web progressive (PWA) de célébration personnelle multi-utilisateur, dotée d’une direction artistique **Liquid Elegance**, de 6 thèmes sombres Liquid Glass et de polices futuristes auto-hébergées hors ligne.

- **Langues :** Français, English, Swahili
- **Créateur :** KALENGA Bienvenu (`bienvenukalenga07@gmail.com`)

## Évolution v3 — Liquid Elegance & Mode Démo Isolé

1. **Personnalisation multi-utilisateur & Mode Démo isolé** — Parcours d’accueil en 3 étapes permettant à chaque utilisateur de configurer sa langue, son thème, son prénom/nom, sa ville, sa date d’anniversaire, sa photo et son message personnel. Le **Mode démonstration** utilise un profil entièrement fictif (**Amara Mwamba — 18 août**) isolé en mémoire, sans jamais modifier ni exposer vos données personnelles.
2. **Centre de thèmes sombre Liquid Glass** — 6 ambiances sombres prédéfinies avec aperçu en direct (`Midnight Titanium`, `Obsidienne & Champagne`, `Ardoise Cobalt`, `Aurore Graphite`, `Éclipse Platine`, `Indigo Velours`) + éditeur sombre personnalisé avec calcul automatique de contraste et persistance locale instantanée.
3. **Typographie auto-hébergée (zéro Google Fonts)** — Intégration locale via npm des polices libres **Bricolage Grotesque**, **Plus Jakarta Sans** et **Oxanium** (licences SIL OFL 1.1), mises en cache par Workbox pour un usage 100 % hors ligne.
4. **Monogramme géométrique SIKU LAKO** — Nouveau logo minimaliste (double arc de précision encadrant un point méridien), décliné en composant SVG adaptatif (`BrandMark.tsx`), favicon, icônes PWA PNG (`192×192`, `512×512`, `maskable`, `apple-touch-icon.png`) et carte OpenGraph (`og-cover.png`).

## Fonctionnalités préservées

- **Compte à rebours temps réel** (fuseaux horaires IANA, années bissextiles, renouvellement annuel automatique)
- **Mode célébration** avec confettis et aperçu testable
- **Module « Mes souvenirs »** (import multiple compressé WebP/JPEG, miniatures, légendes, catégories, recherche, réorganisation, plein écran, diaporama et autorisations par photo)
- **Partage autonome multi-appareils & code QR** (lien autonome `#s=...` encodant nom, date, message et thème sans serveur ni compte, code QR téléchargeable en PNG haute résolution, jetons révocables, WhatsApp, menu natif et aperçu invité)
- **Carte statut WhatsApp (9:16)** (export PNG 1080×1920 prêt à publier avec modes Compte à rebours / Célébration, palette active ou officielle et partage natif)
- **Mur de vœux (livre d’or)** (stockage local IndexedDB v2, modération masquer/supprimer, retour de vœux via lien `#w=...` WhatsApp et import en 1 clic)
- **Rappels configurables** (7j, 3j, 1j, jour J) et transparence sur les limites mobiles
- **PWA installable & hors ligne** + assistant d’accueil automatique dès la première visite + gestion de compte local avec export/restauration JSON (v2 incluant les vœux)

## Commandes

```bash
npm install
npm run dev      # Développement
npm run build    # Production (génère dist/ + polices locales + sw.js + manifest.webmanifest)
npm run lint     # Vérification TypeScript
node scripts/generate-icons.mjs  # Régénérer les icônes PNG PWA et OG
```

## Déploiement gratuit sur Vercel

Le dépôt inclut déjà `vercel.json` (routes SPA, `sw.js`, `manifest.webmanifest` et `noindex`).

1. Exporte le projet vers GitHub (ou télécharge le ZIP et pousse-le sur un dépôt GitHub).
2. Connecte-toi sur [vercel.com](https://vercel.com) (plan Hobby gratuit) → **Add New… → Project**.
3. Sélectionne le dépôt : Vercel détecte automatiquement **Vite** (`npm run build` → `dist`).
4. Clique sur **Deploy** : tu obtiens instantanément une URL HTTPS `https://<projet>.vercel.app` installable en PWA sur Android, iOS et ordinateur.

---

Par **KALENGA Bienvenu** · `bienvenukalenga07@gmail.com`
