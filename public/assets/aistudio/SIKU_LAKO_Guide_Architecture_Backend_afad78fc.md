# SIKU LAKO — Guide d’architecture backend

**Version :** 1.0  
**Date :** 1er janvier 2027  
**Architecture retenue :** Hybride (Local-first + Cloud Sync)  
**Inscription :** Facultative

---

## 1. Vision et principes

SIKU LAKO doit fonctionner immédiatement, même sans compte et sans connexion Internet. Le cloud sert à sauvegarder, synchroniser et enrichir l’expérience, jamais à bloquer l’utilisateur.

Principes directeurs :

- **Local-first :** les opérations essentielles fonctionnent sur l’appareil.
- **Compte facultatif :** l’utilisateur peut rester invité ou créer un compte plus tard.
- **Offline-first :** une perte de connexion ne doit pas rendre l’application inutilisable.
- **Cloud Sync :** les utilisateurs connectés peuvent retrouver leurs données sur plusieurs appareils.
- **Privacy by design :** les données privées restent privées par défaut.
- **Migration sûre :** la création d’un compte ne doit pas effacer les données locales.
- **Évolution progressive :** préserver le frontend et les fonctionnalités existantes, sans réécriture globale.

> Le backend n’est pas nécessaire pour corriger le cache ou les mises à jour du site. Le cache HTTP, Vercel et le Service Worker doivent être traités séparément.

## 2. Stack recommandée

| Domaine | Technologie | Rôle |
|---|---|---|
| Frontend | React 19 + TypeScript + Vite | Interface existante |
| Hébergement | Vercel | Déploiement frontend |
| Backend | Supabase | Services backend managés |
| Base de données | PostgreSQL | Données cloud |
| Authentification | Supabase Auth | Comptes facultatifs |
| Fichiers | Supabase Storage | Photos et médias |
| Base locale | IndexedDB | Données hors ligne |
| Couche locale | Dexie.js | Accès structuré à IndexedDB |
| Logique serveur | Edge Functions | Opérations privilégiées et intégrations |
| Versionnement | GitHub + migrations SQL | Historique reproductible |

Les versions des dépendances doivent être vérifiées dans la documentation actuelle avant installation, puis épinglées dans le manifeste et le lockfile.

## 3. Architecture logique

```mermaid
flowchart TB
    U[Utilisateur] --> APP[SIKU LAKO PWA]
    APP --> UI[React UI]
    UI --> REPO[Repositories]
    REPO --> LOCAL[IndexedDB / Dexie]
    REPO --> SYNC[Sync Engine]
    SYNC <--> CLOUD[Supabase]
    CLOUD --> AUTH[Supabase Auth]
    CLOUD --> DB[(PostgreSQL)]
    CLOUD --> STORAGE[Supabase Storage]
    CLOUD --> EDGE[Edge Functions]
    APP --> SW[Service Worker]
    SW --> CACHE[Cache des ressources de l'application]
    VERCEL[Vercel] --> APP
```

### Responsabilités

- **Interface :** affiche les données et déclenche les actions.
- **Repositories :** exposent une API cohérente aux fonctionnalités.
- **IndexedDB :** conserve les données locales et la file d’opérations.
- **Sync Engine :** synchronise les changements de façon contrôlée.
- **Supabase :** conserve les données cloud et applique les contrôles d’accès.
- **Service Worker :** gère le cache applicatif et le fonctionnement PWA ; il ne remplace pas la base de données locale.

Les composants React ne doivent pas appeler directement IndexedDB et Supabase de façon dispersée. Ils passent par les repositories et services dédiés.

## 4. Deux modes d’utilisation

### 4.1 Mode invité

- Aucun compte requis.
- Profil, événements, souvenirs et préférences enregistrés localement.
- Fonctionnement hors connexion.
- Pas de synchronisation multi-appareils.
- Les données ne sont pas envoyées au cloud sans action explicite de l’utilisateur.

### 4.2 Mode connecté

- Les données restent disponibles localement pour une utilisation rapide et hors ligne.
- Une copie cloud est synchronisée avec le compte.
- L’utilisateur peut retrouver ses données sur un autre appareil.
- Les changements hors ligne sont mis en attente puis synchronisés au retour de la connexion.

**Ne pas utiliser un faux compte Supabase anonyme comme substitut automatique au profil invité local.** Le profil invité doit pouvoir exister sans compte cloud.

## 5. Passage du mode invité au compte

Parcours recommandé :

1. L’utilisateur utilise SIKU LAKO en mode invité.
2. Ses données sont enregistrées localement avec un UUID local.
3. Il choisit « Créer mon compte ».
4. L’application explique quelles catégories de données seront sauvegardées.
5. L’utilisateur s’inscrit et vérifie son adresse e-mail si cette vérification est activée.
6. Le service de migration crée ou retrouve les enregistrements cloud autorisés.
7. Les données sont transférées par lots idempotents.
8. Le serveur confirme les enregistrements acceptés.
9. L’application vérifie le nombre et l’intégrité des éléments transférés.
10. La copie locale est conservée et liée au compte ; elle n’est pas supprimée après une simple réponse de succès.

### Exigences de migration

- Utiliser des UUID stables pour les entités.
- Garder une clé de migration et un état par lot.
- Pouvoir reprendre une migration interrompue.
- Empêcher les doublons avec des contraintes d’unicité.
- Ne jamais écraser des données cloud existantes sans règle explicite.
- En cas de conflit, demander une décision ou appliquer une règle définie et documentée.
- Ne jamais supprimer les données locales avant validation complète.
- Ne pas faire confiance à un `user_id` fourni par le navigateur : le serveur doit dériver l’identité du JWT authentifié.

## 6. Modèle de données PostgreSQL

Tables principales proposées :

| Table | Champs essentiels | Description |
|---|---|---|
| `profiles` | `id`, `display_name`, `avatar_path`, `created_at`, `updated_at` | Profil lié à `auth.users` |
| `events` | `id`, `user_id`, `title`, `event_date`, `event_type`, `created_at`, `updated_at`, `deleted_at`, `version` | Anniversaires et célébrations |
| `memories` | `id`, `user_id`, `event_id`, `caption`, `media_path`, `created_at`, `updated_at`, `deleted_at`, `version` | Souvenirs et médias |
| `theme_preferences` | `user_id`, `theme_id`, `settings`, `updated_at`, `version` | Préférences de thème |
| `devices` | `id`, `user_id`, `label`, `last_seen_at`, `created_at` | Appareils associés |
| `sync_metadata` | `user_id`, `last_sync_at`, `schema_version`, `updated_at` | État global de synchronisation |
| `push_subscriptions` | `id`, `user_id`, `device_id`, `endpoint`, `subscription_data`, `created_at`, `revoked_at` | Abonnements push, si activés |

### Relations

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : owns
    PROFILES ||--o{ EVENTS : creates
    PROFILES ||--o{ MEMORIES : stores
    EVENTS ||--o{ MEMORIES : contains
    PROFILES ||--|| THEME_PREFERENCES : configures
    PROFILES ||--o{ DEVICES : connects
    PROFILES ||--|| SYNC_METADATA : tracks
    DEVICES ||--o{ PUSH_SUBSCRIPTIONS : registers
```

### Conventions de données

- UUID pour les identifiants.
- `event_date` en type PostgreSQL `date` pour les anniversaires et événements calendaires.
- `timestamptz` pour les horodatages techniques.
- `created_at` et `updated_at` pour les entités modifiables.
- `deleted_at` comme tombstone pour les suppressions synchronisables.
- `version` ou mécanisme équivalent de concurrence optimiste pour détecter les mises à jour concurrentes.
- Contraintes de clé étrangère, `NOT NULL`, `CHECK` et index adaptés.
- Indexer les colonnes de clés étrangères et les filtres réellement utilisés.
- Éviter de stocker les données structurées essentielles uniquement dans un champ JSONB.

Le modèle définitif doit être adapté aux champs réellement présents dans le code existant. Ne pas créer des champs ou tables inutilisés uniquement pour suivre ce guide.

## 7. Stockage local et repositories

IndexedDB est la source de lecture/écriture immédiate pour l’interface.

Organisation conceptuelle :

```text
src/
├── app/
│   ├── providers/
│   ├── router/
│   └── initialization/
├── core/
│   ├── config/
│   ├── errors/
│   ├── types/
│   └── utils/
├── features/
│   ├── profile/
│   ├── events/
│   ├── memories/
│   ├── themes/
│   ├── auth/
│   ├── sync/
│   └── notifications/
├── infrastructure/
│   ├── supabase/
│   │   ├── client.ts
│   │   └── auth.ts
│   ├── local/
│   │   ├── database.ts
│   │   └── repositories/
│   └── cloud/
│       └── repositories/
├── services/
│   ├── sync/
│   ├── migration/
│   └── backup/
├── components/
├── views/
└── theme/
```

Cette arborescence est une cible indicative. L’adaptation doit respecter la structure actuelle du dépôt et éviter les déplacements massifs non nécessaires.

### API de repository indicative

```ts
interface EventRepository {
  list(): Promise<Event[]>;
  getById(id: string): Promise<Event | undefined>;
  create(input: CreateEventInput): Promise<Event>;
  update(id: string, input: UpdateEventInput): Promise<Event>;
  delete(id: string): Promise<void>;
}
```

L’interface utilisateur doit appeler cette abstraction. L’implémentation locale écrit immédiatement dans IndexedDB. Pour les comptes connectés, elle ajoute également une opération à la file de synchronisation.

## 8. Moteur de synchronisation

### Flux nominal

```mermaid
sequenceDiagram
    participant UI as Interface
    participant DB as IndexedDB
    participant Q as File de synchronisation
    participant API as Supabase
    participant PG as PostgreSQL

    UI->>DB: Enregistrer le changement
    DB-->>UI: Confirmation locale immédiate
    DB->>Q: Ajouter opération en attente
    Q->>API: Envoyer quand le réseau est disponible
    API->>PG: Vérifier et enregistrer
    PG-->>API: Résultat confirmé
    API-->>Q: Accusé de réception
    Q->>DB: Marquer comme synchronisé
```

### File d’opérations

Chaque opération devrait contenir au minimum :

- `operation_id` UUID unique.
- `entity_type` et `entity_id`.
- `operation_type` : création, modification ou suppression.
- `payload` validé.
- `local_version`.
- `created_at`.
- `status` : pending, syncing, synced ou failed.
- `retry_count`.
- `last_error` non sensible, si nécessaire.

### Règles de synchronisation

- Écrire localement avant d’envoyer au cloud.
- Ne pas bloquer l’interface sur une requête réseau.
- Envoyer les opérations par lots raisonnables.
- Rendre les opérations idempotentes.
- Réessayer avec backoff exponentiel et jitter.
- Ne pas répéter indéfiniment les erreurs permanentes.
- Prévoir une reprise après fermeture ou crash.
- Traiter les suppressions avec tombstones jusqu’à ce que les appareils concernés aient pu se synchroniser.
- Vérifier l’identité authentifiée côté serveur.
- Ne jamais considérer une opération comme synchronisée avant l’accusé de réception serveur.

### Conflits

Ne pas appliquer « dernière modification gagnante » à toutes les données.

- Préférences simples : résolution automatique possible.
- Événements modifiés simultanément : comparaison des versions et arbitrage.
- Souvenirs et médias : préserver les deux versions si nécessaire ou demander à l’utilisateur.
- Suppressions : règles explicites pour éviter qu’une ancienne copie ressuscite un élément supprimé.

Utiliser un mécanisme de concurrence optimiste, tel qu’une colonne `version`, et des contrôles atomiques côté serveur. Les horloges des appareils ne doivent pas être considérées comme une source de vérité absolue.

## 9. Authentification

Fonctions de première version :

- Inscription par e-mail et mot de passe.
- Vérification d’adresse e-mail.
- Connexion et déconnexion.
- Réinitialisation du mot de passe.
- Rafraîchissement et restauration de session.
- Suppression du compte avec procédure de confirmation.
- Export des données personnelles.

Connexion Google : option ultérieure, après configuration OAuth et validation des URL de redirection.

Les utilisateurs invités n’ont pas besoin d’un compte Supabase. Lorsqu’un compte est créé, le service de migration associe les données locales à l’identité authentifiée.

## 10. Sécurité et confidentialité

### PostgreSQL / RLS

Activer RLS sur chaque table exposée du schéma `public`. Les politiques doivent contrôler la propriété réelle des lignes.

Exemple de principe pour une table `events` :

```sql
alter table public.events enable row level security;

create policy "Users can read their own events"
on public.events
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their own events"
on public.events
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own events"
on public.events
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own events"
on public.events
for delete
to authenticated
using ((select auth.uid()) = user_id);
```

Ce SQL est un exemple de politique, pas une migration complète prête à appliquer. Les mêmes protections doivent être conçues et testées pour chaque table et chaque opération.

### Règles impératives

- Ne jamais exposer `service_role` ou une clé secrète dans le frontend.
- Les variables `VITE_*` sont publiques une fois intégrées au bundle.
- Ne jamais utiliser `user_metadata` comme source d’autorisation.
- Vérifier les droits côté serveur, pas seulement dans React.
- Protéger aussi les buckets Storage avec des politiques adaptées.
- Utiliser des URL signées à durée limitée pour les médias privés.
- Valider la taille, le type et le contenu des fichiers.
- Limiter les tentatives d’authentification et les opérations sensibles.
- Ne pas journaliser les mots de passe, tokens, secrets ou données personnelles inutiles.
- Prévoir export et suppression des données.
- Ne pas publier les informations privées par défaut.

Les vues PostgreSQL doivent être examinées séparément : certaines peuvent contourner RLS selon leur configuration. Les fonctions privilégiées doivent être évitées sauf nécessité démontrée et revue de sécurité.

## 11. Photos et fichiers

Utiliser Supabase Storage pour les photos et médias des utilisateurs connectés.

Organisation possible :

```text
user-media/
└── {user_id}/
    ├── avatars/
    ├── events/
    └── memories/
```

Principes :

- Le chemin doit être associé à l’identité propriétaire.
- Les fichiers privés ne sont pas publiquement accessibles par défaut.
- Les politiques Storage doivent vérifier le propriétaire.
- Compresser et redimensionner les images côté client lorsque cela convient.
- Valider le type MIME, la taille et les formats autorisés.
- Éviter les noms de fichiers contenant des informations personnelles.
- Prévoir le nettoyage des fichiers orphelins.
- Conserver les médias locaux si le transfert échoue.

## 12. Partage, invitations et interactions publiques

Le partage doit fonctionner pour tous, y compris les invités sans compte, mais les capacités doivent être clairement différenciées.

### 12.1 Partage immédiat sans compte

Tout utilisateur peut générer une **carte de célébration** (image PNG ou visuel adapté au partage natif) à partir des seules informations qu’il choisit : nom affiché, date, message, avatar éventuellement et thème. La carte est générée localement et peut être envoyée via WhatsApp, Facebook, Instagram, Telegram, SMS ou toute application compatible avec le menu de partage du système. Prévoir aussi « Copier le texte » et « Télécharger l’image ».

Le partage d’une image ne doit pas créer automatiquement une page publique ni envoyer les données privées au cloud.

### 12.2 Page publique avec lien

Pour disposer d’une véritable page web consultable depuis n’importe quel appareil, un compte est nécessaire afin de stocker et gérer le partage côté serveur. Exemple d’URL : `/p/<identifiant-public-opaque>`.

La page peut présenter, selon les choix du propriétaire :

- Nom public et avatar public facultatif.
- Type d’événement et date autorisée.
- Compte à rebours et message personnel.
- Thème et composition visuelle sélectionnés.
- Bouton « Ajouter à mon calendrier » (fichier ICS ou intégration compatible).
- Zone de messages de félicitations, si le propriétaire l’active.

Ne jamais afficher l’adresse e-mail, les identifiants de compte, les événements privés, les souvenirs privés ou d’autres champs non explicitement autorisés.

### 12.3 Niveaux de visibilité

- **Non partagé :** aucune page publique consultable.
- **Privé avec lien :** la page n’est pas indexée ni listée ; toute personne possédant le lien peut la consulter. Expliquer clairement que ce n’est pas une authentification forte.
- **Public :** page publiquement accessible et potentiellement indexable, uniquement après avertissement et consentement explicite.

Le propriétaire peut désactiver/révoquer le lien, le renouveler, définir une expiration et modifier les champs visibles. Une révocation doit prendre effet côté serveur et ne doit pas dépendre du cache du navigateur. Les pages publiques doivent envoyer des en-têtes de cache adaptés afin qu’un contenu révoqué ne reste pas servi longtemps par un cache.

### 12.4 Messages de félicitations

Les visiteurs peuvent laisser un message si le propriétaire active cette option. Prévoir :

- Nom d’affichage facultatif et message texte avec limite de longueur.
- Validation et échappement du contenu ; jamais de HTML arbitraire.
- Limitation de fréquence, protection anti-spam et possibilité de signalement.
- Modération, suppression et fermeture des contributions par le propriétaire.
- Aucun accès du visiteur aux données privées du propriétaire.
- Protection contre les abus, liens malveillants et contenu automatisé.

Les messages ne doivent pas être publiés automatiquement si une modération préalable est activée. Ne pas demander aux visiteurs de créer un compte pour féliciter, sauf décision produit ultérieure.

### 12.5 Modèle de données indicatif

Prévoir une table dédiée `public_shares` (ou équivalent) avec UUID interne, `owner_user_id`, `event_id` nullable si nécessaire, `public_token_hash` ou identifiant opaque non devinable, `visibility`, `public_fields` strictement filtrés, `expires_at`, `revoked_at`, `created_at`, `updated_at` et paramètres d’interaction. Les jetons secrets ne doivent pas être enregistrés en clair si une empreinte peut être utilisée.

Prévoir une table `guestbook_messages` liée au partage, avec identifiant, `share_id`, nom public facultatif, texte, statut de modération, date de création et métadonnées anti-abus minimisées. Ne pas conserver inutilement l’adresse IP ou des données personnelles des visiteurs.

Les règles RLS doivent empêcher toute lecture des tables privées. La consultation publique doit passer par une vue ou une fonction/API explicitement limitée qui ne retourne que les champs autorisés. Tester les accès anonymes, la révocation, l’expiration, l’isolation entre propriétaires et les tentatives de modification non autorisées.

### 12.6 Parcours utilisateur

1. L’utilisateur choisit « Partager ».
2. Il choisit soit « Carte image », soit « Page avec lien ».
3. Pour une carte, l’image est produite localement et le menu de partage natif s’ouvre.
4. Pour une page avec lien, l’utilisateur choisit les champs publics, la visibilité, les messages et éventuellement l’expiration.
5. L’application affiche un aperçu fidèle avant publication et demande une confirmation explicite.
6. Après publication, le propriétaire peut copier le lien, le partager, voir les messages, modérer, modifier ou révoquer la page.

### 12.7 Calendrier

Le bouton « Ajouter à mon calendrier » doit proposer un fichier `.ics` valide, généré avec les seules informations publiques. Tester les fuseaux horaires, les événements sur journée entière et les dates d’anniversaire récurrentes. Ne pas supposer qu’un service de calendrier externe est installé.

## 13. Direction artistique et animations de qualité professionnelle

Les animations font partie de l’identité de SIKU LAKO : elles doivent renforcer l’émotion, la hiérarchie et la compréhension, jamais décorer l’écran sans raison. Le résultat attendu est une expérience éditoriale premium, précise et mémorable — pas un assemblage d’effets génériques issus d’un template.

### 13.1 Principes de motion design

- **Intention avant effet :** chaque mouvement doit expliquer une transition, attirer l’attention sur une information importante ou donner une sensation de continuité.
- **Signature visuelle cohérente :** définir un vocabulaire de mouvement commun (courbes, durées, ressorts, opacités, déplacements) et le documenter dans des tokens réutilisables.
- **Élégance retenue :** privilégier des mouvements subtils, fluides et contrôlés ; éviter les rebonds excessifs, les rotations inutiles, les zooms permanents, les particules omniprésentes et les animations « dashboard template ».
- **Rythme hiérarchisé :** les éléments principaux arrivent en premier ; les détails suivent avec un décalage léger. Ne pas animer tous les éléments simultanément.
- **Continuité spatiale :** une carte, un événement ou un panneau doit sembler évoluer depuis sa position d’origine, sans téléportation visuelle.
- **Réactivité :** les interactions doivent répondre immédiatement, sans retarder l’action derrière une animation longue.
- **Accessibilité :** respecter `prefers-reduced-motion`, fournir des transitions réduites ou désactivées et ne jamais communiquer une information uniquement par le mouvement.

### 13.2 Grammaire d’animation recommandée

Définir des tokens centralisés plutôt que des valeurs improvisées dans chaque composant. Valeurs initiales à ajuster après tests sur appareils réels :

| Usage | Durée indicative | Mouvement |
|---|---:|---|
| Feedback tactile / bouton | 100–160 ms | Compression très légère, retour net |
| Apparition d’un élément | 180–280 ms | Opacité + déplacement court |
| Changement de panneau | 240–360 ms | Transition spatiale douce |
| Ouverture d’une modale | 220–320 ms | Fondu + échelle discrète |
| Transition de page | 280–420 ms | Continuité de position, sans effet spectaculaire |
| Animation de célébration | 500–900 ms | Séquence courte, focalisée, non répétitive |

Utiliser des courbes d’accélération/décélération naturelles et cohérentes. Éviter les durées identiques partout : la durée doit dépendre de la distance, de la fonction et de l’importance du mouvement.

### 13.3 Animations spécifiques à SIKU LAKO

- **Compte à rebours :** changement des chiffres stable et lisible, sans faire trembler toute la carte à chaque seconde. Les chiffres doivent conserver leur alignement et éviter les sauts de mise en page.
- **Approche du jour spécial :** une évolution visuelle discrète peut accompagner les derniers jours, sans clignotement ni pression artificielle.
- **Ouverture d’une page d’invitation :** révélation progressive du visuel, puis du nom, de la date et du message selon une séquence maîtrisée. L’ensemble doit rester rapide et permettre de passer l’animation.
- **Carte de célébration :** une animation de révélation optionnelle, courte et élégante ; le rendu exporté en image reste statique et fidèle à l’aperçu.
- **Messages de félicitations :** apparition douce des nouveaux messages et feedback clair lors de l’envoi, de la modération ou d’une erreur.
- **Navigation :** transitions cohérentes entre vues, sans animation qui masque les commandes ou gêne le retour arrière.
- **Thèmes :** aperçu animé léger uniquement si cela aide à comprendre le thème ; éviter de lancer plusieurs animations coûteuses dans une galerie.
- **Chargement et synchronisation :** indicateurs discrets et informatifs, jamais de faux pourcentage ni d’animation infinie qui laisse croire à une progression inexistante.

### 13.4 Exigences techniques et performance

- Préférer `transform` et `opacity` pour les animations fréquentes ; éviter d’animer des propriétés déclenchant des recalculs de layout ou de peinture coûteux.
- Ne pas utiliser de boucle `requestAnimationFrame` permanente pour des effets décoratifs.
- Déclencher les animations à l’entrée dans le viewport lorsque c’est pertinent et arrêter les animations hors écran.
- Limiter les effets de flou, grandes ombres animées, filtres et particules, particulièrement sur les téléphones modestes.
- Utiliser CSS ou une bibliothèque déjà présente dans le projet ; ne pas ajouter une dépendance d’animation lourde sans justification mesurée.
- Prévoir un rendu statique si l’animation n’est pas disponible ou si l’utilisateur demande une réduction des mouvements.
- Tester les performances sur Android milieu/bas de gamme, sur navigateur mobile et sur desktop.
- Vérifier clavier, lecteurs d’écran, focus et contraste pendant les transitions.

### 13.5 Critères d’acceptation visuelle

Une animation n’est acceptée que si :

1. Elle a une fonction claire et un point de départ/arrivée compréhensible.
2. Elle respecte la direction artistique et ne ressemble pas à un preset générique.
3. Elle ne ralentit pas l’accès à une action.
4. Elle ne provoque ni décalage de contenu, ni scintillement, ni perte de focus.
5. Elle reste fluide sur un appareil mobile modeste.
6. Elle respecte `prefers-reduced-motion`.
7. Elle est cohérente avec les autres animations de l’application.

## 14. Notifications et rappels

Distinguer trois mécanismes :

1. **Rappels locaux :** gérés sur l’appareil lorsque les capacités de la plateforme le permettent.
2. **Notifications push :** via les abonnements push et un service d’envoi côté serveur.
3. **Rappels planifiés côté serveur :** nécessitent un ordonnanceur et une fonction d’envoi.

Les notifications web ne sont pas garanties sur toutes les plateformes, notamment selon le navigateur, les permissions, le mode PWA et les restrictions du système. Prévoir une solution de repli dans l’interface.

Ne jamais promettre des rappels serveur garantis sans avoir configuré, testé et surveillé le mécanisme planifié. Vérifier les quotas et les coûts du fournisseur avant activation.

## 15. Mode Démo

Le mode Démo doit rester indépendant des comptes réels et du cloud.

Profil de démonstration :

- Nom fictif : Amara Mwamba.
- Anniversaire : 18 août.
- Avatar fictif.
- Événements et souvenirs fictifs cohérents.
- Indication discrète « Mode démonstration ».

Règles :

- Ne jamais injecter les données personnelles du créateur.
- Ne pas synchroniser les données de démo vers Supabase.
- Ne pas écraser le profil réel.
- Ne pas mélanger les souvenirs de démonstration et les souvenirs de l’utilisateur.
- Réinitialiser les données de démonstration sans toucher aux données réelles.

## 16. Mises à jour, cache et compatibilité

Le backend ne corrige pas automatiquement les problèmes de cache du frontend.

### Politique recommandée

- `index.html` : revalidation (`no-cache, must-revalidate`).
- Ressources JS/CSS hashées : cache long avec `immutable`.
- Service Worker et manifeste : revalidation appropriée.
- Détection d’une nouvelle version PWA.
- Notification discrète « Une nouvelle version est disponible ».
- Rechargement à la demande, sans interrompre une saisie non enregistrée.
- Gestion contrôlée des erreurs de chargement de chunks.
- Versionnement du schéma IndexedDB et migrations locales testées.

Une mise à jour du frontend ne doit jamais effacer les données locales. Prévoir un mécanisme de migration locale et des tests sur plusieurs versions de données.

## 17. Environnements et déploiement

Prévoir au minimum :

- **Development :** développement et données de test.
- **Staging :** validation des migrations, de l’authentification et des flux de synchronisation.
- **Production :** utilisateurs réels.

Variables frontend indicatives :

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Ces valeurs sont destinées au client et ne sont pas des secrets d’administration. Les clés secrètes et credentials serveur restent dans les secrets de l’environnement serveur ou des Edge Functions.

Arborescence Supabase :

```text
supabase/
├── migrations/
├── functions/
│   ├── create-share/
│   ├── revoke-share/
│   └── send-reminders/
└── config.toml
```

Les migrations SQL doivent être versionnées dans Git, revues et appliquées d’abord sur staging. Ne pas modifier la production manuellement sans migration reproductible.

## 18. Observabilité et sauvegardes

Mettre en place :

- Suivi des erreurs de synchronisation sans enregistrer de données personnelles.
- Mesure du délai de synchronisation.
- Compteurs d’opérations en attente et en échec.
- Journaux serveur avec identifiants de corrélation non sensibles.
- Alertes sur les erreurs répétées.
- Vérification périodique des quotas.
- Sauvegarde PostgreSQL selon les possibilités du plan.
- Stratégie distincte pour les fichiers Storage.
- Procédure testée de restauration.

Une sauvegarde annoncée n’est utile que si la restauration a été testée.

## 19. Stratégie de réalisation

Ne pas demander à un agent de réécrire toute l’application en une seule opération.

### Étape A — Audit préalable

- Examiner le dépôt et les fichiers réels.
- Cartographier les modèles de données actuels.
- Identifier localStorage, IndexedDB, contextes, hooks et services existants.
- Documenter les fonctionnalités et comportements à préserver.
- Relever les risques de migration et les dépendances.
- Proposer un plan de changements précis.

### Étape B — Fondations

- Créer le projet Supabase.
- Configurer les environnements.
- Installer et épingler les dépendances nécessaires.
- Ajouter le client Supabase.
- Concevoir les migrations SQL.
- Définir les politiques RLS et Storage.
- Tester les accès avec plusieurs identités.

### Étape C — Local-first

- Introduire IndexedDB/Dexie si l’application ne dispose pas déjà d’une couche locale adéquate.
- Migrer les accès aux données derrière des repositories.
- Tester le mode invité et les scénarios hors ligne.
- Préserver les données existantes lors de la migration.

### Étape D — Authentification et migration

- Ajouter inscription, connexion, déconnexion et récupération de compte.
- Construire le parcours invité vers compte.
- Rendre le transfert idempotent et reprenable.
- Tester les interruptions et doublons.

### Étape E — Synchronisation

- Ajouter la file d’opérations.
- Définir les stratégies de conflits.
- Implémenter les reprises et accusés de réception.
- Tester plusieurs appareils et connexions instables.

### Étape F — Fonctionnalités cloud

- Storage privé.
- Partage public contrôlé.
- Notifications, si les quotas et plateformes le permettent.
- Export et suppression de compte.

### Étape G — Préproduction et lancement

- Tests unitaires et d’intégration.
- Tests RLS et Storage.
- Tests de migration.
- Tests PWA et hors ligne.
- Vérification des quotas et de la restauration.
- Déploiement staging puis production.

## 20. Checklist de validation

- [ ] Un utilisateur peut utiliser l’application sans compte.
- [ ] Les données locales survivent à la fermeture du navigateur.
- [ ] L’application fonctionne hors connexion.
- [ ] Un utilisateur peut créer un compte.
- [ ] La migration invité vers compte conserve toutes les données.
- [ ] Une migration interrompue peut reprendre.
- [ ] Les données sont accessibles sur un deuxième appareil.
- [ ] Les conflits ne provoquent pas de perte silencieuse.
- [ ] Un utilisateur ne peut pas lire les données privées d’un autre.
- [ ] Les fichiers privés sont protégés.
- [ ] Les liens de partage sont limités et révocables.
- [ ] Un invité peut créer et partager une carte sans créer de compte ni publier ses données dans le cloud.
- [ ] Un utilisateur connecté peut publier une page d’invitation avec aperçu et consentement explicite.
- [ ] Les niveaux de visibilité, l’expiration et la révocation sont testés.
- [ ] Les messages de félicitations sont validés, protégés contre le spam et modérables.
- [ ] L’ajout au calendrier produit un fichier ICS valide.
- [ ] Les animations sont cohérentes, intentionnelles, fluides et non génériques.
- [ ] `prefers-reduced-motion` est respecté et les appareils modestes ont été testés.
- [ ] Le mode Démo est isolé.
- [ ] Une mise à jour PWA ne détruit aucune donnée locale.
- [ ] Les migrations SQL sont reproductibles.
- [ ] Les sauvegardes et restaurations ont été testées.
- [ ] Le build de production et les tests passent.

## 21. Prompt d’audit et d’implémentation pour un agent IA

Le prompt suivant peut être fourni à Google AI Studio ou à un agent de développement ayant accès au dépôt.

---

### SIKU LAKO — BACKEND ARCHITECTURE IMPLEMENTATION

You are working on the existing SIKU LAKO application.

The approved architecture is **Hybrid Local-first + Cloud Sync**, with **optional account creation**.

Existing stack: React 19, TypeScript, Vite, Tailwind CSS 4, and Vercel hosting. The backend target is Supabase with PostgreSQL, Supabase Auth, Storage, and Edge Functions where justified.

#### Non-negotiable principles

1. Audit the existing repository before changing code.
2. Do not rebuild the application from scratch.
3. Do not remove, rename, or break existing features.
4. Preserve existing profiles, birthdays, events, memories, themes, sharing, PWA behavior, translations, and visual identity.
5. Keep guest mode fully usable without registration.
6. Keep local data available offline.
7. Never expose Supabase service-role or secret keys in browser code.
8. Apply RLS to all exposed user-data tables and protect Storage separately.
9. Do not claim a feature is complete without tests and evidence.
10. Do not perform destructive production migrations.

#### Required process

**First: audit only.**

Inspect the repository and report:

- Existing persistence mechanisms.
- Existing data models and their relationships.
- Current authentication, if any.
- Current PWA and Service Worker implementation.
- Existing profile, event, memory, theme, and sharing behavior.
- Existing tests and build commands.
- Exact files that would need modification.
- Risks, migration requirements, and compatibility constraints.

Produce a proposed implementation plan and wait for approval before destructive or broad changes.

**Then: implement in small, reviewable changes.**

- Establish a repository abstraction.
- Keep IndexedDB as the immediate local data store.
- Add Supabase client configuration using public browser-safe credentials only.
- Create reviewed SQL migrations and RLS policies.
- Add optional authentication.
- Implement guest-to-account migration with stable UUIDs, idempotency, resumability, and verification.
- Implement an offline operation queue and conflict-aware synchronization.
- Protect media in Storage.
- Add controlled sharing and notifications only after their access rules and operational requirements are defined.
- Implement two sharing paths: local celebration-card export for guests, and controlled public invitation pages for authenticated users.
- Add optional visitor congratulations with validation, rate limiting, moderation, owner controls, expiry and revocation.
- Add calendar export through a valid ICS file using only approved public event fields.
- Design the share-page and invitation experience with bespoke, professional motion design; do not use generic template animations.
- Define centralized motion tokens, reduced-motion behavior, mobile performance budgets and animation acceptance tests.
- Preserve the isolated fictional demo profile.

**Verification required**

Test guest mode, offline mode, account creation, migration, second-device sync, concurrent edits, RLS isolation, private file access, sharing revocation, PWA updates, existing application features, and production build.

Report every changed file, migration, environment variable, command executed, test result, and known limitation.

Never use placeholder success messages. Never silently discard local data. Never expose secrets. Never state that deployment or backend provisioning has occurred unless it actually has.

---

## 22. Documentation officielle

- [Supabase documentation](https://supabase.com/docs)
- [Supabase React quickstart](https://supabase.com/docs/guides/getting-started/quickstarts/reactjs)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase Storage](https://supabase.com/docs/guides/storage)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Dexie.js documentation](https://dexie.org/docs/)
- [Vite PWA documentation](https://vite-pwa-org.netlify.app/)

---

**Conclusion :** SIKU LAKO doit rester une application rapide, accessible et agréable sans inscription. Le compte apporte la sauvegarde et la synchronisation ; il ne doit jamais être une condition d’utilisation. La priorité est de sécuriser les données et la migration avant d’ajouter des fonctionnalités cloud supplémentaires.
