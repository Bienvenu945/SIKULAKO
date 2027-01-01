import type {Language, MemoryCategory, PresetThemeId} from '../types/siku';

export interface LanguageMeta {
  code: Language;
  label: string;
  nativeName: string;
  locale: string;
  regionHint: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: 'fr',
    label: 'FR',
    nativeName: 'Français',
    locale: 'fr-FR',
    regionHint: 'Langue initiale',
  },
  {
    code: 'en',
    label: 'EN',
    nativeName: 'English',
    locale: 'en-US',
    regionHint: 'International',
  },
  {
    code: 'sw',
    label: 'SW',
    nativeName: 'Kiswahili',
    locale: 'sw-CD',
    regionHint: 'Swahili',
  },
];

export interface TranslationDict {
  brand: {
    name: string;
    tagline: string;
    officialCoverLabel: string;
    officialCoverSubtitle: string;
  };
  nav: {
    home: string;
    countdown: string;
    memories: string;
    share: string;
    settings: string;
    about: string;
    more: string;
    newEvent: string;
    account: string;
    notifications: string;
  };
  common: {
    save: string;
    saving: string;
    saved: string;
    cancel: string;
    delete: string;
    edit: string;
    close: string;
    back: string;
    next: string;
    previous: string;
    confirm: string;
    reset: string;
    download: string;
    upload: string;
    copy: string;
    copied: string;
    loading: string;
    demoLabel: string;
    optional: string;
    enabled: string;
    disabled: string;
    offlineBanner: string;
    guestModeBanner: string;
    exitGuestPreview: string;
    all: string;
    year: string;
    yearsOld: string;
    searchPlaceholder: string;
    noResults: string;
    moveUp: string;
    moveDown: string;
  };
  home: {
    kicker: string;
    heroHeadline: string;
    heroLead: string;
    ctaPrimary: string;
    ctaSecondary: string;
    ctaGuestPreview: string;
    statCountdownLabel: string;
    statMemoriesLabel: string;
    statLanguagesLabel: string;
    statShareLabel: string;
    statDaysValue: string;
    howTitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    languagePrompt: string;
    activeEventHeading: string;
    openCountdown: string;
  };
  countdown: {
    heading: string;
    untilNext: string;
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
    nextDateLabel: string;
    timezoneLabel: string;
    turningAgeLabel: string;
    leapYearNote: string;
    personalMessageTitle: string;
    previewBirthdayBtn: string;
    exitBirthdayPreviewBtn: string;
    goToMemories: string;
    goToShare: string;
    editEvent: string;
    annualRenewalNote: string;
    demoBadgeNote: string;
    birthday: {
      itsToday: string;
      happyBirthday: string;
      wishLine: string;
      viewMemories: string;
      scheduleNextYear: string;
      nextYearScheduled: string;
      previewNotice: string;
      replayConfetti: string;
    };
  };
  memories: {
    title: string;
    subtitle: string;
    importPhotos: string;
    importHint: string;
    importing: string;
    importSuccess: string;
    importError: string;
    invalidFileType: string;
    fileTooLarge: string;
    slideshow: string;
    stopSlideshow: string;
    gridView: string;
    emptyTitle: string;
    emptyDesc: string;
    demoNotice: string;
    photoCount: string;
    categories: Record<MemoryCategory, string>;
    fields: {
      title: string;
      description: string;
      date: string;
      category: string;
      allowShare: string;
      allowDownload: string;
    };
    editModalTitle: string;
    deleteConfirmTitle: string;
    deleteConfirmDesc: string;
    lightboxCaptionHint: string;
    downloadDisabled: string;
    sharedOnlyVisible: string;
    sharedFlag: string;
    privateFlag: string;
    downloadAllowed: string;
    viewOnlyFlag: string;
  };
  share: {
    title: string;
    subtitle: string;
    linkLabel: string;
    copyLink: string;
    copyMessage: string;
    whatsappBtn: string;
    nativeShareBtn: string;
    openPreviewBtn: string;
    invitationLabel: string;
    invitationTemplate: string;
    controlsTitle: string;
    enableSharing: string;
    enableSharingDesc: string;
    viewOnly: string;
    viewOnlyDesc: string;
    allowDownload: string;
    allowDownloadDesc: string;
    revokeTitle: string;
    revokeDesc: string;
    revokeBtn: string;
    revokedSuccess: string;
    revokedCount: string;
    privacyNote: string;
    previewCardTitle: string;
    revokedScreenTitle: string;
    revokedScreenDesc: string;
    nativeShareUnsupported: string;
  };
  create: {
    title: string;
    editTitle: string;
    subtitle: string;
    fullName: string;
    fullNamePlaceholder: string;
    eventTitle: string;
    eventTitlePlaceholder: string;
    day: string;
    month: string;
    birthYear: string;
    birthYearPlaceholder: string;
    personalMessage: string;
    personalMessagePlaceholder: string;
    language: string;
    timezone: string;
    profilePhoto: string;
    uploadProfilePhoto: string;
    removePhoto: string;
    coverSection: string;
    officialCoverOption: string;
    officialCoverDesc: string;
    customCoverOption: string;
    customCoverDesc: string;
    uploadCustomCover: string;
    slugPreview: string;
    submitCreate: string;
    submitSave: string;
    validationNameRequired: string;
    validationDateInvalid: string;
    setAsActive: string;
    deleteEvent: string;
    deleteEventConfirm: string;
    cannotDeleteLastEvent: string;
  };
  settings: {
    title: string;
    subtitle: string;
    languageSection: string;
    languageDesc: string;
    eventSection: string;
    eventDesc: string;
    openEditor: string;
    notificationsSection: string;
    notificationsDesc: string;
    openNotifications: string;
    accountSection: string;
    accountDesc: string;
    openAccount: string;
    pwaSection: string;
    pwaDesc: string;
  };
  notifications: {
    title: string;
    subtitle: string;
    permissionLabel: string;
    permissionGranted: string;
    permissionDenied: string;
    permissionDefault: string;
    permissionUnsupported: string;
    requestPermissionBtn: string;
    testNotificationBtn: string;
    testSent: string;
    enableReminders: string;
    scheduleTitle: string;
    days7: string;
    days3: string;
    days1: string;
    dayOf: string;
    honestNoteTitle: string;
    honestNoteDesc: string;
    notificationTitle: string;
    notificationBodyToday: string;
    notificationBodyDays: string;
  };
  account: {
    title: string;
    subtitle: string;
    profileSection: string;
    displayName: string;
    email: string;
    city: string;
    eventsSection: string;
    activeBadge: string;
    switchEvent: string;
    storageSection: string;
    storageUsed: string;
    storageEventsCount: string;
    storageMemoriesCount: string;
    backupSection: string;
    exportBackup: string;
    importBackup: string;
    backupExported: string;
    backupRestored: string;
    backupError: string;
    resetDemoBtn: string;
    resetDemoConfirm: string;
    privacyLocalNote: string;
  };
  pwa: {
    installBtn: string;
    installShort: string;
    installedLabel: string;
    iosBtn: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    iosStep3: string;
    desktopGuideTitle: string;
    desktopGuideDesc: string;
    alreadyStandalone: string;
    benefitOffline: string;
    benefitFast: string;
    benefitHomeScreen: string;
  };
  about: {
    title: string;
    subtitle: string;
    creatorLabel: string;
    creatorName: string;
    contactLabel: string;
    creatorEmail: string;
    sendEmail: string;
    missionTitle: string;
    missionBody: string;
    paletteTitle: string;
    languagesTitle: string;
    versionLabel: string;
    techTitle: string;
    techItems: string[];
    privacyTitle: string;
    privacyBody: string;
    footerCredit: string;
  };
  months: string[];
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  fr: {
    brand: {
      name: 'SIKU LAKO',
      tagline: 'Your day. Your moment.',
      officialCoverLabel: 'Édition officielle SIKU LAKO',
      officialCoverSubtitle: 'Midnight Blue × Titanium Silver',
    },
    nav: {
      home: 'Accueil',
      countdown: 'Rebours',
      memories: 'Souvenirs',
      share: 'Partage',
      settings: 'Réglages',
      about: 'À propos',
      more: 'Plus',
      newEvent: 'Nouvel événement',
      account: 'Compte',
      notifications: 'Rappels',
    },
    common: {
      save: 'Enregistrer',
      saving: 'Enregistrement…',
      saved: 'Enregistré',
      cancel: 'Annuler',
      delete: 'Supprimer',
      edit: 'Modifier',
      close: 'Fermer',
      back: 'Retour',
      next: 'Suivant',
      previous: 'Précédent',
      confirm: 'Confirmer',
      reset: 'Réinitialiser',
      download: 'Télécharger',
      upload: 'Importer',
      copy: 'Copier',
      copied: 'Copié',
      loading: 'Chargement…',
      demoLabel: 'Démonstration',
      optional: 'Facultatif',
      enabled: 'Activé',
      disabled: 'Désactivé',
      offlineBanner: 'Mode hors ligne — Données enregistrées disponibles.',
      guestModeBanner: 'Aperçu du lien partagé — Consultation seule des éléments autorisés.',
      exitGuestPreview: 'Revenir à mon espace',
      all: 'Tout',
      year: 'an',
      yearsOld: 'ans',
      searchPlaceholder: 'Rechercher un souvenir…',
      noResults: 'Aucun souvenir ne correspond à ce filtre.',
      moveUp: 'Monter',
      moveDown: 'Descendre',
    },
    home: {
      kicker: 'Célébration personnelle',
      heroHeadline: 'Transformez chaque anniversaire en un moment mémorable.',
      heroLead:
        'Créez un compte à rebours élégant en temps réel, rassemblez vos souvenirs photographiques et partagez un lien personnel sécurisé avec vos proches.',
      ctaPrimary: 'Ouvrir le compte à rebours',
      ctaSecondary: 'Créer un événement',
      ctaGuestPreview: 'Voir l’aperçu partagé',
      statCountdownLabel: 'Prochaine échéance',
      statMemoriesLabel: 'Souvenirs conservés',
      statLanguagesLabel: 'Langues disponibles',
      statShareLabel: 'Confidentialité',
      statDaysValue: 'j restants',
      howTitle: 'Une expérience pensée pour durer',
      step1Title: '01. Personnalisez votre date',
      step1Desc:
        'Renseignez le nom, la date, le fuseau horaire et un message personnel. Le renouvellement annuel est automatique, même les années bissextiles.',
      step2Title: '02. Archivez vos souvenirs',
      step2Desc:
        'Importez plusieurs photos JPG, PNG ou WebP avec compression automatique, légendes, catégories et diaporama plein écran.',
      step3Title: '03. Partagez en toute maîtrise',
      step3Desc:
        'Envoyez votre lien sur WhatsApp ou par le menu natif. Révoquez le lien, limitez le téléchargement et masquez vos données privées à tout moment.',
      languagePrompt: 'Choisir la langue',
      activeEventHeading: 'Événement actif',
      openCountdown: 'Consulter le compteur',
    },
    countdown: {
      heading: 'Compte à rebours',
      untilNext: 'Temps restant avant le grand jour',
      days: 'Jours',
      hours: 'Heures',
      minutes: 'Minutes',
      seconds: 'Secondes',
      nextDateLabel: 'Prochaine date',
      timezoneLabel: 'Fuseau horaire',
      turningAgeLabel: 'Nouvel âge',
      leapYearNote: 'Date du 29 février ajustée au 28 février pour les années non bissextiles.',
      personalMessageTitle: 'Message personnel',
      previewBirthdayBtn: 'Aperçu mode anniversaire',
      exitBirthdayPreviewBtn: 'Quitter l’aperçu',
      goToMemories: 'Voir mes souvenirs',
      goToShare: 'Partager cet espace',
      editEvent: 'Modifier l’événement',
      annualRenewalNote: 'Renouvellement annuel automatique activé.',
      demoBadgeNote: 'Événement de démonstration clairement identifié.',
      birthday: {
        itsToday: 'C’est aujourd’hui !',
        happyBirthday: 'Joyeux anniversaire !',
        wishLine: 'Que cette nouvelle année apporte lumière, sérénité et de précieux instants à partager.',
        viewMemories: 'Découvrir les souvenirs',
        scheduleNextYear: 'Programmer l’année prochaine',
        nextYearScheduled: 'Rendez-vous programmé pour l’édition',
        previewNotice: 'Mode aperçu activé — Voici ce que vos proches verront le jour J.',
        replayConfetti: 'Relancer les confettis',
      },
    },
    memories: {
      title: 'Mes souvenirs',
      subtitle: 'Une galerie privée conservée localement, séparée des ressources de l’application.',
      importPhotos: 'Ajouter des photos',
      importHint: 'Formats acceptés : JPG, JPEG, PNG, WebP (conversion automatique si nécessaire).',
      importing: 'Traitement et compression des images…',
      importSuccess: 'photo(s) ajoutée(s) avec succès.',
      importError: 'Impossible d’importer cette image.',
      invalidFileType: 'Format non pris en charge. Veuillez choisir une image valide.',
      fileTooLarge: 'Fichier trop volumineux (limite 20 Mo par image avant compression).',
      slideshow: 'Diaporama',
      stopSlideshow: 'Arrêter',
      gridView: 'Grille',
      emptyTitle: 'Aucun souvenir pour le moment',
      emptyDesc:
        'Importez vos photographies depuis votre téléphone ou ordinateur pour construire votre galerie personnelle.',
      demoNotice:
        'Les cartes ci-dessous sont des visuels de démonstration sans photo personnelle. Ajoutez vos propres souvenirs ou supprimez-les librement.',
      photoCount: 'souvenir(s)',
      categories: {
        celebration: 'Célébration',
        family: 'Famille',
        friends: 'Proches',
        milestone: 'Étape clé',
        travel: 'Voyage',
        other: 'Autre',
      },
      fields: {
        title: 'Titre',
        description: 'Description',
        date: 'Date',
        category: 'Catégorie',
        allowShare: 'Autoriser dans le lien partagé',
        allowDownload: 'Autoriser le téléchargement',
      },
      editModalTitle: 'Modifier le souvenir',
      deleteConfirmTitle: 'Supprimer ce souvenir ?',
      deleteConfirmDesc: 'Cette action retirera définitivement cette photographie de votre espace local.',
      lightboxCaptionHint: 'Utilisez les flèches pour naviguer ou Échap pour fermer.',
      downloadDisabled: 'Téléchargement désactivé par le propriétaire.',
      sharedOnlyVisible: 'Seuls les souvenirs autorisés par le propriétaire s’affichent ici.',
      sharedFlag: 'Partage autorisé',
      privateFlag: 'Privé',
      downloadAllowed: 'Téléchargement libre',
      viewOnlyFlag: 'Consultation seule',
    },
    share: {
      title: 'Partage sécurisé',
      subtitle: 'Maîtrisez précisément ce que vos proches peuvent consulter depuis votre lien personnel.',
      linkLabel: 'Lien personnel partageable',
      copyLink: 'Copier le lien',
      copyMessage: 'Copier l’invitation',
      whatsappBtn: 'Partager sur WhatsApp',
      nativeShareBtn: 'Partager (menu natif)',
      openPreviewBtn: 'Tester le lien',
      invitationLabel: 'Message d’invitation',
      invitationTemplate:
        'Bonjour ! Rejoins le compte à rebours et les souvenirs de {name} sur SIKU LAKO ({date}). Ouvre ce lien : {url}',
      controlsTitle: 'Autorisations et confidentialité',
      enableSharing: 'Activer le partage par lien',
      enableSharingDesc: 'Désactiver coupe immédiatement l’accès public à cet événement.',
      viewOnly: 'Mode consultation uniquement',
      viewOnlyDesc: 'Les visiteurs voient le compte à rebours et les souvenirs sans pouvoir les modifier.',
      allowDownload: 'Autoriser le téléchargement',
      allowDownloadDesc: 'S’applique globalement aux souvenirs marqués comme téléchargeables.',
      revokeTitle: 'Révocation du jeton de partage',
      revokeDesc:
        'Génère un nouveau jeton sécurisé et invalide immédiatement tous les liens partagés précédemment.',
      revokeBtn: 'Révoquer le lien actuel',
      revokedSuccess: 'Ancien lien révoqué. Un nouveau lien sécurisé a été généré.',
      revokedCount: 'lien(s) révoqué(s)',
      privacyNote:
        'Les galeries personnelles ne sont jamais indexées par les moteurs de recherche (noindex) et vos informations de compte restent privées.',
      previewCardTitle: 'Aperçu de partage',
      revokedScreenTitle: 'Lien expiré ou révoqué',
      revokedScreenDesc:
        'Le propriétaire de cet événement a désactivé ou renouvelé son lien de partage sécurisé. Demandez-lui le nouveau lien.',
      nativeShareUnsupported: 'Le menu natif n’est pas disponible sur ce navigateur. Lien copié.',
    },
    create: {
      title: 'Créer un événement',
      editTitle: 'Modifier l’événement',
      subtitle: 'Configurez les informations essentielles de votre célébration personnelle.',
      fullName: 'Nom et prénom',
      fullNamePlaceholder: 'Ex. Bienvenu KALENGA KAMOY',
      eventTitle: 'Intitulé de la célébration',
      eventTitlePlaceholder: 'Ex. Anniversaire',
      day: 'Jour',
      month: 'Mois',
      birthYear: 'Année de naissance',
      birthYearPlaceholder: 'Ex. 1998 (facultatif)',
      personalMessage: 'Message personnel',
      personalMessagePlaceholder: 'Un mot pour vous et vos proches…',
      language: 'Langue préférée',
      timezone: 'Fuseau horaire',
      profilePhoto: 'Photo de profil',
      uploadProfilePhoto: 'Choisir une photo',
      removePhoto: 'Retirer',
      coverSection: 'Couverture de l’événement',
      officialCoverOption: 'Design officiel SIKU LAKO',
      officialCoverDesc: 'Graphisme géométrique Midnight Blue × Titanium Silver (recommandé).',
      customCoverOption: 'Couverture personnalisée',
      customCoverDesc: 'Utilisez une image personnelle pour habiller l’en-tête.',
      uploadCustomCover: 'Importer une couverture',
      slugPreview: 'Identifiant du lien',
      submitCreate: 'Créer mon espace',
      submitSave: 'Mettre à jour',
      validationNameRequired: 'Veuillez renseigner le nom et prénom.',
      validationDateInvalid: 'Cette date n’existe pas dans le calendrier sélectionné.',
      setAsActive: 'Afficher cet événement immédiatement',
      deleteEvent: 'Supprimer cet événement',
      deleteEventConfirm: 'Supprimer définitivement cet événement et ses souvenirs associés ?',
      cannotDeleteLastEvent: 'Vous devez conserver au moins un événement.',
    },
    settings: {
      title: 'Réglages & Espace',
      subtitle: 'Langue, installation, rappels et gestion de votre espace personnel.',
      languageSection: 'Langue de l’application',
      languageDesc: 'Changez la langue à tout moment entre le français, l’anglais et le swahili.',
      eventSection: 'Paramètres de l’événement',
      eventDesc: 'Modifiez le nom, la date, le fuseau horaire, le message ou la couverture.',
      openEditor: 'Modifier l’événement actif',
      notificationsSection: 'Notifications et rappels',
      notificationsDesc: 'Configurez vos alertes 7 jours, 3 jours, 1 jour avant et le jour J.',
      openNotifications: 'Gérer les rappels',
      accountSection: 'Compte et sauvegarde',
      accountDesc: 'Gérez vos événements, votre stockage local et exportez une sauvegarde.',
      openAccount: 'Ouvrir mon compte',
      pwaSection: 'Installation sur l’écran d’accueil',
      pwaDesc: 'Installez SIKU LAKO comme une application rapide accessible même hors ligne.',
    },
    notifications: {
      title: 'Rappels & Notifications',
      subtitle: 'Restez averti avant le grand jour grâce aux notifications du navigateur.',
      permissionLabel: 'Autorisation navigateur',
      permissionGranted: 'Autorisée',
      permissionDenied: 'Refusée dans le navigateur',
      permissionDefault: 'En attente de votre accord',
      permissionUnsupported: 'Non prise en charge sur ce navigateur',
      requestPermissionBtn: 'Autoriser les notifications',
      testNotificationBtn: 'Envoyer une notification test',
      testSent: 'Notification de test déclenchée.',
      enableReminders: 'Activer les rappels pour cet événement',
      scheduleTitle: 'Moments de rappel',
      days7: '7 jours avant',
      days3: '3 jours avant',
      days1: '1 jour avant',
      dayOf: 'Le jour de l’anniversaire',
      honestNoteTitle: 'Compatibilité & transparence',
      honestNoteDesc:
        'Les notifications persistantes via Service Worker dépendent du navigateur et du système d’exploitation. La mise à jour d’un badge à chaque déverrouillage n’est jamais garantie sur mobile.',
      notificationTitle: 'SIKU LAKO — Rappel d’anniversaire',
      notificationBodyToday: 'C’est aujourd’hui ! Joyeux anniversaire à {name}.',
      notificationBodyDays: 'Plus que {days} jour(s) avant la célébration de {name}.',
    },
    account: {
      title: 'Gestion du compte',
      subtitle: 'Espace local privé sans dépendance obligatoire à un service payant.',
      profileSection: 'Profil propriétaire',
      displayName: 'Nom affiché',
      email: 'Adresse e-mail privée',
      city: 'Ville / Région',
      eventsSection: 'Mes événements enregistrés',
      activeBadge: 'Actif',
      switchEvent: 'Sélectionner',
      storageSection: 'Stockage local (IndexedDB)',
      storageUsed: 'Espace estimé utilisé',
      storageEventsCount: 'Événements',
      storageMemoriesCount: 'Souvenirs stockés',
      backupSection: 'Sauvegarde & restauration',
      exportBackup: 'Exporter la sauvegarde (JSON)',
      importBackup: 'Restaurer une sauvegarde',
      backupExported: 'Sauvegarde téléchargée avec succès.',
      backupRestored: 'Sauvegarde restaurée. Rechargement des données…',
      backupError: 'Fichier de sauvegarde invalide.',
      resetDemoBtn: 'Restaurer la démonstration',
      resetDemoConfirm: 'Réinitialiser l’événement de démonstration initial (Bienvenu KALENGA KAMOY) ?',
      privacyLocalNote:
        'Vos photos et votre adresse e-mail restent stockées localement sur cet appareil et ne sont jamais exposées sur un dépôt public.',
    },
    pwa: {
      installBtn: 'Installer SIKU LAKO',
      installShort: 'Installer',
      installedLabel: 'Application installée',
      iosBtn: 'Installer sur iOS',
      iosTitle: 'Ajouter sur l’écran d’accueil (iPhone / iPad)',
      iosStep1: 'Appuyez sur l’icône Partager dans la barre de Safari.',
      iosStep2: 'Faites défiler puis sélectionnez « Sur l’écran d’accueil ».',
      iosStep3: 'Validez avec « Ajouter » en haut à droite.',
      desktopGuideTitle: 'Installation sur cet appareil',
      desktopGuideDesc:
        'Ouvrez le menu de votre navigateur (icône d’installation dans la barre d’adresse ou menu ⋮) et choisissez « Installer SIKU LAKO » ou « Ajouter à l’écran d’accueil ».',
      alreadyStandalone: 'SIKU LAKO fonctionne déjà en mode application installée.',
      benefitOffline: 'Accès hors ligne aux données déjà chargées',
      benefitFast: 'Ouverture immédiate sans magasin d’applications',
      benefitHomeScreen: 'Icône Midnight Blue sur votre écran d’accueil',
    },
    about: {
      title: 'À propos de SIKU LAKO',
      subtitle: 'Your day. Your moment.',
      creatorLabel: 'Créateur & Direction',
      creatorName: 'KALENGA Bienvenu',
      contactLabel: 'Contact e-mail',
      creatorEmail: 'bienvenukalenga07@gmail.com',
      sendEmail: 'Envoyer un e-mail',
      missionTitle: 'La vision',
      missionBody:
        'SIKU LAKO a été conçu pour transformer un simple rappel d’anniversaire en une expérience personnelle, esthétique et mémorable, accessible depuis un simple lien et installable sur smartphone ou ordinateur.',
      paletteTitle: 'Identité visuelle officielle',
      languagesTitle: 'Langues prises en charge',
      versionLabel: 'Version 1.0',
      techTitle: 'Architecture ouverte et sobre',
      techItems: [
        'Application web progressive (PWA) installable avec mode hors ligne',
        'Stockage local persistant IndexedDB distinct des ressources de l’application',
        'Compression d’images et génération de miniatures côté client',
        'Partage sécurisé par jetons révocables et balisage noindex',
      ],
      privacyTitle: 'Engagement confidentialité',
      privacyBody:
        'Aucune photographie personnelle n’est publiée sans autorisation. Les galeries ne sont pas indexées publiquement et les liens de partage peuvent être révoqués à tout instant.',
      footerCredit: 'Par KALENGA Bienvenu · bienvenukalenga07@gmail.com',
    },
    months: [
      'Janvier',
      'Février',
      'Mars',
      'Avril',
      'Mai',
      'Juin',
      'Juillet',
      'Août',
      'Septembre',
      'Octobre',
      'Novembre',
      'Décembre',
    ],
  },
  en: {
    brand: {
      name: 'SIKU LAKO',
      tagline: 'Your day. Your moment.',
      officialCoverLabel: 'Official SIKU LAKO Edition',
      officialCoverSubtitle: 'Midnight Blue × Titanium Silver',
    },
    nav: {
      home: 'Home',
      countdown: 'Countdown',
      memories: 'Memories',
      share: 'Share',
      settings: 'Settings',
      about: 'About',
      more: 'More',
      newEvent: 'New Event',
      account: 'Account',
      notifications: 'Reminders',
    },
    common: {
      save: 'Save',
      saving: 'Saving…',
      saved: 'Saved',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      close: 'Close',
      back: 'Back',
      next: 'Next',
      previous: 'Previous',
      confirm: 'Confirm',
      reset: 'Reset',
      download: 'Download',
      upload: 'Import',
      copy: 'Copy',
      copied: 'Copied',
      loading: 'Loading…',
      demoLabel: 'Demo',
      optional: 'Optional',
      enabled: 'Enabled',
      disabled: 'Disabled',
      offlineBanner: 'Offline mode — Saved data remains available.',
      guestModeBanner: 'Shared link preview — View-only access to authorized items.',
      exitGuestPreview: 'Return to my workspace',
      all: 'All',
      year: 'yr',
      yearsOld: 'years old',
      searchPlaceholder: 'Search memories…',
      noResults: 'No memories match this filter.',
      moveUp: 'Move up',
      moveDown: 'Move down',
    },
    home: {
      kicker: 'Personal celebration',
      heroHeadline: 'Turn every birthday into a moment worth keeping.',
      heroLead:
        'Create a live countdown in seconds, curate your favorite memories, and share a private link with the people who matter most.',
      ctaPrimary: 'Open countdown',
      ctaSecondary: 'Create an event',
      ctaGuestPreview: 'Preview shared link',
      statCountdownLabel: 'Next celebration',
      statMemoriesLabel: 'Saved memories',
      statLanguagesLabel: 'Languages',
      statShareLabel: 'Privacy',
      statDaysValue: 'd left',
      howTitle: 'Built to celebrate year after year',
      step1Title: '01. Set your date',
      step1Desc:
        'Add a name, date, timezone, and personal message. Annual renewal runs automatically, including leap-year dates.',
      step2Title: '02. Keep your memories',
      step2Desc:
        'Import multiple JPG, PNG, or WebP photos with automatic compression, captions, categories, and fullscreen slideshow.',
      step3Title: '03. Share on your terms',
      step3Desc:
        'Send your link on WhatsApp or via your native share sheet. Revoke access or toggle downloads whenever you wish.',
      languagePrompt: 'Choose language',
      activeEventHeading: 'Active event',
      openCountdown: 'Open countdown',
    },
    countdown: {
      heading: 'Countdown',
      untilNext: 'Time remaining until the big day',
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
      nextDateLabel: 'Next date',
      timezoneLabel: 'Timezone',
      turningAgeLabel: 'Turning',
      leapYearNote: 'February 29 is celebrated on February 28 during non-leap years.',
      personalMessageTitle: 'Personal message',
      previewBirthdayBtn: 'Preview birthday mode',
      exitBirthdayPreviewBtn: 'Exit preview',
      goToMemories: 'Browse memories',
      goToShare: 'Share this space',
      editEvent: 'Edit event',
      annualRenewalNote: 'Automatic annual renewal enabled.',
      demoBadgeNote: 'Clearly labeled demonstration event.',
      birthday: {
        itsToday: 'It is today!',
        happyBirthday: 'Happy Birthday!',
        wishLine: 'Wishing you a calm, luminous year filled with meaningful moments to share.',
        viewMemories: 'Explore memories',
        scheduleNextYear: 'Schedule next year',
        nextYearScheduled: 'Next celebration set for',
        previewNotice: 'Preview mode active — This is what guests will see on the celebration day.',
        replayConfetti: 'Replay confetti',
      },
    },
    memories: {
      title: 'My Memories',
      subtitle: 'A private gallery stored separately from the application assets.',
      importPhotos: 'Add photos',
      importHint: 'Accepted formats: JPG, JPEG, PNG, WebP (automatic conversion when needed).',
      importing: 'Processing and compressing images…',
      importSuccess: 'photo(s) added successfully.',
      importError: 'Could not import this image.',
      invalidFileType: 'Unsupported file format. Please choose a valid image.',
      fileTooLarge: 'File too large (20 MB max per image before compression).',
      slideshow: 'Slideshow',
      stopSlideshow: 'Stop',
      gridView: 'Grid',
      emptyTitle: 'No memories yet',
      emptyDesc: 'Import photographs from your phone or computer to build your personal gallery.',
      demoNotice:
        'The cards below are demonstration artwork with no personal photos. Add your own memories or delete them anytime.',
      photoCount: 'memory(ies)',
      categories: {
        celebration: 'Celebration',
        family: 'Family',
        friends: 'Friends',
        milestone: 'Milestone',
        travel: 'Travel',
        other: 'Other',
      },
      fields: {
        title: 'Title',
        description: 'Description',
        date: 'Date',
        category: 'Category',
        allowShare: 'Include in shared link',
        allowDownload: 'Allow download',
      },
      editModalTitle: 'Edit memory',
      deleteConfirmTitle: 'Delete this memory?',
      deleteConfirmDesc: 'This will permanently remove this photo from your local storage.',
      lightboxCaptionHint: 'Use arrow keys to navigate or Escape to close.',
      downloadDisabled: 'Download disabled by the owner.',
      sharedOnlyVisible: 'Only memories approved by the owner appear here.',
      sharedFlag: 'Shared',
      privateFlag: 'Private',
      downloadAllowed: 'Download allowed',
      viewOnlyFlag: 'View only',
    },
    share: {
      title: 'Secure Sharing',
      subtitle: 'Control exactly what guests can see through your personal link.',
      linkLabel: 'Shareable personal link',
      copyLink: 'Copy link',
      copyMessage: 'Copy invitation',
      whatsappBtn: 'Share on WhatsApp',
      nativeShareBtn: 'Share (native menu)',
      openPreviewBtn: 'Test link',
      invitationLabel: 'Invitation message',
      invitationTemplate:
        'Hello! Join the countdown and memories for {name} on SIKU LAKO ({date}). Open this link: {url}',
      controlsTitle: 'Permissions & privacy',
      enableSharing: 'Enable link sharing',
      enableSharingDesc: 'Turning this off immediately blocks public access to this event.',
      viewOnly: 'View-only mode',
      viewOnlyDesc: 'Guests can view the countdown and memories without making changes.',
      allowDownload: 'Allow downloads',
      allowDownloadDesc: 'Applies globally to memories marked as downloadable.',
      revokeTitle: 'Revoke share token',
      revokeDesc: 'Generates a new secure token and immediately invalidates all previously shared links.',
      revokeBtn: 'Revoke current link',
      revokedSuccess: 'Previous link revoked. A fresh secure link is ready.',
      revokedCount: 'revoked link(s)',
      privacyNote:
        'Personal galleries are never indexed by search engines (noindex) and your account details remain private.',
      previewCardTitle: 'Share preview',
      revokedScreenTitle: 'Link expired or revoked',
      revokedScreenDesc:
        'The owner of this event disabled or rotated their secure sharing link. Ask them for the updated link.',
      nativeShareUnsupported: 'Native share menu unavailable on this browser. Link copied.',
    },
    create: {
      title: 'Create an Event',
      editTitle: 'Edit Event',
      subtitle: 'Configure the essential details for your personal celebration.',
      fullName: 'Full name',
      fullNamePlaceholder: 'e.g. Bienvenu KALENGA KAMOY',
      eventTitle: 'Celebration title',
      eventTitlePlaceholder: 'e.g. Birthday',
      day: 'Day',
      month: 'Month',
      birthYear: 'Birth year',
      birthYearPlaceholder: 'e.g. 1998 (optional)',
      personalMessage: 'Personal message',
      personalMessagePlaceholder: 'A note for yourself and loved ones…',
      language: 'Preferred language',
      timezone: 'Timezone',
      profilePhoto: 'Profile photo',
      uploadProfilePhoto: 'Choose photo',
      removePhoto: 'Remove',
      coverSection: 'Event cover',
      officialCoverOption: 'Official SIKU LAKO design',
      officialCoverDesc: 'Geometric Midnight Blue × Titanium Silver artwork (recommended).',
      customCoverOption: 'Custom cover',
      customCoverDesc: 'Upload a personal banner image for the header.',
      uploadCustomCover: 'Upload cover',
      slugPreview: 'Link identifier',
      submitCreate: 'Create space',
      submitSave: 'Save changes',
      validationNameRequired: 'Please enter a full name.',
      validationDateInvalid: 'This date does not exist in the selected month.',
      setAsActive: 'Open this event immediately',
      deleteEvent: 'Delete event',
      deleteEventConfirm: 'Permanently delete this event and all associated memories?',
      cannotDeleteLastEvent: 'You must keep at least one event.',
    },
    settings: {
      title: 'Settings & Workspace',
      subtitle: 'Language, installation, reminders, and personal storage controls.',
      languageSection: 'Application language',
      languageDesc: 'Switch language at any time across French, English, and Swahili.',
      eventSection: 'Event settings',
      eventDesc: 'Update name, date, timezone, personal message, or cover art.',
      openEditor: 'Edit active event',
      notificationsSection: 'Notifications & reminders',
      notificationsDesc: 'Configure alerts 7 days, 3 days, 1 day before, and on the day itself.',
      openNotifications: 'Manage reminders',
      accountSection: 'Account & backup',
      accountDesc: 'Manage multiple events, local storage quota, and JSON backup/restore.',
      openAccount: 'Open account',
      pwaSection: 'Install on home screen',
      pwaDesc: 'Install SIKU LAKO as a fast, offline-capable app without an app store.',
    },
    notifications: {
      title: 'Reminders & Notifications',
      subtitle: 'Get timely alerts before the celebration using browser notifications.',
      permissionLabel: 'Browser permission',
      permissionGranted: 'Granted',
      permissionDenied: 'Blocked in browser',
      permissionDefault: 'Awaiting your permission',
      permissionUnsupported: 'Not supported in this browser',
      requestPermissionBtn: 'Allow notifications',
      testNotificationBtn: 'Send test notification',
      testSent: 'Test notification triggered.',
      enableReminders: 'Enable reminders for this event',
      scheduleTitle: 'Reminder schedule',
      days7: '7 days before',
      days3: '3 days before',
      days1: '1 day before',
      dayOf: 'On the birthday',
      honestNoteTitle: 'Platform note',
      honestNoteDesc:
        'Persistent notifications via Service Worker depend on your browser and operating system. Updating an app badge on every phone unlock is never guaranteed.',
      notificationTitle: 'SIKU LAKO — Celebration Reminder',
      notificationBodyToday: 'It is today! Happy Birthday to {name}.',
      notificationBodyDays: 'Only {days} day(s) until {name}’s celebration.',
    },
    account: {
      title: 'Account Management',
      subtitle: 'Private local workspace with no mandatory paid backend.',
      profileSection: 'Owner profile',
      displayName: 'Display name',
      email: 'Private email address',
      city: 'City / Region',
      eventsSection: 'Saved events',
      activeBadge: 'Active',
      switchEvent: 'Select',
      storageSection: 'Local storage (IndexedDB)',
      storageUsed: 'Estimated space used',
      storageEventsCount: 'Events',
      storageMemoriesCount: 'Stored memories',
      backupSection: 'Backup & restore',
      exportBackup: 'Export backup (JSON)',
      importBackup: 'Restore backup',
      backupExported: 'Backup downloaded successfully.',
      backupRestored: 'Backup restored. Reloading data…',
      backupError: 'Invalid backup file.',
      resetDemoBtn: 'Restore demo event',
      resetDemoConfirm: 'Restore the original demo event (Bienvenu KALENGA KAMOY)?',
      privacyLocalNote:
        'Your photos and email stay stored locally on this device and are never exposed in a public repository.',
    },
    pwa: {
      installBtn: 'Install SIKU LAKO',
      installShort: 'Install',
      installedLabel: 'App installed',
      iosBtn: 'Install on iOS',
      iosTitle: 'Add to Home Screen (iPhone / iPad)',
      iosStep1: 'Tap the Share icon in the Safari toolbar.',
      iosStep2: 'Scroll down and tap “Add to Home Screen”.',
      iosStep3: 'Confirm by tapping “Add” in the top-right corner.',
      desktopGuideTitle: 'Install on this device',
      desktopGuideDesc:
        'Open your browser menu (install icon in the address bar or ⋮ menu) and select “Install SIKU LAKO” or “Add to Home Screen”.',
      alreadyStandalone: 'SIKU LAKO is already running as an installed app.',
      benefitOffline: 'Offline access to saved data',
      benefitFast: 'Instant launch without an app store',
      benefitHomeScreen: 'Midnight Blue icon on your home screen',
    },
    about: {
      title: 'About SIKU LAKO',
      subtitle: 'Your day. Your moment.',
      creatorLabel: 'Creator & Direction',
      creatorName: 'KALENGA Bienvenu',
      contactLabel: 'Email contact',
      creatorEmail: 'bienvenukalenga07@gmail.com',
      sendEmail: 'Send email',
      missionTitle: 'The vision',
      missionBody:
        'SIKU LAKO turns a simple birthday reminder into a personal, aesthetic, and shareable experience accessible from a single link and installable on phones and desktops.',
      paletteTitle: 'Official visual identity',
      languagesTitle: 'Supported languages',
      versionLabel: 'Version 1.0',
      techTitle: 'Open, lightweight architecture',
      techItems: [
        'Installable Progressive Web App (PWA) with offline support',
        'Persistent IndexedDB storage kept separate from app assets',
        'Client-side image compression and thumbnail generation',
        'Secure sharing via revocable tokens and noindex privacy headers',
      ],
      privacyTitle: 'Privacy commitment',
      privacyBody:
        'No personal photograph is published without permission. Galleries are excluded from search indexing and share links can be revoked anytime.',
      footerCredit: 'By KALENGA Bienvenu · bienvenukalenga07@gmail.com',
    },
    months: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
  },
  // Swahili de Kolwezi — naturel, chaleureux et adapté au quotidien de Kolwezi / Haut-Katanga
  sw: {
    brand: {
      name: 'SIKU LAKO',
      tagline: 'Your day. Your moment.',
      officialCoverLabel: 'Sura rasmi ya SIKU LAKO',
      officialCoverSubtitle: 'Midnight Blue × Titanium Silver',
    },
    nav: {
      home: 'Nyumbani',
      countdown: 'Siku',
      memories: 'Kumbukumbu',
      share: 'Gawanya',
      settings: 'Mipangilio',
      about: 'Kuhusu',
      more: 'Zaidi',
      newEvent: 'Tukio jipya',
      account: 'Akaunti',
      notifications: 'Ukumbusho',
    },
    common: {
      save: 'Hifadhi',
      saving: 'Inahifadhi…',
      saved: 'Imehifadhiwa',
      cancel: 'Ghairi',
      delete: 'Futa',
      edit: 'Badilisha',
      close: 'Funga',
      back: 'Rudi',
      next: 'Mbele',
      previous: 'Nyuma',
      confirm: 'Thibitisha',
      reset: 'Anza upya',
      download: 'Pakua',
      upload: 'Weka picha',
      copy: 'Nakili',
      copied: 'Imenakiliwa',
      loading: 'Inapakia…',
      demoLabel: 'Mfano',
      optional: 'Si lazima',
      enabled: 'Imewashwa',
      disabled: 'Imezimwa',
      offlineBanner: 'Bila mtandao — Data zilizohifadhiwa zinaendelea kuonekana.',
      guestModeBanner: 'Mwonekano wa kiungo kilichogawanywa — Kuangalia tu vilivyoruhusiwa.',
      exitGuestPreview: 'Rudi kwenye nafasi yangu',
      all: 'Zote',
      year: 'mwaka',
      yearsOld: 'miaka',
      searchPlaceholder: 'Tafuta kumbukumbu…',
      noResults: 'Hakuna picha inayofanana na chaguo hili.',
      moveUp: 'Pandisha juu',
      moveDown: 'Shusha chini',
    },
    home: {
      kicker: 'Sherehe ya binafsi',
      heroHeadline: 'Fanya kila siku ya kuzaliwa iwe wakati mzuri wa kukumbukwa.',
      heroLead:
        'Tengeneza hesabu ya siku inayokwenda live, hifadhi kumbukumbu zako za picha na gawanya kiungo chako cha siri na familia na marafiki.',
      ctaPrimary: 'Fungua hesabu ya siku',
      ctaSecondary: 'Tengeneza tukio',
      ctaGuestPreview: 'Angalia kiungo cha wageni',
      statCountdownLabel: 'Siku ijayo',
      statMemoriesLabel: 'Kumbukumbu zilizopo',
      statLanguagesLabel: 'Lugha zilizopo',
      statShareLabel: 'Usalama',
      statDaysValue: 'siku zimebaki',
      howTitle: 'Imeundwa ikusaidie kila mwaka',
      step1Title: '01. Weka tarehe yako',
      step1Desc:
        'Ingiza jina, tarehe, saa za eneo lako na ujumbe wako. Kila mwaka tarehe inajirudia peke yake, hata miaka ya siku 29 Februari.',
      step2Title: '02. Hifadhi picha zako',
      step2Desc:
        'Weka picha nyingi za JPG, PNG ao WebP. App inazipunguza ukubwa ili zifunguke haraka na inazipanga vizuri.',
      step3Title: '03. Gawanya kwa amani',
      step3Desc:
        'Tuma kiungo chako kwenye WhatsApp ao kwa marafiki zako. Unaweza kufunga kiungo wakati wowote na kulinda mambo yako ya siri.',
      languagePrompt: 'Chagua lugha',
      activeEventHeading: 'Tukio lililowashwa',
      openCountdown: 'Fungua hesabu',
    },
    countdown: {
      heading: 'Hesabu ya siku',
      untilNext: 'Muda uliobaki kabla ya siku yako kubwa',
      days: 'Siku',
      hours: 'Saa',
      minutes: 'Dakika',
      seconds: 'Sekunde',
      nextDateLabel: 'Tarehe ijayo',
      timezoneLabel: 'Saa za eneo',
      turningAgeLabel: 'Umri mpya',
      leapYearNote: 'Tarehe ya 29 Februari inapangiwa 28 Februari kwenye miaka ya kawaida.',
      personalMessageTitle: 'Ujumbe wa binafsi',
      previewBirthdayBtn: 'Ona siku ya sherehe',
      exitBirthdayPreviewBtn: 'Toka kwenye mfano',
      goToMemories: 'Angalia kumbukumbu',
      goToShare: 'Gawanya nafasi hii',
      editEvent: 'Badilisha tukio',
      annualRenewalNote: 'Inajirudia kila mwaka peke yake.',
      demoBadgeNote: 'Tukio la mfano lililowekwa wazi.',
      birthday: {
        itsToday: 'Leo ndiyo siku!',
        happyBirthday: 'Furaha ya kuzaliwa!',
        wishLine: 'Mungu akubariki sana katika mwaka huu mpya, akuletee amani, furaha na kumbukumbu nzuri.',
        viewMemories: 'Angalia kumbukumbu zangu',
        scheduleNextYear: 'Panga mwaka ujao',
        nextYearScheduled: 'Sherehe ijayo imepangwa kwa',
        previewNotice: 'Hii ni mfano tu — Ndivyo marafiki zako wataona siku ikifika.',
        replayConfetti: 'Rusha tena shangwe',
      },
    },
    memories: {
      title: 'Kumbukumbu zangu',
      subtitle: 'Picha zako zinahifadhiwa kwa siri, mbali na faili za programu.',
      importPhotos: 'Ongeza picha',
      importHint: 'Aina zinazokubaliwa: JPG, JPEG, PNG, WebP (zinabadilishwa ikiwa ni lazima).',
      importing: 'Inatayarisha na kupunguza ukubwa wa picha…',
      importSuccess: 'picha zimeongezwa vizuri.',
      importError: 'Imeshindikana kuweka picha hii.',
      invalidFileType: 'Aina hii ya faili haikubaliwi. Chagua picha sahihi.',
      fileTooLarge: 'Picha ni kubwa sana (mwisho 20 MB kabla ya kupunguzwa).',
      slideshow: 'Onyesha moja moja',
      stopSlideshow: 'Simamisha',
      gridView: 'Picha zote',
      emptyTitle: 'Bado hakuna kumbukumbu',
      emptyDesc: 'Weka picha zako kutoka kwenye simu ao kompyuta ili uanze kutengeneza albamu yako.',
      demoNotice:
        'Hizi ni kadi za mfano tu, hazina picha ya mtu binafsi. Unaweza kuweka picha zako ao kuzifuta.',
      photoCount: 'picha',
      categories: {
        celebration: 'Sherehe',
        family: 'Familia',
        friends: 'Marafiki',
        milestone: 'Hatua kubwa',
        travel: 'Safari',
        other: 'Mengine',
      },
      fields: {
        title: 'Kichwa',
        description: 'Maelezo',
        date: 'Tarehe',
        category: 'Aina',
        allowShare: 'Ruhusu ionekane kwenye kiungo',
        allowDownload: 'Ruhusu watu waipakue',
      },
      editModalTitle: 'Badilisha maelezo ya picha',
      deleteConfirmTitle: 'Ufute picha hii?',
      deleteConfirmDesc: 'Picha hii itaondolewa kabisa kwenye hifadhi yako ya kifaa hiki.',
      lightboxCaptionHint: 'Tumia mishale ili kuangalia nyingine ao Escape kufunga.',
      downloadDisabled: 'Mwenyewe amefunga kupakua picha hii.',
      sharedOnlyVisible: 'Hapa zinaonekana tu picha ambazo mwenyewe ameruhusu.',
      sharedFlag: 'Inashirikiwa',
      privateFlag: 'Ya siri',
      downloadAllowed: 'Inaweza kupakuliwa',
      viewOnlyFlag: 'Kuangalia tu',
    },
    share: {
      title: 'Kugawanya kwa usalama',
      subtitle: 'Chagua ni nini marafiki na familia wanaweza kuona kupitia kiungo chako.',
      linkLabel: 'Kiungo chako cha kutuma',
      copyLink: 'Nakili kiungo',
      copyMessage: 'Nakili ujumbe',
      whatsappBtn: 'Tuma kwenye WhatsApp',
      nativeShareBtn: 'Tuma (menyu ya simu)',
      openPreviewBtn: 'Jaribu kiungo',
      invitationLabel: 'Ujumbe wa mwaliko',
      invitationTemplate:
        'Habari! Karibu uangalie hesabu ya siku na kumbukumbu za {name} kwenye SIKU LAKO ({date}). Fungua hapa: {url}',
      controlsTitle: 'Ruhusa na usiri',
      enableSharing: 'Washa kugawanya kwa kiungo',
      enableSharingDesc: 'Ukizima, hakuna mtu atakayefungua tukio hili kupitia kiungo.',
      viewOnly: 'Kuangalia tu',
      viewOnlyDesc: 'Wageni wanaona hesabu na picha bila kubadilisha kitu chochote.',
      allowDownload: 'Ruhusu kupakua picha',
      allowDownloadDesc: 'Inafanya kazi kwa picha zilizoruhusiwa kupakuliwa.',
      revokeTitle: 'Futa kiungo cha zamani',
      revokeDesc: 'Inatengeneza kiungo kipya na kufunga kabisa viungo vyote vilivyotumwa zamani.',
      revokeBtn: 'Funga kiungo hiki na tengeneza kipya',
      revokedSuccess: 'Kiungo cha zamani kimefungwa. Kiungo kipya kiko tayari.',
      revokedCount: 'kiungo vilivyofungwa',
      privacyNote:
        'Picha zako hazionekani kwenye Google (noindex) na habari zako za siri zinabaki kwako tu.',
      previewCardTitle: 'Namna kiungo kitaonekana',
      revokedScreenTitle: 'Kiungo kimefungwa',
      revokedScreenDesc:
        'Mwenye tukio hili amefunga ao amebadilisha kiungo chake. Muombe akutume kiungo kipya.',
      nativeShareUnsupported: 'Menyu ya simu haipatikani hapa. Kiungo kimenakiliwa.',
    },
    create: {
      title: 'Tengeneza tukio',
      editTitle: 'Badilisha tukio',
      subtitle: 'Weka habari za msingi za sherehe yako ya binafsi.',
      fullName: 'Jina na ubini',
      fullNamePlaceholder: 'Mfano: Bienvenu KALENGA KAMOY',
      eventTitle: 'Jina la sherehe',
      eventTitlePlaceholder: 'Mfano: Siku ya kuzaliwa',
      day: 'Siku',
      month: 'Mwezi',
      birthYear: 'Mwaka wa kuzaliwa',
      birthYearPlaceholder: 'Mfano: 1998 (si lazima)',
      personalMessage: 'Ujumbe wako',
      personalMessagePlaceholder: 'Andika maneno yako mazuri hapa…',
      language: 'Lugha unayopenda',
      timezone: 'Saa za eneo',
      profilePhoto: 'Picha yako',
      uploadProfilePhoto: 'Chagua picha',
      removePhoto: 'Ondoa',
      coverSection: 'Sura ya mbele',
      officialCoverOption: 'Sura rasmi ya SIKU LAKO',
      officialCoverDesc: 'Rangi za Midnight Blue × Titanium Silver (inapendekezwa).',
      customCoverOption: 'Picha yako ya mbele',
      customCoverDesc: 'Tumia picha yako mwenyewe juu ya ukurasa.',
      uploadCustomCover: 'Chagua sura ya mbele',
      slugPreview: 'Jina la kiungo',
      submitCreate: 'Tengeneza nafasi yangu',
      submitSave: 'Hifadhi mabadiliko',
      validationNameRequired: 'Tafadhali andika jina lako kamili.',
      validationDateInvalid: 'Tarehe hii haiko kwenye mwezi uliochagua.',
      setAsActive: 'Fungua tukio hili mara moja',
      deleteEvent: 'Futa tukio hili',
      deleteEventConfirm: 'Ufute tukio hili na kumbukumbu zake zote?',
      cannotDeleteLastEvent: 'Lazima ubaki na tukio moja angalau.',
    },
    settings: {
      title: 'Mipangilio',
      subtitle: 'Lugha, kuweka app kwenye simu, ukumbusho na akaunti yako.',
      languageSection: 'Lugha ya programu',
      languageDesc: 'Badilisha lugha wakati wowote: Kifaransa, Kiingereza ao Kiswahili.',
      eventSection: 'Mipangilio ya tukio',
      eventDesc: 'Badilisha jina, tarehe, ujumbe, saa za eneo ao sura ya mbele.',
      openEditor: 'Badilisha tukio hili',
      notificationsSection: 'Ukumbusho na taarifa',
      notificationsDesc: 'Pata taarifa siku 7, siku 3, siku 1 kabla na siku yenyewe.',
      openNotifications: 'Panga ukumbusho',
      accountSection: 'Akaunti na akiba',
      accountDesc: 'Simamia matukio yako na hifadhi nakala ya data zako.',
      openAccount: 'Fungua akaunti',
      pwaSection: 'Weka kwenye simu yako',
      pwaDesc: 'Sakinisha SIKU LAKO ili ifunguke haraka hata kama hakuna mtandao.',
    },
    notifications: {
      title: 'Ukumbusho & Taarifa',
      subtitle: 'Usisahau siku yako kubwa — ruhusu taarifa kwenye kifaa chako.',
      permissionLabel: 'Ruhusa ya kivinjari',
      permissionGranted: 'Imeruhusiwa',
      permissionDenied: 'Imekataliwa',
      permissionDefault: 'Inasubiri ruhusa yako',
      permissionUnsupported: 'Haifanyi kazi kwenye kivinjari hiki',
      requestPermissionBtn: 'Ruhusu taarifa',
      testNotificationBtn: 'Jaribu taarifa sasa',
      testSent: 'Taarifa ya majaribio imetumwa.',
      enableReminders: 'Washa ukumbusho kwa tukio hili',
      scheduleTitle: 'Wakati wa kukumbushwa',
      days7: 'Siku 7 kabla',
      days3: 'Siku 3 kabla',
      days1: 'Siku 1 kabla',
      dayOf: 'Siku ya kuzaliwa',
      honestNoteTitle: 'Taarifa muhimu',
      honestNoteDesc:
        'Taarifa za kudumu kupitia Service Worker zinategemea aina ya simu na kivinjari chako. Kubadilika kwa namba ndogo kwenye ikoni kila ukifungua simu hakuhakikishwi.',
      notificationTitle: 'SIKU LAKO — Ukumbusho',
      notificationBodyToday: 'Leo ndiyo siku! Furaha ya kuzaliwa kwa {name}.',
      notificationBodyDays: 'Zimebaki siku {days} tu kabla ya sherehe ya {name}.',
    },
    account: {
      title: 'Akaunti yangu',
      subtitle: 'Nafasi ya binafsi bila gharama ya huduma ya lazima.',
      profileSection: 'Wasifu wako',
      displayName: 'Jina la kuonyesha',
      email: 'Barua pepe ya siri',
      city: 'Mji / Eneo',
      eventsSection: 'Matukio yaliyohifadhiwa',
      activeBadge: 'Inatumika',
      switchEvent: 'Chagua',
      storageSection: 'Hifadhi ya kifaa (IndexedDB)',
      storageUsed: 'Nafasi iliyotumika',
      storageEventsCount: 'Matukio',
      storageMemoriesCount: 'Kumbukumbu',
      backupSection: 'Nakala ya usalama',
      exportBackup: 'Pakua nakala (JSON)',
      importBackup: 'Rudisha nakala',
      backupExported: 'Nakala imepakuliwa vizuri.',
      backupRestored: 'Nakala imerudishwa. Inapakia…',
      backupError: 'Faili hii si nakala sahihi.',
      resetDemoBtn: 'Rudisha tukio la mfano',
      resetDemoConfirm: 'Urudishe tukio la mfano (Bienvenu KALENGA KAMOY)?',
      privacyLocalNote:
        'Picha zako na barua pepe yako zinabaki kwenye kifaa chako tu na hazichapishwi popote.',
    },
    pwa: {
      installBtn: 'Sakinisha SIKU LAKO',
      installShort: 'Sakinisha',
      installedLabel: 'Tayari imewekwa',
      iosBtn: 'Weka kwenye iPhone',
      iosTitle: 'Ongeza kwenye skrini (iPhone / iPad)',
      iosStep1: 'Bonyeza kitufe cha Share (Gawanya) kwenye Safari.',
      iosStep2: 'Shuka chini kisha chagua « Add to Home Screen ».',
      iosStep3: 'Thibitisha kwa kubonyeza « Add ».',
      desktopGuideTitle: 'Kuweka kwenye kifaa hiki',
      desktopGuideDesc:
        'Fungua menyu ya kivinjari chako (alama ya kuweka app ao ⋮) kisha chagua « Install SIKU LAKO » ao « Ongeza kwenye skrini ».',
      alreadyStandalone: 'SIKU LAKO tayari inafanya kazi kama app iliyosakinishwa.',
      benefitOffline: 'Inafanya kazi hata bila mtandao kwa data zilizopo',
      benefitFast: 'Inafunguka haraka bila duka la programu',
      benefitHomeScreen: 'Ikoni nzuri ya Midnight Blue kwenye skrini yako',
    },
    about: {
      title: 'Kuhusu SIKU LAKO',
      subtitle: 'Your day. Your moment.',
      creatorLabel: 'Mbunifu & Mmiliki',
      creatorName: 'KALENGA Bienvenu',
      contactLabel: 'Barua pepe',
      creatorEmail: 'bienvenukalenga07@gmail.com',
      sendEmail: 'Tuma barua pepe',
      missionTitle: 'Lengo letu',
      missionBody:
        'SIKU LAKO ilitengenezwa ili kubadilisha ukumbusho wa kawaida wa siku ya kuzaliwa kuwa nafasi ya kipekee, ya kupendeza na rahisi kushiriki kwa kiungo kimoja tu.',
      paletteTitle: 'Rangi rasmi',
      languagesTitle: 'Lugha zilizopo',
      versionLabel: 'Toleo 1.0',
      techTitle: 'Ubunifu wa kisasa na salama',
      techItems: [
        'Programu ya PWA inayoweza kuwekwa kwenye simu na kufanya kazi bila mtandao',
        'Hifadhi ya IndexedDB inayotenga picha zako na faili za programu',
        'Kupunguza ukubwa wa picha moja kwa moja kwenye kifaa',
        'Kugawanya kwa usalama kwa viungo vinavyoweza kufungwa muda wowote',
      ],
      privacyTitle: 'Ahadi ya usiri',
      privacyBody:
        'Hakuna picha yako ya binafsi inayochapishwa bila ruhusa yako. Unaweza kufunga kiungo wakati wowote.',
      footerCredit: 'Na KALENGA Bienvenu · bienvenukalenga07@gmail.com',
    },
    months: [
      'Januari',
      'Februari',
      'Machi',
      'Aprili',
      'Mei',
      'Juni',
      'Julai',
      'Agosti',
      'Septemba',
      'Oktoba',
      'Novemba',
      'Desemba',
    ],
  },
};

export function formatMonthDay(day: number, month: number, lang: Language): string {
  const dict = TRANSLATIONS[lang];
  const monthName = dict.months[month - 1] ?? '';
  if (lang === 'en') {
    return `${monthName} ${day}`;
  }
  return `${day} ${monthName}`;
}
