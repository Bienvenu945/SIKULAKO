import type {Language, PresetThemeId} from '../types/siku';

export interface ExtraTranslationDict {
  navThemes: string;
  setupMySpace: string;
  demoSpaceNote: string;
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
}

export const EXTRA_TRANSLATIONS: Record<Language, ExtraTranslationDict> = {
  fr: {
    navThemes: 'Thèmes',
    setupMySpace: 'Configurer mon profil',
    demoSpaceNote:
      'Vous consultez actuellement l’espace de démonstration (Bienvenu KALENGA KAMOY). Créez votre propre profil en quelques secondes.',
    themes: {
      title: 'Centre de thèmes',
      subtitle:
        'Personnalisez instantanément l’atmosphère lumineuse ou sombre de SIKU LAKO. Vos choix sont conservés localement.',
      activeLabel: 'Actif',
      modeDark: 'Sombre',
      modeLight: 'Clair',
      allModes: 'Tous',
      presetsTitle: 'Thèmes prédéfinis',
      customTitle: 'Thème personnalisé',
      customSubtitle:
        'Composez votre propre palette. Le contraste des boutons et bordures s’ajuste automatiquement.',
      baseModeLabel: 'Base du mode',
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
          desc: 'Identité officielle bleu nuit et reflets argentés.',
        },
        'ivory-light': {
          name: 'Lumières d’Ivoire',
          desc: 'Clair éditorial chaleureux avec accents encre marine.',
        },
        'arctic-silver': {
          name: 'Argent Boréal',
          desc: 'Surface lumineuse minimaliste et bleu d’acier précis.',
        },
        'obsidian-champagne': {
          name: 'Obsidienne & Champagne',
          desc: 'Mode sombre feutré rehaussé d’or pâle sobre.',
        },
        'mineral-sage': {
          name: 'Sauge Minérale',
          desc: 'Clarté apaisante mêlant papier doux et vert profond.',
        },
        'slate-cobalt': {
          name: 'Ardoise Cobalt',
          desc: 'Architecture sombre contrastée à dominante bleu glacé.',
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
      step1Desc: 'Choisissez la langue d’affichage et un thème clair ou sombre.',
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
      cityPlaceholder: 'Ex. Kolwezi, Kinshasa, Paris…',
    },
    fontsNoteTitle: 'Typographie auto-hébergée',
    fontsNoteBody:
      'Aucune police n’est chargée depuis Google Fonts. Bricolage Grotesque, Plus Jakarta Sans et IBM Plex Mono (licences libres SIL OFL 1.1) sont intégrées localement pour un rendu rapide et hors ligne.',
    identityTitle: 'Monogramme géométrique',
    identityBody:
      'Deux arcs de précision encadrant un point méridien : un repère sobre et lisible de 16 px (favicon) jusqu’à l’icône mobile 512 px.',
  },
  en: {
    navThemes: 'Themes',
    setupMySpace: 'Set up my profile',
    demoSpaceNote:
      'You are currently viewing the demonstration space (Bienvenu KALENGA KAMOY). Configure your own personal profile anytime.',
    themes: {
      title: 'Theme Center',
      subtitle:
        'Instantly switch between refined light and dark themes. Your visual preference is saved locally on this device.',
      activeLabel: 'Active',
      modeDark: 'Dark',
      modeLight: 'Light',
      allModes: 'All',
      presetsTitle: 'Preset themes',
      customTitle: 'Custom theme',
      customSubtitle:
        'Craft your own palette. Button foreground contrast and borders adjust automatically.',
      baseModeLabel: 'Base mode',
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
        'ivory-light': {
          name: 'Ivory Light',
          desc: 'Warm luminous editorial canvas with deep ink contrast.',
        },
        'arctic-silver': {
          name: 'Arctic Silver',
          desc: 'Crisp minimalist daylight layout with steel-blue accents.',
        },
        'obsidian-champagne': {
          name: 'Obsidian Champagne',
          desc: 'Quiet charcoal darkness paired with restrained pale gold.',
        },
        'mineral-sage': {
          name: 'Mineral Sage',
          desc: 'Calm light surface balancing soft paper and deep botanical green.',
        },
        'slate-cobalt': {
          name: 'Slate Cobalt',
          desc: 'Architectural dark mode accented with cool ice blue.',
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
      step1Desc: 'Pick your preferred language and choose a light or dark theme.',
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
      cityPlaceholder: 'e.g. Kolwezi, London, Toronto…',
    },
    fontsNoteTitle: 'Self-hosted typography',
    fontsNoteBody:
      'Zero external Google Fonts requests. Bricolage Grotesque, Plus Jakarta Sans, and IBM Plex Mono (SIL OFL 1.1) are bundled locally for crisp offline rendering.',
    identityTitle: 'Geometric monogram',
    identityBody:
      'Two opposing precision arcs framing a meridian point — clean and legible from 16 px favicons to 512 px mobile icons.',
  },
  sw: {
    navThemes: 'Mandhari',
    setupMySpace: 'Weka wasifu wangu',
    demoSpaceNote:
      'Sasa unaona nafasi ya mfano (Bienvenu KALENGA KAMOY). Unaweza kutengeneza wasifu wako mwenyewe wakati wowote.',
    themes: {
      title: 'Kituo cha mandhari',
      subtitle:
        'Badilisha rangi za SIKU LAKO mara moja kati ya mwanga na giza. Chaguo lako linahifadhiwa kwenye kifaa hiki.',
      activeLabel: 'Inatumika',
      modeDark: 'Giza',
      modeLight: 'Mwanga',
      allModes: 'Zote',
      presetsTitle: 'Mandhari zilizotayarishwa',
      customTitle: 'Mandhari yako mwenyewe',
      customSubtitle:
        'Chagua rangi unazopenda. Rangi ya maandishi kwenye vitufe inajirekebisha yenyewe.',
      baseModeLabel: 'Msingi',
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
        'ivory-light': {
          name: 'Ivory Light',
          desc: 'Mwanga wa joto na maandishi safi ya bluu nzito.',
        },
        'arctic-silver': {
          name: 'Argent Boréal',
          desc: 'Mwanga baridi na rangi ya chuma cha bluu.',
        },
        'obsidian-champagne': {
          name: 'Obsidienne & Champagne',
          desc: 'Giza tulivu na rangi nyepesi ya dhahabu.',
        },
        'mineral-sage': {
          name: 'Sauge Minérale',
          desc: 'Mwanga wa amani na kijani cha asili.',
        },
        'slate-cobalt': {
          name: 'Ardoise Cobalt',
          desc: 'Giza la kisasa lenye rangi ya bluu baridi.',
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
      step1Desc: 'Chagua lugha yako na mandhari ya mwanga ao giza.',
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
      cityPlaceholder: 'Mfano: Kolwezi, Lubumbashi…',
    },
    fontsNoteTitle: 'Fonti zilizowekwa ndani ya app',
    fontsNoteBody:
      'Hatutumii Google Fonts. Bricolage Grotesque, Plus Jakarta Sans na IBM Plex Mono (SIL OFL 1.1) zimo ndani ya programu ili zifunguke haraka hata bila mtandao.',
    identityTitle: 'Nembo ya kijiometri',
    identityBody:
      'Tao mbili za usawa zinazozunguka nukta ya katikati — rahisi kutambua kuanzia saizi ndogo hadi kubwa.',
  },
};
