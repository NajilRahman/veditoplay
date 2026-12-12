export interface FaqEntry {
  question: string;
  answer: string;
}

export const VEDITOPLAY_FAQS: FaqEntry[] = [
  {
    question: "What is VeditoPlay?",
    answer:
      "VeditoPlay is a free, modern, browser-based video player designed like a clean desktop media app. It lets you browse and play local video files directly from your device with customizable display modes, subtitles, playlists, and offline PWA support.",
  },
  {
    question: "Is VeditoPlay free?",
    answer:
      "Yes. VeditoPlay is 100% free to use with no subscriptions, no user accounts, no watermarks, and no feature paywalls.",
  },
  {
    question: "Does VeditoPlay upload my videos?",
    answer:
      "No. VeditoPlay plays your selected media directly in your browser using native File APIs and temporary local object URLs. Your video files stay private on your device and are never uploaded to any server.",
  },
  {
    question: "How do I open a video?",
    answer:
      "Click Open Video in the player or choose a folder in Files (This PC). You can also drag and drop local video files directly onto the player window.",
  },
  {
    question: "How do I install VeditoPlay?",
    answer:
      "Click Install App in the top toolbar or homepage on Chrome, Edge, or Android. On iPhone and iPad Safari, tap Share and choose Add to Home Screen. Once installed, VeditoPlay opens in a standalone app window.",
  },
  {
    question: "Can I use VeditoPlay offline?",
    answer:
      "Yes for the application interface. After installing or visiting once, VeditoPlay's service worker caches the app shell so it opens offline. You can then select and play local files stored on your device. Note that browser playback still depends on codecs supported by your browser.",
  },
  {
    question: "Which video formats are supported?",
    answer:
      "VeditoPlay accepts .mp4, .webm, .ogg, .ogv, .mov, .m4v, .mkv, .avi, .wmv, .3gp, .mpeg, .mpg, .ts, .m2ts, and .flv files. Actual playback compatibility depends on the video and audio codecs supported by your browser—MP4 (H.264/AAC) and WebM (VP9/Opus) have the widest support.",
  },
  {
    question: "How do I load subtitles?",
    answer:
      "Open Player Settings → Subtitles and select any .vtt or .srt subtitle file from your device, or drag and drop the subtitle file directly onto the player. SRT files are automatically converted to WebVTT in your browser, and you can adjust subtitle size, color, background, position, and delay.",
  },
  {
    question: "Does VeditoPlay require an account?",
    answer:
      "No account, login, or registration is required. Your playlists, preferences, and recently played progress are stored locally on your device.",
  },
  {
    question:
      "Can I play local videos on Windows PC or Mac for free without downloading software?",
    answer:
      "Yes. VeditoPlay runs directly in modern desktop and mobile browsers on Windows 10/11, macOS, Linux, ChromeOS, Android, and iOS—so you can play local videos immediately for free without installing an executable, or optionally install it as a lightweight PWA.",
  },
  {
    question:
      "How does VeditoPlay differ from simple browser video players?",
    answer:
      "Unlike single-file drop players, VeditoPlay includes a permission-based This PC folder explorer, persistent IndexedDB playlists and resume history, full aspect ratio and display modes (Fit, Fill, Stretch, Zoom, Center), rotation/mirroring, color filters, customizable SRT/VTT subtitles, and an offline-capable PWA shell—all free with zero uploads.",
  },
];
