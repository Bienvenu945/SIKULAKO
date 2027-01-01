# SIKU LAKO

**Your day. Your moment.**

Application web progressive (PWA) de célébration personnelle multi-utilisateur, dotée d’une identité visuelle géométrique, d’un centre de thèmes clairs/sombres et de polices auto-hébergées hors ligne.

- **Langues :** Français, English, Swahili
- **Créateur :** KALENGA Bienvenu (`bienvenukalenga07@gmail.com`)

## Évolution v2 — Design & Produit

1. **Personnalisation multi-utilisateur** — Parcours d’accueil en 3 étapes permettant à chaque utilisateur de configurer sa langue, son thème, son prénom/nom, sa ville, sa date d’anniversaire, sa photo et son message personnel. L’espace initial (`Bienvenu KALENGA KAMOY — 4 janvier`) sert uniquement de démonstration identifiable.
2. **Centre de thèmes (Clair / Sombre & Personnalisé)** — 6 thèmes prédéfinis avec aperçu en direct (`Midnight Titanium`, `Lumières d’Ivoire`, `Argent Boréal`, `Obsidienne & Champagne`, `Sauge Minérale`, `Ardoise Cobalt`) + éditeur personnalisé avec calcul automatique de contraste et persistance locale instantanée.
3. **Typographie auto-hébergée (zéro Google Fonts)** — Intégration locale via npm des polices libres **Bricolage Grotesque**, **Plus Jakarta Sans** et **IBM Plex Mono** (licences SIL OFL 1.1), mises en cache par Workbox pour un usage 100 % hors ligne.
4. **Monogramme géométrique SIKU LAKO** — Nouveau logo minimaliste (double arc de précision encadrant un point méridien), décliné en composant SVG adaptatif (`BrandMark.tsx`), favicon, icônes PWA PNG (`192×192`, `512×512`, `maskable`, `apple-touch-icon.png`) et carte OpenGraph (`og-cover.png`).

## Fonctionnalités préservées

- **Compte à rebours temps réel** (fuseaux horaires IANA, années bissextiles, renouvellement annuel automatique)
- **Mode célébration** avec confettis et aperçu testable
- **Module « Mes souvenirs »** (import multiple compressé WebP/JPEG, miniatures, légendes, catégories, recherche, réorganisation, plein écran, diaporama et autorisations par photo)
- **Partage sécurisé** (jetons révocables, WhatsApp, menu natif, copie du lien/invitation, aperçu invité et `noindex`)
- **Rappels configurables** (7j, 3j, 1j, jour J) et transparence sur les limites mobiles
- **PWA installable & hors ligne** + gestion de compte local avec export/restauration JSON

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
