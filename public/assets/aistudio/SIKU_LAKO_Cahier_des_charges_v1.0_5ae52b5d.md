# SIKU LAKO
## CAHIER DES CHARGES MAÎTRE — VERSION 1.0

**Nom du produit :** SIKU LAKO  
**Signature :** Your day. Your moment.  
**Nature :** Application web progressive (PWA) installable sur smartphone et ordinateur.  
**Direction artistique :** Midnight Blue × Light Titanium Silver.  
**Langues :** Français, English, Swahili de Kolwezi.

---

# 1. PRÉSENTATION DU PROJET

SIKU LAKO est une application de célébration personnelle destinée à permettre à chacun de créer un compte à rebours personnalisé pour son anniversaire ou une date importante.

Le concept repose sur une expérience simple :

1. Un utilisateur crée son événement.
2. Il personnalise son espace.
3. Il ajoute ses photographies et ses souvenirs.
4. Il obtient un lien personnel.
5. Il partage ce lien sur WhatsApp ou d'autres plateformes.
6. Ses proches consultent le compte à rebours et les souvenirs autorisés.
7. Ils peuvent installer SIKU LAKO sur leur écran d'accueil.

L'application doit transformer un simple rappel d'anniversaire en une expérience personnelle, esthétique et mémorable.

# 2. OBJECTIFS

- Créer une application accessible depuis un simple lien.
- Permettre son installation sans passage obligatoire par un magasin d'applications.
- Afficher un compte à rebours en temps réel.
- Proposer une galerie de souvenirs photographiques.
- Permettre le partage sécurisé des souvenirs.
- Gérer automatiquement le renouvellement annuel des anniversaires.
- Proposer trois langues.
- Offrir une expérience visuelle premium et fluide.

# 3. IDENTITÉ VISUELLE

## 3.1 Palette officielle

| Couleur | Code |
|---|---|
| Midnight Blue | `#071426` |
| Deep Navy | `#102B49` |
| Titanium Silver | `#D9E0E7` |
| Light Titanium | `#A9B5C2` |
| Silver White | `#F2F5F8` |

Le bleu de nuit constitue la couleur principale. Le titanium silver est réservé aux textes importants, icônes, bordures, reflets et éléments de contraste.

## 3.2 Style graphique

- Design premium et minimaliste.
- Effet verre dépoli léger.
- Dégradés bleu nuit.
- Reflets métalliques argentés.
- Transitions douces.
- Animations discrètes.
- Typographie moderne et lisible.
- Interface responsive pour Android, iOS et ordinateur.

Éviter les interfaces génériques, les couleurs violettes dominantes et les animations excessives.

# 4. FONCTIONNALITÉS PRINCIPALES

## 4.1 Création d'un événement

Chaque utilisateur doit pouvoir renseigner :

- Nom et prénom.
- Date de naissance ou date de l'événement.
- Photo de profil facultative.
- Message personnel.
- Langue préférée.
- Fuseau horaire.
- Paramètres de partage.

Chaque événement dispose d'un identifiant unique et d'un lien partageable.

Exemple de lien : `https://domaine.com/bienvenu-kalenga`

## 4.2 Compte à rebours

Afficher en temps réel :

- Jours.
- Heures.
- Minutes.
- Secondes.

Le système doit calculer automatiquement la prochaine occurrence de l'événement.

Si la date est passée, le compteur doit viser l'année suivante.

Le calcul doit tenir compte du fuseau horaire et des années bissextiles.

## 4.3 Mode anniversaire

Lorsque le compteur atteint zéro :

- Afficher « C'est aujourd'hui ! ».
- Afficher « Joyeux anniversaire ! ».
- Déclencher une animation élégante de confettis.
- Afficher un message personnalisé.
- Proposer de consulter les souvenirs.
- Programmer le prochain anniversaire.

Prévoir également une version anglaise et une version en swahili de Kolwezi.

# 5. MODULE SOUVENIRS

Le module « Mes souvenirs » constitue une fonctionnalité centrale de SIKU LAKO.

## 5.1 Importation

Permettre à l'utilisateur d'importer plusieurs photographies depuis :

- La galerie Android.
- La photothèque iOS.
- Le gestionnaire de fichiers d'un ordinateur.

Formats acceptés : JPG, JPEG, PNG et WebP. Prévoir une conversion des formats non pris en charge.

## 5.2 Gestion des photographies

Chaque photographie peut posséder :

- Un titre.
- Une description.
- Une date.
- Une catégorie.
- Une image miniature.

L'utilisateur peut ajouter, modifier, supprimer et réorganiser ses photographies.

## 5.3 Galerie

Créer une galerie élégante comprenant :

- Présentation en grille.
- Affichage plein écran.
- Diaporama.
- Navigation entre photographies.
- Affichage des légendes.
- Chargement progressif des images.

## 5.4 Paramètres retenus

- **Visibilité :** partageable par lien.
- **Capacité :** sans limite prédéfinie, sous réserve du stockage disponible.
- **Couverture :** design graphique officiel SIKU LAKO.
- **Couverture personnalisée :** non obligatoire.
- **Photos personnelles :** conservées dans un espace de stockage distinct des ressources graphiques de l'application.

## 5.5 Contrôle du partage

Le propriétaire doit pouvoir :

- Activer ou désactiver le partage.
- Autoriser uniquement la consultation.
- Autoriser ou interdire le téléchargement.
- Révoquer un lien.
- Supprimer une photographie.
- Gérer les autorisations de chaque souvenir.

Le lien partagé ne doit jamais exposer les informations privées du propriétaire.

Ne pas indexer publiquement les galeries personnelles dans les moteurs de recherche.

# 6. MULTILINGUISME

Trois langues sont obligatoires :

1. Français : langue initiale.
2. English.
3. Swahili de Kolwezi.

Créer un système centralisé de traduction. Ne pas disperser les textes directement dans les composants.

Les traductions en swahili doivent être naturelles et adaptées au contexte de Kolwezi, et non être simplement des traductions automatiques non vérifiées.

La langue doit pouvoir être changée à tout moment.

# 7. INSTALLATION PWA

L'application doit être installable sur l'écran d'accueil.

Prévoir :

- Manifest Web App.
- Service Worker.
- Icônes 192 × 192 et 512 × 512.
- Mode standalone.
- Page de démarrage personnalisée.
- Mise en cache des ressources essentielles.
- Expérience hors ligne pour les données déjà disponibles.
- Proposition d'installation adaptée au navigateur.

L'installation doit fonctionner sur les navigateurs compatibles.

# 8. NOTIFICATIONS ET RAPPELS

Proposer des rappels configurables :

- 7 jours avant.
- 3 jours avant.
- 1 jour avant.
- Le jour de l'anniversaire.

Les notifications doivent demander l'autorisation de l'utilisateur.

Utiliser les notifications persistantes via Service Worker sur les navigateurs mobiles compatibles.

Ne jamais garantir une actualisation du badge à chaque déverrouillage du téléphone : les capacités dépendent du navigateur et du système d'exploitation.

# 9. PARTAGE

Prévoir :

- Partage WhatsApp.
- Partage via le menu natif du téléphone.
- Copie du lien.
- Copie du message d'invitation.
- Aperçu de partage avec titre, description et image de couverture.

La page publique doit rester rapide et accessible.

# 10. ARCHITECTURE TECHNIQUE

Technologies proposées :

- React.
- TypeScript.
- Vite.
- CSS moderne ou Tailwind CSS.
- PWA avec manifest et Service Worker.
- IndexedDB pour les données locales.
- Backend et stockage distant avec solution gratuite ou open source.
- PostgreSQL pour les données structurées si un backend est nécessaire.

Séparer clairement :

- Interface utilisateur.
- Logique métier.
- Gestion des événements.
- Gestion des langues.
- Gestion des photographies.
- Authentification et autorisations.
- Stockage.
- Notifications.

Le stockage des photos doit être privé par défaut et sécurisé par des règles d'accès.

Ne pas rendre les photos personnelles accessibles à travers un dépôt GitHub public.

# 11. PERFORMANCE ET SÉCURITÉ

- Chargement rapide sur réseau mobile.
- Compression des images.
- Miniatures adaptées aux écrans.
- Lazy loading.
- Protection contre les accès non autorisés.
- Validation des fichiers importés.
- Limitation des tailles de fichiers selon les capacités du stockage.
- Sauvegarde et restauration.
- Gestion des erreurs réseau.
- Protection des liens de partage par des jetons révocables.

Prévoir une architecture évolutive, sans dépendance obligatoire à un service payant.

# 12. ÉCRANS À DÉVELOPPER

1. Page d'accueil publique.
2. Création d'un événement.
3. Compte à rebours.
4. Galerie de souvenirs.
5. Visualisation d'un souvenir.
6. Paramètres de l'événement.
7. Gestion du partage.
8. Gestion des notifications.
9. Sélecteur de langue.
10. Mode anniversaire.
11. Installation de l'application.
12. Page de gestion du compte.

# 13. EXPÉRIENCE DE DÉMONSTRATION

Créer un premier événement de démonstration :

- **Nom :** Bienvenu KALENGA KAMOY
- **Date :** 4 janvier
- **Langue :** Français
- **Thème :** Midnight Blue × Titanium Silver
- **Couverture :** Design officiel SIKU LAKO.

Utiliser des données de démonstration clairement identifiées. Ne jamais publier les photographies personnelles de démonstration sans autorisation.

# 14. LIVRABLES ATTENDUS

- Application complète et fonctionnelle.
- Code source organisé.
- Interface responsive.
- PWA installable.
- Module de souvenirs opérationnel.
- Système de partage sécurisé.
- Trois langues fonctionnelles.
- Gestion du renouvellement annuel.
- Documentation technique.
- README complet.
- Instructions d'installation et de déploiement.
- Tests des principales fonctionnalités.

# 15. MÉTHODE DE TRAVAIL

Ne pas livrer uniquement une maquette ou une page statique.

Développer une application réellement fonctionnelle, avec des données persistantes et des fonctionnalités testables.

Ne pas inventer de fonctionnalités terminées.

Vérifier chaque module avant de le déclarer opérationnel.

Privilégier les solutions gratuites, open source et compatibles avec un hébergement à faible coût.

---

## OBJECTIF FINAL

Créer une application élégante, simple, internationale et accessible qui transforme chaque anniversaire en un moment personnel à partager.

**SIKU LAKO — Your day. Your moment.**
