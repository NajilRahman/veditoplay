import { AppLanguage } from "@/types/settings";

export interface UiDictionary {
  nav: {
    player: string;
    files: string;
    playlists: string;
    recent: string;
    favorites: string;
    settings: string;
    about: string;
    faq: string;
    home: string;
  };
  actions: {
    openVideo: string;
    chooseFolder: string;
    allowAccess: string;
    maybeLater: string;
    installApp: string;
    thisPc: string;
    play: string;
    pause: string;
    resume: string;
    clearHistory: string;
  };
  settings: {
    title: string;
    general: string;
    player: string;
    audio: string;
    subtitles: string;
    files: string;
    pwa: string;
    privacy: string;
    shortcuts: string;
  };
}

const DICTIONARIES: Record<AppLanguage, UiDictionary> = {
  en: {
    nav: {
      player: "Player",
      files: "Files",
      playlists: "Playlists",
      recent: "Recent",
      favorites: "Favorites",
      settings: "Settings",
      about: "About",
      faq: "FAQ",
      home: "Home",
    },
    actions: {
      openVideo: "Open Video",
      chooseFolder: "Choose Video Folder",
      allowAccess: "Allow Access",
      maybeLater: "Maybe Later",
      installApp: "Install App",
      thisPc: "This PC",
      play: "Play",
      pause: "Pause",
      resume: "Resume",
      clearHistory: "Clear History",
    },
    settings: {
      title: "Settings",
      general: "General",
      player: "Player",
      audio: "Audio",
      subtitles: "Subtitles",
      files: "Files",
      pwa: "App & PWA",
      privacy: "Privacy & Data",
      shortcuts: "Keyboard Shortcuts",
    },
  },
  es: {
    nav: {
      player: "Reproductor",
      files: "Archivos",
      playlists: "Listas",
      recent: "Recientes",
      favorites: "Favoritos",
      settings: "Ajustes",
      about: "Acerca de",
      faq: "Preguntas",
      home: "Inicio",
    },
    actions: {
      openVideo: "Abrir Video",
      chooseFolder: "Elegir Carpeta",
      allowAccess: "Permitir Acceso",
      maybeLater: "Más Tarde",
      installApp: "Instalar App",
      thisPc: "Este Equipo",
      play: "Reproducir",
      pause: "Pausar",
      resume: "Continuar",
      clearHistory: "Borrar Historial",
    },
    settings: {
      title: "Ajustes",
      general: "General",
      player: "Reproductor",
      audio: "Audio",
      subtitles: "Subtítulos",
      files: "Archivos",
      pwa: "App y PWA",
      privacy: "Privacidad",
      shortcuts: "Atajos de Teclado",
    },
  },
  fr: {
    nav: {
      player: "Lecteur",
      files: "Fichiers",
      playlists: "Listes",
      recent: "Récents",
      favorites: "Favoris",
      settings: "Paramètres",
      about: "À propos",
      faq: "FAQ",
      home: "Accueil",
    },
    actions: {
      openVideo: "Ouvrir Vidéo",
      chooseFolder: "Choisir Dossier",
      allowAccess: "Autoriser",
      maybeLater: "Plus Tard",
      installApp: "Installer l'App",
      thisPc: "Ce PC",
      play: "Lire",
      pause: "Pause",
      resume: "Reprendre",
      clearHistory: "Effacer Historique",
    },
    settings: {
      title: "Paramètres",
      general: "Général",
      player: "Lecteur",
      audio: "Audio",
      subtitles: "Sous-titres",
      files: "Fichiers",
      pwa: "App & PWA",
      privacy: "Confidentialité",
      shortcuts: "Raccourcis Clavier",
    },
  },
  de: {
    nav: {
      player: "Player",
      files: "Dateien",
      playlists: "Wiedergabelisten",
      recent: "Zuletzt",
      favorites: "Favoriten",
      settings: "Einstellungen",
      about: "Über",
      faq: "FAQ",
      home: "Start",
    },
    actions: {
      openVideo: "Video öffnen",
      chooseFolder: "Ordner wählen",
      allowAccess: "Zugriff erlauben",
      maybeLater: "Später",
      installApp: "App installieren",
      thisPc: "Dieser PC",
      play: "Abspielen",
      pause: "Pause",
      resume: "Fortsetzen",
      clearHistory: "Verlauf löschen",
    },
    settings: {
      title: "Einstellungen",
      general: "Allgemein",
      player: "Player",
      audio: "Audio",
      subtitles: "Untertitel",
      files: "Dateien",
      pwa: "App & PWA",
      privacy: "Datenschutz",
      shortcuts: "Tastenkürzel",
    },
  },
};

export function getDictionary(lang: AppLanguage): UiDictionary {
  return DICTIONARIES[lang] ?? DICTIONARIES.en;
}
