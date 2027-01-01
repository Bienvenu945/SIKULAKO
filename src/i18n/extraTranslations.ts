import type {Language, PresetThemeId} from '../types/siku';

export interface ExtraTranslationDict {
  navThemes: string;
  setupMySpace: string;
  demoSpaceNote: string;
  demoMode: {
    badge: string;
    banner: string;
    exitBtn: string;
    openBtn: string;
    openDesc: string;
    readOnlyNotice: string;
  };
  themes: {
    title: string;
    subtitle: string;
    activeLabel: string;
    modeDark: string;
    modeLight: string;
    allModes: string;
    presetsTitle: string;
    customTitle: string;
    customSubtitle: string;
    baseModeLabel: string;
    bgColor: string;
    surfaceColor: string;
    textColor: string;
    accentColor: string;
    applyCustom: string;
    resetCustom: string;
    livePreviewTitle: string;
    livePreviewSample: string;
    livePreviewBtn: string;
    savedNotice: string;
    presets: Record<PresetThemeId, {name: string; desc: string}>;
  };
  onboarding: {
    kicker: string;
    title: string;
    subtitle: string;
    skipToDemo: string;
    stepLabel: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    firstName: string;
    firstNamePlaceholder: string;
    lastName: string;
    lastNamePlaceholder: string;
    birthdayLabel: string;
    messageLabel: string;
    messagePlaceholder: string;
    photoLabel: string;
    photoHint: string;
    continueBtn: string;
    backBtn: string;
    finishBtn: string;
    nameRequired: string;
    cityLabel: string;
    cityPlaceholder: string;
  };
  fontsNoteTitle: string;
  fontsNoteBody: string;
  identityTitle: string;
  identityBody: string;
  navWishes: string;
  portableShare: {
    autonomousTitle: string;
    autonomousNote: string;
    invalidLinkTitle: string;
    invalidLinkDesc: string;
    photosLocalNote: string;
    guestLeaveWishCta: string;
  };
  qr: {
    title: string;
    subtitle: string;
    downloadBtn: string;
    scanHint: string;
    downloadedNotice: string;
  };
  cardStudio: {
    title: string;
    subtitle: string;
    openBtn: string;
    modeLabel: string;
    modeCountdown: string;
    modeBirthday: string;
    paletteLabel: string;
    paletteActive: string;
    paletteOfficial: string;
    showMessage: string;
    showDate: string;
    showFooter: string;
    downloadBtn: string;
    shareBtn: string;
    statusHint: string;
    downloadedNotice: string;
    shareFallbackNotice: string;
    daysLeftLabel: string;
    birthdayLine: string;
    closeBtn: string;
  };
  wishes: {
    title: string;
    subtitle: string;
    guestSubtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    formTitle: string;
    authorLabel: string;
    authorPlaceholder: string;
    relationshipLabel: string;
    relationshipPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitBtn: string;
    sendWhatsAppBtn: string;
    copyWishLinkBtn: string;
    savedLocalNotice: string;
    guestSentHint: string;
    requiredError: string;
    hideBtn: string;
    showBtn: string;
    hiddenLabel: string;
    deleteBtn: string;
    deleteConfirm: string;
    demoNote: string;
    countLabel: string;
    storageLabel: string;
    importTitle: string;
    importDesc: string;
    importConfirmBtn: string;
    importSuccess: string;
    whatsappTemplate: string;
  };
}

export const EXTRA_TRANSLATIONS: Record<Language, ExtraTranslationDict> = {
  fr: {
    navThemes: 'Thèmes',
    setupMySpace: 'Configurer mon profil',
    demoSpaceNote:
      'Vous consultez actuellement l’espace de démonstration d’Amara Mwamba (18 août). Créez votre propre profil en quelques secondes.',
    demoMode: {
      badge: 'Mode démonstration',
      banner:
        'Mode démonstration — profil fictif d’Amara Mwamba (18 août). Vos données personnelles ne sont pas modifiées.',
      exitBtn: 'Quitter la démo',
      openBtn: 'Essayer le mode démo',
      openDesc:
        'Découvrez l’application avec le profil fictif d’Amara Mwamba sans modifier vos propres données.',
      readOnlyNotice:
        'Modification temporaire en mode démonstration — quittez la démo pour enregistrer vos données personnelles.',
    },
    themes: {
      title: 'Centre de thèmes',
      subtitle:
        'Personnalisez instantanément l’atmosphère sombre Liquid Glass de SIKU LAKO. Vos choix sont conservés localement.',
      activeLabel: 'Actif',
      modeDark: 'Sombre',
      modeLight: 'Clair',
      allModes: 'Tous',
      presetsTitle: 'Ambiances sombres Liquid Glass',
      customTitle: 'Thème personnalisé',
      customSubtitle:
        'Composez votre propre palette sombre. Le contraste des boutons et bordures s’ajuste automatiquement.',
      baseModeLabel: 'Base sombre',
      bgColor: 'Arrière-plan',
      surfaceColor: 'Cartes & surfaces',
      textColor: 'Textes',
      accentColor: 'Accentuation',
      applyCustom: 'Appliquer mon thème',
      resetCustom: 'Valeurs par défaut',
      livePreviewTitle: 'Aperçu en direct',
      livePreviewSample: 'Votre jour approche',
      livePreviewBtn: 'Bouton principal',
      savedNotice: 'Thème appliqué et enregistré sur cet appareil.',
      presets: {
        'midnight-titanium': {
          name: 'Midnight Titanium',
          desc: 'Identité officielle bleu nuit profond et reflets argentés.',
        },
        'obsidian-champagne': {
          name: 'Obsidienne & Champagne',
          desc: 'Noir charbon feutré rehaussé d’or pâle sobre.',
        },
        'slate-cobalt': {
          name: 'Ardoise Cobalt',
          desc: 'Architecture sombre contrastée à dominante bleu glacé.',
        },
        'graphite-aurora': {
          name: 'Aurore Graphite',
          desc: 'Anthracite minéral traversé d’un éclat émeraude discret.',
        },
        'eclipse-platinum': {
          name: 'Éclipse Platine',
          desc: 'Noir absolu de précision souligné de titane brossé.',
        },
        'velvet-indigo': {
          name: 'Indigo Velours',
          desc: 'Nuit profonde enveloppée de reflets indigo électriques.',
        },
      },
    },
    onboarding: {
      kicker: 'Bienvenue sur SIKU LAKO',
      title: 'Créez votre propre espace de célébration.',
      subtitle:
        'Renseignez votre profil, votre date d’anniversaire et votre style visuel. Toutes vos données restent privées sur votre appareil.',
      skipToDemo: 'Explorer la démonstration',
      stepLabel: 'Étape',
      step1Title: 'Langue et ambiance visuelle',
      step1Desc: 'Choisissez votre langue d’affichage et votre ambiance sombre Liquid Glass.',
      step2Title: 'Votre identité et votre date',
      step2Desc: 'Votre prénom, nom et date d’anniversaire servent à calculer votre compteur personnel.',
      step3Title: 'Message et photo',
      step3Desc: 'Ajoutez un mot personnel et une photo facultative pour finaliser votre espace.',
      firstName: 'Prénom',
      firstNamePlaceholder: 'Ex. Marie',
      lastName: 'Nom',
      lastNamePlaceholder: 'Ex. Kabeya',
      birthdayLabel: 'Date d’anniversaire',
      messageLabel: 'Message personnel',
      messagePlaceholder: 'Un mot inspirant pour cette nouvelle année…',
      photoLabel: 'Photo de profil (facultative)',
      photoHint: 'Compressée localement sur votre appareil.',
      continueBtn: 'Continuer',
      backBtn: 'Retour',
      finishBtn: 'Ouvrir mon espace',
      nameRequired: 'Veuillez renseigner au moins votre prénom.',
      cityLabel: 'Ville (facultative)',
      cityPlaceholder: 'Ex. Kinshasa, Paris, Montréal…',
    },
    fontsNoteTitle: 'Typographie auto-hébergée',
    fontsNoteBody:
      'Aucune police n’est chargée depuis Google Fonts. Bricolage Grotesque, Plus Jakarta Sans et Oxanium (licences libres SIL OFL 1.1) sont intégrées localement pour un rendu futuriste rapide et hors ligne.',
    identityTitle: 'Monogramme géométrique',
    identityBody:
      'Deux arcs de précision encadrant un point méridien : un repère sobre et lisible de 16 px (favicon) jusqu’à l’icône mobile 512 px.',
    navWishes: 'Vœux',
    portableShare: {
      autonomousTitle: 'Lien autonome multi-appareils',
      autonomousNote:
        'Ce lien contient directement la date, le nom, le message et le thème. N’importe quel proche peut l’ouvrir sur son téléphone sans serveur ni compte. Vos photos restent privées sur cet appareil.',
      invalidLinkTitle: 'Lien de partage invalide',
      invalidLinkDesc:
        'Ce lien semble incomplet ou corrompu. Demandez un nouveau lien ou un code QR à votre proche.',
      photosLocalNote:
        'Les photographies personnelles restent privées sur l’appareil du propriétaire et ne sont pas incluses dans le lien.',
      guestLeaveWishCta: 'Laisser un vœu',
    },
    qr: {
      title: 'Code QR de l’événement',
      subtitle:
        'Scannez depuis un autre téléphone pour ouvrir immédiatement ce compte à rebours avec le thème choisi.',
      downloadBtn: 'Télécharger le QR (PNG)',
      scanHint: 'Fond clair contrasté pour une lecture fiable sur tous les téléphones.',
      downloadedNotice: 'Code QR téléchargé en haute résolution.',
    },
    cardStudio: {
      title: 'Carte statut WhatsApp (9:16)',
      subtitle:
        'Générez une image verticale 1080×1920 prête à publier en statut WhatsApp, Story Instagram ou à envoyer à vos proches.',
      openBtn: 'Créer une carte 9:16',
      modeLabel: 'Style de carte',
      modeCountdown: 'Compte à rebours',
      modeBirthday: 'Mode célébration',
      paletteLabel: 'Palette',
      paletteActive: 'Thème actif',
      paletteOfficial: 'Midnight Titanium',
      showMessage: 'Afficher le message personnel',
      showDate: 'Afficher la date',
      showFooter: 'Afficher le repère SIKU LAKO',
      downloadBtn: 'Télécharger (1080×1920)',
      shareBtn: 'Partager la carte',
      statusHint: 'Format vertical optimisé pour les statuts WhatsApp et mobile.',
      downloadedNotice: 'Carte 9:16 enregistrée sur votre appareil.',
      shareFallbackNotice: 'Partage direct indisponible ici : la carte a été téléchargée.',
      daysLeftLabel: 'JOURS RESTANTS',
      birthdayLine: 'Joyeux anniversaire',
      closeBtn: 'Fermer',
    },
    wishes: {
      title: 'Mur de vœux',
      subtitle:
        'Conservez ici les messages de vos proches. Les vœux sont stockés localement sur cet appareil et inclus dans votre sauvegarde JSON.',
      guestSubtitle:
        'Écrivez un mot pour cette célébration puis envoyez-le sur WhatsApp afin que votre proche l’ajoute à son mur en un clic.',
      emptyTitle: 'Aucun vœu pour le moment',
      emptyDesc:
        'Partagez votre lien ou votre code QR pour recevoir vos premiers messages d’anniversaire.',
      formTitle: 'Écrire un vœu',
      authorLabel: 'Votre prénom ou nom',
      authorPlaceholder: 'Ex. Grace M.',
      relationshipLabel: 'Lien (facultatif)',
      relationshipPlaceholder: 'Ex. Famille, Ami, Collègue',
      messageLabel: 'Votre message',
      messagePlaceholder: 'Un mot chaleureux pour cette nouvelle année…',
      submitBtn: 'Publier le vœu',
      sendWhatsAppBtn: 'Envoyer sur WhatsApp',
      copyWishLinkBtn: 'Copier le lien du vœu',
      savedLocalNotice: 'Vœu ajouté à votre mur.',
      guestSentHint:
        'Votre vœu est enregistré sur cet appareil. Envoyez le lien ci-dessous sur WhatsApp pour qu’il apparaisse dans le mur du propriétaire.',
      requiredError: 'Veuillez indiquer votre nom et votre message.',
      hideBtn: 'Masquer',
      showBtn: 'Afficher',
      hiddenLabel: 'Masqué',
      deleteBtn: 'Supprimer',
      deleteConfirm: 'Supprimer définitivement ce vœu ?',
      demoNote: 'Exemple',
      countLabel: 'vœux',
      storageLabel: 'Vœux',
      importTitle: 'Nouveau vœu reçu',
      importDesc: 'Souhaitez-vous ajouter ce message au mur de vœux de votre événement ?',
      importConfirmBtn: 'Ajouter au mur',
      importSuccess: 'Vœu ajouté à votre événement.',
      whatsappTemplate: 'Voici mon vœu pour {name} sur SIKU LAKO :\n\n« {msg} »\n— {author}\n\nAjouter au mur en 1 clic : {url}',
    },
  },
  en: {
    navThemes: 'Themes',
    setupMySpace: 'Set up my profile',
    demoSpaceNote:
      'You are currently viewing Amara Mwamba’s fictional demonstration space (August 18). Set up your own profile anytime.',
    demoMode: {
      badge: 'Demo mode',
      banner:
        'Demo mode — fictional profile of Amara Mwamba (August 18). Your personal data is never modified.',
      exitBtn: 'Exit demo',
      openBtn: 'Try demo mode',
      openDesc:
        'Explore the app with Amara Mwamba’s fictional profile without touching your own data.',
      readOnlyNotice:
        'Temporary change in demo mode — exit demo to save your personal data.',
    },
    themes: {
      title: 'Theme Center',
      subtitle:
        'Instantly switch between curated dark Liquid Glass atmospheres. Your preference is saved locally.',
      activeLabel: 'Active',
      modeDark: 'Dark',
      modeLight: 'Light',
      allModes: 'All',
      presetsTitle: 'Dark Liquid Glass themes',
      customTitle: 'Custom theme',
      customSubtitle:
        'Craft your own dark palette. Button foreground contrast and borders adjust automatically.',
      baseModeLabel: 'Dark base',
      bgColor: 'Background',
      surfaceColor: 'Cards & surfaces',
      textColor: 'Text',
      accentColor: 'Accent',
      applyCustom: 'Apply custom theme',
      resetCustom: 'Reset defaults',
      livePreviewTitle: 'Live preview',
      livePreviewSample: 'Your day is coming',
      livePreviewBtn: 'Primary action',
      savedNotice: 'Theme applied and saved on this device.',
      presets: {
        'midnight-titanium': {
          name: 'Midnight Titanium',
          desc: 'Official deep navy palette with brushed silver accents.',
        },
        'obsidian-champagne': {
          name: 'Obsidian Champagne',
          desc: 'Quiet charcoal darkness paired with restrained pale gold.',
        },
        'slate-cobalt': {
          name: 'Slate Cobalt',
          desc: 'Architectural dark mode accented with cool ice blue.',
        },
        'graphite-aurora': {
          name: 'Graphite Aurora',
          desc: 'Mineral charcoal lit by a subtle emerald-mint glow.',
        },
        'eclipse-platinum': {
          name: 'Eclipse Platinum',
          desc: 'Deep pitch dark refined with cool brushed platinum.',
        },
        'velvet-indigo': {
          name: 'Velvet Indigo',
          desc: 'Midnight indigo layered with crisp electric violet highlights.',
        },
      },
    },
    onboarding: {
      kicker: 'Welcome to SIKU LAKO',
      title: 'Configure your personal celebration space.',
      subtitle:
        'Enter your name, birthday date, and preferred visual style. Everything stays stored privately on your device.',
      skipToDemo: 'Explore demo space',
      stepLabel: 'Step',
      step1Title: 'Language & visual mood',
      step1Desc: 'Pick your preferred language and dark Liquid Glass atmosphere.',
      step2Title: 'Your name & birthday',
      step2Desc: 'Used to compute your live countdown with automatic annual renewal.',
      step3Title: 'Message & profile photo',
      step3Desc: 'Add a personal note and an optional portrait to complete your space.',
      firstName: 'First name',
      firstNamePlaceholder: 'e.g. Sarah',
      lastName: 'Last name',
      lastNamePlaceholder: 'e.g. Mwamba',
      birthdayLabel: 'Birthday date',
      messageLabel: 'Personal message',
      messagePlaceholder: 'A short note for your upcoming year…',
      photoLabel: 'Profile photo (optional)',
      photoHint: 'Compressed locally on your device.',
      continueBtn: 'Continue',
      backBtn: 'Back',
      finishBtn: 'Open my space',
      nameRequired: 'Please enter at least your first name.',
      cityLabel: 'City (optional)',
      cityPlaceholder: 'e.g. Kinshasa, London, Toronto…',
    },
    fontsNoteTitle: 'Self-hosted typography',
    fontsNoteBody:
      'Zero external Google Fonts requests. Bricolage Grotesque, Plus Jakarta Sans, and Oxanium (SIL OFL 1.1) are bundled locally for sharp futuristic offline rendering.',
    identityTitle: 'Geometric monogram',
    identityBody:
      'Two opposing precision arcs framing a meridian point — clean and legible from 16 px favicons to 512 px mobile icons.',
    navWishes: 'Wishes',
    portableShare: {
      autonomousTitle: 'Self-contained cross-device link',
      autonomousNote:
        'This link carries the name, date, message, and theme directly. Any loved one can open it on another phone with no server or account. Your photos stay private on this device.',
      invalidLinkTitle: 'Invalid share link',
      invalidLinkDesc:
        'This link appears incomplete or corrupted. Ask your loved one for a fresh link or QR code.',
      photosLocalNote:
        'Personal photos stay private on the owner’s device and are not embedded inside the share link.',
      guestLeaveWishCta: 'Leave a wish',
    },
    qr: {
      title: 'Event QR code',
      subtitle:
        'Scan from any phone camera to open this live countdown instantly with the chosen theme.',
      downloadBtn: 'Download QR (PNG)',
      scanHint: 'High-contrast light backing for reliable scanning on any phone.',
      downloadedNotice: 'High-resolution QR code downloaded.',
    },
    cardStudio: {
      title: 'WhatsApp Status card (9:16)',
      subtitle:
        'Export a crisp 1080×1920 vertical image ready for WhatsApp Status, Instagram Stories, or sharing with loved ones.',
      openBtn: 'Create 9:16 card',
      modeLabel: 'Card style',
      modeCountdown: 'Countdown',
      modeBirthday: 'Celebration',
      paletteLabel: 'Palette',
      paletteActive: 'Active theme',
      paletteOfficial: 'Midnight Titanium',
      showMessage: 'Include personal message',
      showDate: 'Include date',
      showFooter: 'Include SIKU LAKO mark',
      downloadBtn: 'Download (1080×1920)',
      shareBtn: 'Share card',
      statusHint: 'Vertical format tailored for WhatsApp Status and mobile screens.',
      downloadedNotice: '9:16 card saved to your device.',
      shareFallbackNotice: 'Direct sharing is unavailable here — the card has been downloaded.',
      daysLeftLabel: 'DAYS TO GO',
      birthdayLine: 'Happy birthday',
      closeBtn: 'Close',
    },
    wishes: {
      title: 'Wishes wall',
      subtitle:
        'Collect heartfelt notes from loved ones. Wishes are stored locally on this device and included in your JSON backup.',
      guestSubtitle:
        'Write a message for this celebration, then send it via WhatsApp so your loved one can import it onto their wall in one tap.',
      emptyTitle: 'No wishes yet',
      emptyDesc:
        'Share your link or QR code to start receiving birthday wishes.',
      formTitle: 'Write a wish',
      authorLabel: 'Your name',
      authorPlaceholder: 'e.g. Grace M.',
      relationshipLabel: 'Relationship (optional)',
      relationshipPlaceholder: 'e.g. Family, Friend, Colleague',
      messageLabel: 'Your message',
      messagePlaceholder: 'Write a warm note for the upcoming year…',
      submitBtn: 'Post wish',
      sendWhatsAppBtn: 'Send on WhatsApp',
      copyWishLinkBtn: 'Copy wish link',
      savedLocalNotice: 'Wish added to your wall.',
      guestSentHint:
        'Your wish is saved locally. Send the link below on WhatsApp so the owner can add it to their wall.',
      requiredError: 'Please enter both your name and message.',
      hideBtn: 'Hide',
      showBtn: 'Show',
      hiddenLabel: 'Hidden',
      deleteBtn: 'Delete',
      deleteConfirm: 'Permanently delete this wish?',
      demoNote: 'Sample',
      countLabel: 'wishes',
      storageLabel: 'Wishes',
      importTitle: 'New wish received',
      importDesc: 'Would you like to add this message to your event’s wishes wall?',
      importConfirmBtn: 'Add to wall',
      importSuccess: 'Wish added to your event.',
      whatsappTemplate: 'Here is my wish for {name} on SIKU LAKO:\n\n“{msg}”\n— {author}\n\nAdd to wall in 1 tap: {url}',
    },
  },
  sw: {
    navThemes: 'Mandhari',
    setupMySpace: 'Weka wasifu wangu',
    demoSpaceNote:
      'Sasa unaona nafasi ya mfano ya Amara Mwamba (18 Agosti). Unaweza kutengeneza wasifu wako mwenyewe wakati wowote.',
    demoMode: {
      badge: 'Hali ya majaribio',
      banner:
        'Hali ya majaribio — wasifu wa mfano wa Amara Mwamba (18 Agosti). Data zako za kibinafsi hazibadilishwi.',
      exitBtn: 'Ondoka kwenye demo',
      openBtn: 'Jaribu hali ya demo',
      openDesc:
        'Gundua programu ukitumia wasifu wa mfano wa Amara Mwamba bila kugusa data zako.',
      readOnlyNotice:
        'Mabadiliko ya muda katika hali ya majaribio — ondoka ili kuhifadhi data zako.',
    },
    themes: {
      title: 'Kituo cha mandhari',
      subtitle:
        'Chagua mandhari ya giza ya Liquid Glass kwa SIKU LAKO. Chaguo lako linahifadhiwa kwenye kifaa hiki.',
      activeLabel: 'Inatumika',
      modeDark: 'Giza',
      modeLight: 'Mwanga',
      allModes: 'Zote',
      presetsTitle: 'Mandhari ya giza Liquid Glass',
      customTitle: 'Mandhari yako mwenyewe',
      customSubtitle:
        'Chagua rangi zako za giza. Rangi ya maandishi kwenye vitufe inajirekebisha yenyewe.',
      baseModeLabel: 'Msingi wa giza',
      bgColor: 'Rangi ya nyuma',
      surfaceColor: 'Kadi & nyuso',
      textColor: 'Maandishi',
      accentColor: 'Rangi kuu',
      applyCustom: 'Tumia rangi hizi',
      resetCustom: 'Rudisha za mwanzo',
      livePreviewTitle: 'Mwonekano wa moja kwa moja',
      livePreviewSample: 'Siku yako inakaribia',
      livePreviewBtn: 'Kitufe kikuu',
      savedNotice: 'Mandhari imebadilishwa na kuhifadhiwa.',
      presets: {
        'midnight-titanium': {
          name: 'Midnight Titanium',
          desc: 'Rangi rasmi ya bluu ya usiku na fedha.',
        },
        'obsidian-champagne': {
          name: 'Obsidienne & Champagne',
          desc: 'Giza tulivu na rangi nyepesi ya dhahabu.',
        },
        'slate-cobalt': {
          name: 'Ardoise Cobalt',
          desc: 'Giza la kisasa lenye rangi ya bluu baridi.',
        },
        'graphite-aurora': {
          name: 'Aurore Graphite',
          desc: 'Giza la mawe lenye mwangaza laini wa kijani kibichi.',
        },
        'eclipse-platinum': {
          name: 'Éclipse Platine',
          desc: 'Giza kamili lililopambwa kwa platinamu baridi.',
        },
        'velvet-indigo': {
          name: 'Indigo Velours',
          desc: 'Usiku wa zambarau ya bluu yenye mwangaza wa kisasa.',
        },
      },
    },
    onboarding: {
      kicker: 'Karibu sana kwenye SIKU LAKO',
      title: 'Tengeneza nafasi yako ya sherehe.',
      subtitle:
        'Andika jina lako, siku yako ya kuzaliwa na chagua rangi unazopenda. Data zako zinabaki kwa siri kwenye kifaa hiki.',
      skipToDemo: 'Angalia mfano kwanza',
      stepLabel: 'Hatua',
      step1Title: 'Lugha na mwonekano',
      step1Desc: 'Chagua lugha yako na mandhari ya giza ya Liquid Glass.',
      step2Title: 'Jina na tarehe yako',
      step2Desc: 'Hizi zinatumika kuhesabu siku zako kila mwaka peke yake.',
      step3Title: 'Ujumbe na picha',
      step3Desc: 'Ongeza maneno yako mazuri na picha ukipenda.',
      firstName: 'Jina la kwanza',
      firstNamePlaceholder: 'Mfano: Amani',
      lastName: 'Ubini',
      lastNamePlaceholder: 'Mfano: Ilunga',
      birthdayLabel: 'Siku ya kuzaliwa',
      messageLabel: 'Ujumbe wako',
      messagePlaceholder: 'Andika neno lako zuri kwa mwaka mpya…',
      photoLabel: 'Picha yako (si lazima)',
      photoHint: 'Inapunguzwa ukubwa kwenye kifaa hiki.',
      continueBtn: 'Endelea',
      backBtn: 'Rudi',
      finishBtn: 'Fungua nafasi yangu',
      nameRequired: 'Tafadhali andika jina lako la kwanza.',
      cityLabel: 'Mji (si lazima)',
      cityPlaceholder: 'Mfano: Lubumbashi, Kinshasa…',
    },
    fontsNoteTitle: 'Fonti zilizowekwa ndani ya app',
    fontsNoteBody:
      'Hatutumii Google Fonts. Bricolage Grotesque, Plus Jakarta Sans na Oxanium (SIL OFL 1.1) zimo ndani ya programu kwa mwonekano wa kisasa hata bila mtandao.',
    identityTitle: 'Nembo ya kijiometri',
    identityBody:
      'Tao mbili za usawa zinazozunguka nukta ya katikati — rahisi kutambua kuanzia saizi ndogo hadi kubwa.',
    navWishes: 'Matakwa',
    portableShare: {
      autonomousTitle: 'Kiungo kinachojitegemea kwa simu zote',
      autonomousNote:
        'Kiungo hiki kinabeba jina, tarehe, ujumbe na mandhari moja kwa moja. Mpendwa yeyote anaweza kukifungua bila seva wala akaunti. Picha zako zinabaki kwa siri kwenye kifaa hiki.',
      invalidLinkTitle: 'Kiungo si sahihi',
      invalidLinkDesc:
        'Kiungo hiki kinaonekana hakijakamilika. Omba kiungo kipya au msimbo wa QR.',
      photosLocalNote:
        'Picha za kibinafsi zinabaki kwenye kifaa cha mwenye tukio na haziwekwi ndani ya kiungo.',
      guestLeaveWishCta: 'Acha takwa',
    },
    qr: {
      title: 'Msimbo wa QR wa tukio',
      subtitle:
        'Skani kwa kamera ya simu nyingine ili kufungua kihesabu siku hiki mara moja.',
      downloadBtn: 'Pakua QR (PNG)',
      scanHint: 'Mandharinyuma meupe yenye utofauti kwa usomaji rahisi kwenye simu zote.',
      downloadedNotice: 'Msimbo wa QR umepakuliwa.',
    },
    cardStudio: {
      title: 'Kadi ya WhatsApp Status (9:16)',
      subtitle:
        'Tengeneza picha wima ya 1080×1920 iliyo tayari kwa WhatsApp Status au kutuma kwa wapendwa.',
      openBtn: 'Tengeneza kadi 9:16',
      modeLabel: 'Mtindo wa kadi',
      modeCountdown: 'Kihesabu siku',
      modeBirthday: 'Sherehe',
      paletteLabel: 'Rangi',
      paletteActive: 'Mandhari ya sasa',
      paletteOfficial: 'Midnight Titanium',
      showMessage: 'Onyesha ujumbe wangu',
      showDate: 'Onyesha tarehe',
      showFooter: 'Onyesha nembo SIKU LAKO',
      downloadBtn: 'Pakua (1080×1920)',
      shareBtn: 'Shiriki kadi',
      statusHint: 'Muundo wima ulioboreshwa kwa WhatsApp Status na simu.',
      downloadedNotice: 'Kadi ya 9:16 imehifadhiwa.',
      shareFallbackNotice: 'Kushiriki moja kwa moja hakupatikani hapa — kadi imepakuliwa.',
      daysLeftLabel: 'SIKU ZILIZOBAKI',
      birthdayLine: 'Heri ya kuzaliwa',
      closeBtn: 'Funga',
    },
    wishes: {
      title: 'Ukuta wa matakwa',
      subtitle:
        'Hifadhi ujumbe mzuri kutoka kwa wapendwa wako. Matakwa yanahifadhiwa kwenye kifaa hiki na ndani ya nakala yako ya JSON.',
      guestSubtitle:
        'Andika ujumbe kwa sherehe hii kisha utume kupitia WhatsApp ili mwenye tukio auweke kwenye ukuta wake.',
      emptyTitle: 'Hakuna matakwa bado',
      emptyDesc:
        'Shiriki kiungo au msimbo wa QR ili kupokea ujumbe wa kwanza.',
      formTitle: 'Andika takwa',
      authorLabel: 'Jina lako',
      authorPlaceholder: 'Mfano: Grace M.',
      relationshipLabel: 'Uhusiano (si lazima)',
      relationshipPlaceholder: 'Mfano: Familia, Rafiki',
      messageLabel: 'Ujumbe wako',
      messagePlaceholder: 'Andika maneno mazuri kwa mwaka mpya…',
      submitBtn: 'Weka takwa',
      sendWhatsAppBtn: 'Tuma kupitia WhatsApp',
      copyWishLinkBtn: 'Nakili kiungo cha takwa',
      savedLocalNotice: 'Takwa limeongezwa kwenye ukuta.',
      guestSentHint:
        'Takwa lako limehifadhiwa hapa. Tuma kiungo hiki kwa WhatsApp ili lionekane kwa mwenye tukio.',
      requiredError: 'Tafadhali andika jina lako na ujumbe.',
      hideBtn: 'Ficha',
      showBtn: 'Onyesha',
      hiddenLabel: 'Imefichwa',
      deleteBtn: 'Futa',
      deleteConfirm: 'Unataka kufuta takwa hili kabisa?',
      demoNote: 'Mfano',
      countLabel: 'matakwa',
      storageLabel: 'Matakwa',
      importTitle: 'Takwa jipya limepokelewa',
      importDesc: 'Je, ungependa kuongeza ujumbe huu kwenye ukuta wa matakwa?',
      importConfirmBtn: 'Ongeza kwenye ukuta',
      importSuccess: 'Takwa limeongezwa.',
      whatsappTemplate: 'Hili ni takwa langu kwa {name} kwenye SIKU LAKO:\n\n“{msg}”\n— {author}\n\nOngeza kwenye ukuta: {url}',
    },
  },
};
