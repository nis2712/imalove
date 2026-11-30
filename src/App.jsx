import { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { THEMES, DEFAULT_FEATURES, FEATURE_LABELS, createSampleCanvasImage } from './themes';
import {
  compressAndEncode,
  decodeAndDecompress,
  getCloudinaryConfig,
  saveLocalCloudinaryConfig,
  clearLocalCloudinaryConfig,
  readFileAsDataUrl,
  resizeImageSource,
  dataUrlToBlob,
  uploadToCloudinary,
  uploadCanvasJsonToCloudinary,
  isRemoteCanvasHash,
  resolveCanvasFromHash,
} from './utils/shareUtils';
import EnvelopeIntro from './components/EnvelopeIntro';
import ScratchCard from './components/ScratchCard';
import TrapQuestionCard from './components/TrapQuestionCard';

// ==========================================
// 🔧 YOUTUBE URL HELPER
// ==========================================
const extractYouTubeId = (url) => {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

const isYouTubeUrl = (url) => extractYouTubeId(url) !== null;

const getInitialViewerState = () => {
  if (typeof window === 'undefined') {
    return { mode: 'MAKER', data: null, loading: false, invalid: false, pendingHash: '' };
  }
  const hash = window.location.hash.slice(1);
  if (!hash) {
    return { mode: 'MAKER', data: null, loading: false, invalid: false, pendingHash: '' };
  }
  if (isRemoteCanvasHash(hash)) {
    return { mode: 'VIEWER', data: null, loading: true, invalid: false, pendingHash: hash };
  }
  const data = decodeAndDecompress(hash);
  if (data && typeof data === 'object' && data.image) {
    return { mode: 'VIEWER', data, loading: false, invalid: false, pendingHash: '' };
  }
  return { mode: 'MAKER', data: null, loading: false, invalid: true, pendingHash: '' };
};

// ==========================================
// 🎨 ICONS (Native SVGs)
// ==========================================
const Icon = ({ path, className, ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>{path}</svg>
);
const UploadCloud = (p) => <Icon path={<><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></>} {...p} />;
const Heart = (p) => <Icon path={<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>} {...p} />;
const Check = (p) => <Icon path={<polyline points="20 6 9 17 4 12"/>} {...p} />;
const Clock = (p) => <Icon path={<><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>} {...p} />;
const Smile = (p) => <Icon path={<><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></>} {...p} />;
const Frown = (p) => <Icon path={<><circle cx="12" cy="12" r="10"/><path d="M16 16s-1.5-2-4-2-4 2-4 2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></>} {...p} />;
const Meh = (p) => <Icon path={<><circle cx="12" cy="12" r="10"/><line x1="8" y1="15" x2="16" y2="15"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></>} {...p} />;
const Ticket = (p) => <Icon path={<><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></>} {...p} />;
const Archive = (p) => <Icon path={<><rect width="20" height="5" x="2" y="4" rx="2"/><path d="M4 9v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9"/><path d="M10 13h4"/></>} {...p} />;
const AlertCircle = (p) => <Icon path={<><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>} {...p} />;
const Share = (p) => <Icon path={<><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></>} {...p} />;
const Disc = (p) => <Icon path={<><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></>} {...p} />;
const Mail = (p) => <Icon path={<><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></>} {...p} />;
const Fingerprint = (p) => <Icon path={<><path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 4"/><path d="M5 19.5C5.5 18 6 15 6 11.5a6 6 0 0 1 12.01-1"/><path d="M9 10a3 3 0 0 1 6 0c0 1.5-.5 4-1.5 6"/><path d="M12 14v1"/><path d="M12 18.5v.5"/><path d="M20 16a6 6 0 0 1-2.5 4.5"/><path d="M8.5 17c-1 1-1.5 2.5-1.5 4"/></>} {...p} />;
const Play = (p) => <Icon path={<polygon points="5 3 19 12 5 21 5 3"/>} {...p} />;
const Pause = (p) => <Icon path={<><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></>} {...p} />;
const X = (p) => <Icon path={<><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>} {...p} />;
const Lock = (p) => <Icon path={<><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></>} {...p} />;
const Gift = (p) => <Icon path={<><polyline points="20 12 20 22 4 22 4 12"/><rect width="20" height="5" x="2" y="7"/><line x1="12" x2="12" y1="22" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></>} {...p} />;
const Copy = (p) => <Icon path={<><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></>} {...p} />;
const Sparkles = (p) => <Icon path={<><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></>} {...p} />;
const LinkIcon = (p) => <Icon path={<><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></>} {...p} />;
const Palette = (p) => <Icon path={<><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></>} {...p} />;
const Download = (p) => <Icon path={<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>} {...p} />;

// ==========================================
// 🎨 GLOBAL STYLES & ANIMATIONS
// ==========================================
const injectStyles = () => {
  const existing = document.getElementById('love-styles');
  const style = existing || document.createElement('style');
  style.id = 'love-styles';
  style.innerHTML = `
    @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&family=Caveat:wght@600;700&display=swap');
    body { font-family: 'Nunito', sans-serif; background-color: #fff1f2; margin: 0; padding: 0; overflow-x: hidden; }
    .font-handwriting { font-family: 'Caveat', cursive; letter-spacing: 0.5px; }
    
    @keyframes fallRomantic {
      0% {
        transform: translate3d(0, 0, 0) rotate(var(--rot-start, -15deg)) scale(0.75);
        opacity: 0;
      }
      8% {
        opacity: var(--max-opacity, 1);
      }
      35% {
        transform: translate3d(var(--sway-1, 24px), 36vh, 0) rotate(var(--rot-mid, 14deg)) scale(1.06);
      }
      70% {
        transform: translate3d(var(--sway-2, -20px), 74vh, 0) rotate(var(--rot-start, -12deg)) scale(1);
        opacity: var(--max-opacity, 1);
      }
      100% {
        transform: translate3d(var(--sway-3, 12px), calc(100vh + 90px), 0) rotate(var(--rot-end, 16deg)) scale(0.9);
        opacity: 0;
      }
    }
    .kangen-emoji {
      position: fixed;
      top: -56px;
      opacity: 0;
      pointer-events: none;
      z-index: 100;
      user-select: none;
      line-height: 1;
      filter: drop-shadow(0 4px 8px rgba(244, 63, 94, 0.22));
      will-change: transform, opacity;
      animation: fallRomantic cubic-bezier(0.32, 0.08, 0.68, 0.92) forwards;
    }

    @keyframes heartbeatCore {
      0%, 100% { transform: scale(0.8); opacity: 0.45; }
      12% { transform: scale(1.25); opacity: 0.92; }
      24% { transform: scale(0.92); opacity: 0.58; }
      36% { transform: scale(1.18); opacity: 0.88; }
      56% { transform: scale(0.8); opacity: 0.45; }
    }
    @keyframes heartbeatRipple {
      0% { transform: scale(0.18); opacity: 0; }
      14% { opacity: 0.85; }
      78% { transform: scale(1); opacity: 0; }
      100% { transform: scale(1); opacity: 0; }
    }
    .heartbeat-core {
      animation: heartbeatCore 2.2s ease-in-out infinite;
      will-change: transform, opacity;
    }
    .heartbeat-ring {
      background: radial-gradient(circle, rgba(255,255,255,0.5) 0%, rgba(251,113,133,0.28) 55%, rgba(255,255,255,0) 82%);
      animation: heartbeatRipple 2.2s ease-out infinite;
      will-change: transform, opacity;
    }

    @keyframes scan { 0% { top: 0%; opacity: 0;} 10% { opacity: 1;} 90% {opacity: 1;} 100% { top: 100%; opacity: 0;} }
    .scan-line { position: absolute; left: 0; right: 0; height: 4px; background: #f43f5e; box-shadow: 0 0 10px #f43f5e; animation: scan 2s linear infinite; }
  `;
  if (!existing) document.head.appendChild(style);
};

// ==========================================
// 🧩 SMART LABEL POSITIONING
// ==========================================
const getLabelPosition = (x, y) => {
  const spaceRight = 100 - x;
  const spaceLeft = x;
  const spaceBottom = 100 - y;
  const spaceTop = y;

  const directions = [
    { dir: 'right',  score: spaceRight,  min: 20 },
    { dir: 'left',   score: spaceLeft,   min: 20 },
    { dir: 'bottom', score: spaceBottom, min: 12 },
    { dir: 'top',    score: spaceTop,    min: 12 },
  ];

  const viable = directions.filter(d => d.score >= d.min);
  const best = (viable.length > 0 ? viable : directions)
    .sort((a, b) => b.score - a.score)[0].dir;

  switch (best) {
    case 'right':
      return 'left-full top-1/2 -translate-y-1/2 ml-2';
    case 'left':
      return 'right-full top-1/2 -translate-y-1/2 mr-2';
    case 'bottom':
      return 'top-full left-1/2 -translate-x-1/2 mt-2';
    case 'top':
      return 'bottom-full left-1/2 -translate-x-1/2 mb-2';
    default:
      return 'left-full top-1/2 -translate-y-1/2 ml-2';
  }
};

// ==========================================
// 🧩 MINIMALIST MARKER COMPONENT
// ==========================================
const InteractiveMarker = ({ pin, isPreview, onRemove }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const showText = isHovered || isPinned;
  const labelPos = getLabelPosition(pin.x, pin.y);

  return (
    <div 
      className="absolute z-20 group"
      style={{ left: `${pin.x}%`, top: `${pin.y}%`, transform: 'translate(-50%, -50%)', touchAction: 'manipulation' }}
      onPointerEnter={(e) => isPreview && e.pointerType === 'mouse' && setIsHovered(true)}
      onPointerLeave={(e) => isPreview && e.pointerType === 'mouse' && setIsHovered(false)}
      onClick={(e) => {
        if (!isPreview) return;
        e.stopPropagation();
        setIsPinned(prev => !prev);
      }}
    >
      <div className="relative flex items-center justify-center w-8 h-8 cursor-pointer" title={isPreview ? 'Klik untuk lihat pesan' : pin.text}>
        {isPreview ? (
          <div
            className={`relative flex items-center justify-center w-6 h-6 rounded-full transition-all duration-200 ${
              showText
                ? 'bg-rose-400/25 ring-1 ring-white/75 scale-110 shadow-[0_0_12px_rgba(244,63,94,0.4)]'
                : 'bg-rose-400/12 ring-1 ring-white/35 shadow-[0_0_8px_rgba(244,63,94,0.2)] hover:bg-rose-400/20 hover:ring-white/60'
            }`}
          >
            <span className="absolute inset-0 rounded-full border border-white/70 shadow-[0_0_6px_rgba(244,63,94,0.35)] heartbeat-ring pointer-events-none" />
            <span
              className="absolute inset-0 rounded-full border border-rose-300/75 heartbeat-ring pointer-events-none"
              style={{ animationDelay: '0.32s' }}
            />
            <span className="relative z-10 w-2 h-2 rounded-full bg-white/75 shadow-[0_0_8px_rgba(244,63,94,0.65)] blur-[0.35px] heartbeat-core pointer-events-none" />
          </div>
        ) : (
          <div className="relative z-10 w-3.5 h-3.5 rounded-full border-2 border-white/90 bg-rose-400/65 backdrop-blur-xs shadow-sm" />
        )}
      </div>
      {isPreview && showText && (
        <div className={`absolute ${labelPos} px-2.5 py-1 bg-black/55 backdrop-blur-sm rounded-lg pointer-events-none whitespace-nowrap z-30 shadow-sm`}>
          <span className="font-handwriting text-sm text-white font-bold leading-none drop-shadow-sm">{pin.text}</span>
        </div>
      )}
      {!isPreview && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 px-1.5 py-0.5 bg-black/50 text-white text-[10px] rounded backdrop-blur-sm whitespace-nowrap flex items-center gap-1">
          <span>{pin.text}</span>
          {onRemove && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(pin.id);
              }}
              className="text-rose-200 hover:text-white font-bold cursor-pointer ml-0.5"
              title="Hapus titik"
            >
              ×
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// ==========================================
// 🧩 MAIN APP COMPONENT
// ==========================================
const ROMANTIC_EMOJIS = ['❤️', '💖', '💕', '💗', '💓', '💞', '💘', '🥰', '😍', '😘', '🌹', '🌸', '✨', '🫶', '💌', '🦋', '🎀'];

export default function App() {
  useEffect(() => { injectStyles(); }, []);

  const [viewState, setViewState] = useState(() => getInitialViewerState());
  const appMode = viewState.mode;
  const viewerData = viewState.data;

  // --- Maker States ---
  const [themeId, setThemeId] = useState('pink');
  const [enabledFeatures, setEnabledFeatures] = useState({ ...DEFAULT_FEATURES });
  const [envelopeConfig, setEnvelopeConfig] = useState({
    title: 'Untuk Kamu yang Spesial 💌',
    subtitle: 'Ketuk segel di tengah untuk membuka kejutan kecil dariku',
  });
  const [scratchConfig, setScratchConfig] = useState({ coupons: true, gifts: true });

  const [image, setImage] = useState(null);
  const [pins, setPins] = useState([]);
  const [tempPin, setTempPin] = useState(null);
  const [inputText, setInputText] = useState('');

  const [musicUrl, setMusicUrl] = useState('');
  const [secretLetter, setSecretLetter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [moods, setMoods] = useState({
    happy: 'Kamu hebat! I love you 💕',
    tired: 'Istirahat ya sayang, jangan capek 🫂',
    sad: 'Sini peluk, aku selalu ada buat kamu ❤️',
  });
  const [coupons, setCoupons] = useState(['Kupon Bebas Ngambek', 'Traktir Makan Sepuasnya', 'Pijat Punggung 15 Menit']);
  const [jarReasons, setJarReasons] = useState('Senyum ngantuknya lucu, Sabar banget, Wangi parfumnya bikin kangen');
  const [giftLock, setGiftLock] = useState({
    hint: 'Tanggal jadian kita? (contoh: 12-05-2023)',
    password: '',
    gifts: ['Sepatu Baru', 'Dinner Romantis', 'Hoodie Gemas'],
  });
  const [trapQuestion, setTrapQuestion] = useState({
    question: 'Kamu kangen aku nggak? 🥺',
    yesText: 'Kangen Banget!',
    noText: 'Enggak',
    replyText: 'Yeay! Aku juga kangen banget sama kamu 🥰💕',
  });

  const [cloudinaryConfig, setCloudinaryConfig] = useState(() => getCloudinaryConfig());
  const [showCloudinaryBox, setShowCloudinaryBox] = useState(false);
  const [cloudNameInput, setCloudNameInput] = useState(() => {
    const cfg = getCloudinaryConfig();
    return cfg.source === 'local' ? cfg.cloudName : '';
  });
  const [cloudPresetInput, setCloudPresetInput] = useState(() => {
    const cfg = getCloudinaryConfig();
    return cfg.source === 'local' ? cfg.uploadPreset : '';
  });
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const [showImportBox, setShowImportBox] = useState(false);
  const [importLinkInput, setImportLinkInput] = useState('');
  const [isImportingLink, setIsImportingLink] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState(() => (
    getInitialViewerState().invalid ? 'Link kanvas cinta tidak valid 💔' : ''
  ));
  const [infoMsg, setInfoMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // --- Viewer States ---
  const [isEnvelopeOpened, setIsEnvelopeOpened] = useState(false);
  const [argoTime, setArgoTime] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [activeMood, setActiveMood] = useState(null);
  const [jarReveal, setJarReveal] = useState(null);
  const [kangenHearts, setKangenHearts] = useState([]);
  const [isKangenActive, setIsKangenActive] = useState(false);
  const kangenTimeoutsRef = useRef([]);

  const [giftLockInput, setGiftLockInput] = useState('');
  const [isGiftUnlocked, setIsGiftUnlocked] = useState(false);
  const [selectedGift, setSelectedGift] = useState(null);
  const [giftError, setGiftError] = useState(false);

  const audioRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [showLetterModal, setShowLetterModal] = useState(false);

  // Resolve active theme for Maker vs Viewer
  const activeTheme = appMode === 'VIEWER'
    ? (THEMES[viewerData?.theme] || THEMES.pink)
    : (THEMES[themeId] || THEMES.pink);

  const viewerFeatures = { ...DEFAULT_FEATURES, ...(viewerData?.enabledFeatures || {}) };
  const viewerScratch = { coupons: true, gifts: true, ...(viewerData?.scratchConfig || {}) };
  const viewerEnvelope = viewerData?.envelope || {
    title: 'Untuk Kamu yang Spesial 💌',
    subtitle: 'Ketuk segel di tengah untuk membuka kejutan kecil dariku',
  };

  // Sync theme background onto document.body and handle hash changes in the same tab
  useEffect(() => {
    document.body.style.background = activeTheme.pageStyle;
  }, [activeTheme.pageStyle]);

  useEffect(() => {
    if (!viewState.pendingHash) return;
    let cancelled = false;
    resolveCanvasFromHash(viewState.pendingHash).then((res) => {
      if (cancelled) return;
      if (res.status === 'ok') {
        setViewState({ mode: 'VIEWER', data: res.data, loading: false, invalid: false, pendingHash: '' });
      } else {
        setViewState({ mode: 'MAKER', data: null, loading: false, invalid: true, pendingHash: '' });
        setErrorMsg('Link kanvas cinta tidak valid atau gagal dimuat 💔');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [viewState.pendingHash]);

  useEffect(() => {
    const handleHashChange = () => {
      const next = getInitialViewerState();
      setViewState(next);
      setIsEnvelopeOpened(false);
      setIsGiftUnlocked(false);
      setSelectedGift(null);
      setActiveMood(null);
      setJarReveal(null);
      setIsPlaying(false);
      setIsKangenActive(false);
      setScanResult(null);
      if (next.invalid) {
        setErrorMsg('Link kanvas cinta tidak valid 💔');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Auto-dismiss notifications
  useEffect(() => {
    if (!errorMsg) return;
    const t = setTimeout(() => setErrorMsg(''), 4000);
    return () => clearTimeout(t);
  }, [errorMsg]);

  useEffect(() => {
    if (!infoMsg) return;
    const t = setTimeout(() => setInfoMsg(''), 3200);
    return () => clearTimeout(t);
  }, [infoMsg]);

  // Argo Waktu Tick (Viewer)
  useEffect(() => {
    if (appMode === 'VIEWER' && viewerData?.startDate) {
      const updateTimer = () => {
        const now = new Date();
        const start = new Date(viewerData.startDate);
        const diff = now - start;
        if (diff < 0) return;
        setArgoTime({
          d: Math.floor(diff / (1000 * 60 * 60 * 24)),
          h: Math.floor((diff / (1000 * 60 * 60)) % 24),
          m: Math.floor((diff / 1000 / 60) % 60),
          s: Math.floor((diff / 1000) % 60),
        });
      };
      updateTimer();
      const timer = setInterval(updateTimer, 1000);
      return () => clearInterval(timer);
    }
  }, [appMode, viewerData]);

  // Foto Handler (auto-upload ke Cloudinary jika dikonfigurasi, fallback kompresi lokal)
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Ukuran foto maksimal 5MB!');
      return;
    }

    const hasCloudinary = Boolean(cloudinaryConfig.cloudName && cloudinaryConfig.uploadPreset);
    setErrorMsg('');

    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      if (hasCloudinary) {
        setIsUploadingImage(true);
        const { blob, dataUrl } = await resizeImageSource(rawDataUrl, 1000, 0.84);
        try {
          const secureUrl = await uploadToCloudinary(blob, cloudinaryConfig);
          setImage(secureUrl);
          setInfoMsg('Foto terupload ke Cloudinary! Link bakal ringkas ☁️✨');
        } catch (uploadErr) {
          console.error('Cloudinary upload error:', uploadErr);
          const fallback = await resizeImageSource(rawDataUrl, 600, 0.4);
          setImage(fallback.dataUrl || dataUrl);
          setErrorMsg(`Upload Cloudinary gagal (${uploadErr.message}). Memakai mode offline sementara.`);
        } finally {
          setIsUploadingImage(false);
        }
      } else {
        const { dataUrl } = await resizeImageSource(rawDataUrl, 600, 0.4);
        setImage(dataUrl);
      }
    } catch (err) {
      console.error(err);
      setIsUploadingImage(false);
      setErrorMsg('Gagal memproses foto.');
    }
  };

  const handleUseImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      setErrorMsg('Masukkan URL gambar yang valid (diawali http:// atau https://).');
      return;
    }
    setImage(trimmed);
    setImageUrlInput('');
    setErrorMsg('');
    setInfoMsg('URL foto terpasang! Link bakal pendek & QR Code aktif ✨');
  };

  const handleSaveCloudinary = () => {
    const cname = cloudNameInput.trim();
    const cpreset = cloudPresetInput.trim();
    if (!cname || !cpreset) {
      setErrorMsg('Isi Cloud Name dan Unsigned Upload Preset Cloudinary.');
      return;
    }
    saveLocalCloudinaryConfig(cname, cpreset);
    setCloudinaryConfig(getCloudinaryConfig());
    setShowCloudinaryBox(false);
    setErrorMsg('');
    setInfoMsg('Cloudinary aktif! Foto akan di-upload otomatis ☁️');
  };

  const handleClearCloudinary = () => {
    clearLocalCloudinaryConfig();
    setCloudNameInput('');
    setCloudPresetInput('');
    setCloudinaryConfig(getCloudinaryConfig());
    setInfoMsg('Konfigurasi Cloudinary lokal dihapus.');
  };

  const handleImageClick = (e) => {
    if (appMode !== 'MAKER' || !image) return;
    const rect = e.target.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setTempPin({ x, y });
    setInputText('');
  };

  const savePin = () => {
    if (inputText.trim()) {
      setPins([...pins, { id: Date.now().toString(), x: tempPin.x, y: tempPin.y, text: inputText.trim() }]);
    }
    setTempPin(null);
  };

  const removePin = (id) => {
    setPins(pins.filter(p => p.id !== id));
  };

  // A5: Isi Contoh Otomatis
  const handleFillSample = () => {
    if (!image) {
      setImage(createSampleCanvasImage());
      setPins([
        { id: `sample-1-${Date.now()}`, x: 50, y: 38, text: 'Senyummu favoritku ✨' },
        { id: `sample-2-${Date.now()}`, x: 50, y: 67, text: 'Selalu sama kamu ya 💕' },
      ]);
    }
    const sampleDate = new Date();
    sampleDate.setFullYear(sampleDate.getFullYear() - 1);
    setStartDate(sampleDate.toISOString().split('T')[0]);
    setSecretLetter(
      'Hai sayang,\n\nTerima kasih ya sudah selalu ada di sampingku, sabar sama semua tingkahku, dan bikin hari-hariku terasa jauh lebih hangat.\n\nSemoga kita terus tumbuh bareng sampai nanti. I love you more than words can say 💕'
    );
    setEnvelopeConfig({
      title: 'Untuk Kamu yang Tersayang 💌',
      subtitle: 'Ketuk segel hati ini untuk membuka kenangan kita',
    });
    setGiftLock({
      hint: 'Kata rahasia kita? (clue: sayang)',
      password: 'sayang',
      gifts: ['Dinner Romantis Berdua', 'Staycation Weekend', 'Hadiah Kejutan Spesial'],
    });
    setTrapQuestion({
      question: 'Kamu kangen aku nggak? 🥺',
      yesText: 'Kangen Banget!',
      noText: 'Enggak',
      replyText: 'Yeay! Aku juga kangen banget sama kamu 🥰💕',
    });
    setErrorMsg('');
    setInfoMsg('Contoh otomatis berhasil diisi! ✨');
  };

  // A5: Muat & Edit Ulang dari Link Lama (#c:, #z:, atau legacy)
  const handleImportFromLink = async () => {
    const raw = importLinkInput.trim();
    if (!raw) {
      setErrorMsg('Tempelkan link kanvas terlebih dahulu.');
      return;
    }
    const hashPart = raw.includes('#') ? raw.split('#').pop().trim() : raw;
    setIsImportingLink(true);
    setErrorMsg('');
    const resolved = await resolveCanvasFromHash(hashPart);
    setIsImportingLink(false);

    if (resolved.status !== 'ok' || !resolved.data) {
      setErrorMsg('Link tidak valid atau data kanvas rusak 💔');
      return;
    }
    const decoded = resolved.data;

    setImage(decoded.image);
    setPins(Array.isArray(decoded.pins) ? decoded.pins : []);
    setMusicUrl(decoded.musicUrl || '');
    setSecretLetter(decoded.secretLetter || '');
    setStartDate(decoded.startDate || '');
    if (decoded.moods) setMoods(decoded.moods);
    if (Array.isArray(decoded.coupons)) setCoupons(decoded.coupons);
    if (typeof decoded.jarReasons === 'string') setJarReasons(decoded.jarReasons);
    if (decoded.giftLock) setGiftLock(decoded.giftLock);
    setThemeId(THEMES[decoded.theme] ? decoded.theme : 'pink');
    setEnabledFeatures({ ...DEFAULT_FEATURES, ...(decoded.enabledFeatures || {}) });
    if (decoded.envelope) setEnvelopeConfig(decoded.envelope);
    if (decoded.scratchConfig) {
      setScratchConfig({
        coupons: decoded.scratchConfig.coupons ?? true,
        gifts: decoded.scratchConfig.gifts ?? true,
      });
    }
    if (decoded.trapQuestion) setTrapQuestion(decoded.trapQuestion);

    setShowImportBox(false);
    setImportLinkInput('');
    setErrorMsg('');
    setInfoMsg('Kanvas berhasil dimuat! Silakan edit ulang ✨');
  };

  const toggleFeature = (key) => {
    setEnabledFeatures(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Simpan & Generate Link Super Pendek (Cloudinary JSON -> fallback lz-string)
  const handleSaveAndShare = async () => {
    if (!image) return setErrorMsg('Foto wajib diisi!');
    if (enabledFeatures.timer && !startDate) return setErrorMsg('Tanggal mulai wajib diisi!');
    if (enabledFeatures.giftLock && !giftLock.password.trim()) return setErrorMsg('Password Kado wajib diisi!');

    setIsSaving(true);
    setErrorMsg('');
    try {
      let finalImage = image;
      const hasCloudinary = Boolean(cloudinaryConfig.cloudName && cloudinaryConfig.uploadPreset);
      // If image is still a base64 data URL (e.g. from sample preset) and Cloudinary is configured, upload it now
      if (hasCloudinary && finalImage.startsWith('data:image/')) {
        try {
          const blob = await dataUrlToBlob(finalImage);
          finalImage = await uploadToCloudinary(blob, cloudinaryConfig);
          setImage(finalImage);
        } catch (uploadErr) {
          console.warn('Auto-upload sample/data URL to Cloudinary failed:', uploadErr);
        }
      }

      const compactPins = pins.map((p) => ({
        id: p.id,
        x: Math.round(p.x * 10) / 10,
        y: Math.round(p.y * 10) / 10,
        text: p.text,
      }));

      const canvasData = {
        image: finalImage,
        pins: compactPins,
        startDate: enabledFeatures.timer ? startDate : '',
        moods,
        coupons,
        jarReasons,
        musicUrl: musicUrl.trim(),
        secretLetter,
        ...(enabledFeatures.giftLock ? { giftLock } : {}),
        theme: themeId,
        enabledFeatures,
        ...(enabledFeatures.envelope ? { envelope: envelopeConfig } : {}),
        scratchConfig,
        ...(enabledFeatures.trapQuestion ? { trapQuestion } : {}),
      };

      let encoded = '';
      if (hasCloudinary && !finalImage.startsWith('data:image/')) {
        try {
          encoded = await uploadCanvasJsonToCloudinary(canvasData, cloudinaryConfig);
        } catch (cloudJsonErr) {
          console.warn('Cloudinary short-link JSON upload failed, using URL compression fallback:', cloudJsonErr);
        }
      }

      if (!encoded) {
        encoded = compressAndEncode(canvasData);
      }

      if (!encoded) {
        setErrorMsg('Gagal mengenkode data.');
        setIsSaving(false);
        return;
      }

      if (encoded.length > 1500000) {
        setErrorMsg('Data terlalu besar! Aktifkan Cloudinary atau pakai foto yang lebih kecil.');
        setIsSaving(false);
        return;
      }

      const newUrl = `${window.location.origin}${window.location.pathname}#${encoded}`;
      if (newUrl.length <= 2850) {
        try {
          const qr = await QRCode.toDataURL(newUrl, {
            width: 240,
            margin: 2,
            errorCorrectionLevel: newUrl.length > 1800 ? 'L' : 'M',
            color: { dark: '#e11d48', light: '#ffffff' },
          });
          setQrDataUrl(qr);
        } catch (qrErr) {
          console.warn('QR generation skipped:', qrErr);
          setQrDataUrl('');
        }
      } else {
        setQrDataUrl('');
      }
      setShareUrl(newUrl);
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menyimpan data.');
    }
    setIsSaving(false);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = shareUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Interaksi Viewer — Continuous Kangen Rain Toggle
  const spawnKangenWave = (count = 5, maxDelay = 0.35) => {
    const batchId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newParticles = Array.from({ length: count }).map((_, i) => {
      const swayBase = 18 + Math.random() * 34;
      const dir = Math.random() > 0.5 ? 1 : -1;
      return {
        id: `${batchId}-${i}`,
        emoji: ROMANTIC_EMOJIS[Math.floor(Math.random() * ROMANTIC_EMOJIS.length)],
        left: 1 + Math.random() * 95,
        duration: 2.8 + Math.random() * 2.2,
        delay: Math.random() * maxDelay,
        size: 1.25 + Math.random() * 1.35,
        maxOpacity: (0.78 + Math.random() * 0.22).toFixed(2),
        sway1: Math.round(dir * swayBase),
        sway2: Math.round(-dir * swayBase * 0.85),
        sway3: Math.round(dir * swayBase * 0.45),
        rotStart: Math.round((Math.random() - 0.5) * 36),
        rotMid: Math.round((Math.random() - 0.5) * 44),
        rotEnd: Math.round((Math.random() - 0.5) * 36),
      };
    });
    const idSet = new Set(newParticles.map(p => p.id));
    setKangenHearts(prev => [...prev, ...newParticles]);
    const lifetimeMs = Math.ceil((5.0 + maxDelay) * 1000) + 300;
    const tid = setTimeout(() => {
      setKangenHearts(prev => prev.filter(item => !idSet.has(item.id)));
      kangenTimeoutsRef.current = kangenTimeoutsRef.current.filter(t => t !== tid);
    }, lifetimeMs);
    kangenTimeoutsRef.current.push(tid);
  };

  useEffect(() => {
    if (!isKangenActive) return;
    const interval = setInterval(() => {
      spawnKangenWave(5, 0.35);
    }, 420);
    return () => clearInterval(interval);
  }, [isKangenActive]);

  useEffect(() => {
    return () => {
      kangenTimeoutsRef.current.forEach(clearTimeout);
      kangenTimeoutsRef.current = [];
    };
  }, []);

  const toggleKangen = () => {
    const next = !isKangenActive;
    setIsKangenActive(next);
    if (next) {
      spawnKangenWave(18, 0.9);
    }
  };

  const openJar = () => {
    const reasonsArray = viewerData.jarReasons.split(',').map(s => s.trim()).filter(Boolean);
    if (reasonsArray.length > 0) {
      const random = reasonsArray[Math.floor(Math.random() * reasonsArray.length)];
      setJarReveal(random);
      setTimeout(() => setJarReveal(null), 4000);
    }
  };

  const startMusicPlayback = () => {
    if (!viewerFeatures.music || !viewerData?.musicUrl) return;
    const ytId = extractYouTubeId(viewerData.musicUrl);
    if (ytId) {
      if (ytPlayerRef.current?.contentWindow) {
        try {
          ytPlayerRef.current.contentWindow.postMessage(
            JSON.stringify({ event: 'command', func: 'playVideo', args: '' }),
            '*'
          );
          setIsPlaying(true);
        } catch (e) {
          console.log('YT start error', e);
        }
      }
    } else if (audioRef.current) {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(e => console.log('Audio play blocked', e));
    }
  };

  const toggleMusic = () => {
    const ytId = extractYouTubeId(viewerData?.musicUrl);
    if (ytId) {
      if (ytPlayerRef.current?.contentWindow) {
        try {
          const func = isPlaying ? 'pauseVideo' : 'playVideo';
          ytPlayerRef.current.contentWindow.postMessage(
            JSON.stringify({ event: 'command', func, args: '' }),
            '*'
          );
          setIsPlaying(!isPlaying);
        } catch (e) {
          console.log('YT control error', e);
        }
      }
    } else {
      if (!audioRef.current) return;
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(e => console.log('Audio play blocked', e));
      }
    }
  };

  const startScan = () => {
    setScanResult('scanning');
    setTimeout(() => setScanResult('done'), 2000);
  };

  const handleUnlockGift = () => {
    if (giftLockInput.toLowerCase().trim() === viewerData.giftLock?.password.toLowerCase().trim()) {
      setIsGiftUnlocked(true);
      setGiftError(false);
    } else {
      setGiftError(true);
      setTimeout(() => setGiftError(false), 2500);
    }
  };

  // ==========================================
  // 🖥️ UI RENDER
  // ==========================================
  if (appMode === 'LOADING') {
    return <div className="min-h-screen flex items-center justify-center text-pink-400 font-bold">Memuat...</div>;
  }

  return (
    <div
      style={{ background: activeTheme.pageStyle }}
      className={`min-h-screen ${activeTheme.pageBg} flex flex-col relative overflow-x-hidden transition-colors duration-500`}
    >
      
      {kangenHearts.map(h => (
        <span
          key={h.id}
          className="kangen-emoji"
          aria-hidden="true"
          style={{
            left: `${h.left}%`,
            fontSize: `${h.size}rem`,
            animationDuration: `${h.duration}s`,
            animationDelay: `${h.delay}s`,
            '--max-opacity': h.maxOpacity,
            '--sway-1': `${h.sway1}px`,
            '--sway-2': `${h.sway2}px`,
            '--sway-3': `${h.sway3}px`,
            '--rot-start': `${h.rotStart}deg`,
            '--rot-mid': `${h.rotMid}deg`,
            '--rot-end': `${h.rotEnd}deg`,
          }}
        >
          {h.emoji}
        </span>
      ))}

      <header className="p-4 flex items-center justify-center relative z-10 w-full max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className={`${activeTheme.buttonPrimary} p-2 rounded-xl`}>
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <span className={`text-xl md:text-2xl font-bold tracking-tight font-handwriting ${activeTheme.accentText}`}>LoveCanvas</span>
        </div>
      </header>

      {errorMsg && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-500/95 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg backdrop-blur flex items-center gap-2">
          <AlertCircle className="w-4 h-4"/> {errorMsg}
        </div>
      )}

      {infoMsg && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-emerald-500/95 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg backdrop-blur flex items-center gap-2">
          <Check className="w-4 h-4"/> {infoMsg}
        </div>
      )}

      {/* ==================================== */}
      {/* 🛠️ MAKER MODE                       */}
      {/* ==================================== */}
      {appMode === 'MAKER' && !shareUrl && (
        <main className="flex-1 w-full max-w-6xl mx-auto p-4 lg:p-8 flex flex-col gap-6 z-10 pb-20">
          
          {/* A5: Quick Utilities Toolbar (Fill Sample & Edit from Link) */}
          <div className={`${activeTheme.glassPanel} p-4 rounded-3xl flex flex-col gap-3`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className={`text-sm font-extrabold ${activeTheme.headingText}`}>Studio Pembuat Kanvas Cinta</h1>
                <p className={`text-xs ${activeTheme.mutedText}`}>Atur tema, pilih fitur yang ingin ditampilkan, lalu bagikan link atau QR.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleFillSample}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all border ${activeTheme.badge} hover:opacity-90`}
                >
                  <Sparkles className="w-3.5 h-3.5" /> Isi Contoh Otomatis
                </button>
                <button
                  type="button"
                  onClick={() => setShowImportBox(prev => !prev)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all border ${activeTheme.subSurface} hover:opacity-90`}
                >
                  <LinkIcon className="w-3.5 h-3.5" /> Edit Ulang dari Link
                </button>
              </div>
            </div>

            {showImportBox && (
              <div className={`p-3 rounded-2xl border flex flex-col sm:flex-row gap-2 ${activeTheme.subSurface}`}>
                <input
                  type="text"
                  value={importLinkInput}
                  onChange={(e) => setImportLinkInput(e.target.value)}
                  placeholder="Tempelkan link LoveCanvas lama di sini (https://.../#...)"
                  className={`flex-1 px-3 py-2 rounded-xl border outline-none text-xs ${activeTheme.inputSurface}`}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleImportFromLink}
                    disabled={isImportingLink}
                    className={`${activeTheme.buttonPrimary} px-4 py-2 text-xs rounded-xl cursor-pointer disabled:opacity-60`}
                  >
                    {isImportingLink ? 'Memuat...' : 'Muat Link'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowImportBox(false)}
                    className={`px-3 py-2 text-xs rounded-xl border cursor-pointer ${activeTheme.subSurface}`}
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* A2 Theme Picker + A3 Feature Toggles + B1 Envelope Config */}
          <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem] space-y-5`}>
            {/* A2: Themes */}
            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <Palette className={`w-4 h-4 ${activeTheme.accentText}`} />
                <h2 className={`text-sm font-bold ${activeTheme.accentText}`}>Pilih Tema Tampilan</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {Object.values(THEMES).map((t) => {
                  const selected = themeId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeId(t.id)}
                      className={`p-2.5 rounded-2xl border text-left flex items-center gap-2.5 cursor-pointer transition-all ${
                        selected
                          ? `${activeTheme.badge} ring-2 ring-current/40 shadow-sm`
                          : `${activeTheme.subSurface} opacity-80 hover:opacity-100`
                      }`}
                    >
                      <span className={`w-5 h-5 rounded-full bg-gradient-to-br ${t.swatch} shrink-0 border border-white/60 shadow-xs`} />
                      <span className="text-xs font-bold truncate">{t.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* A3: Feature Toggles */}
            <div className="pt-3 border-t border-current/10">
              <h2 className={`text-sm font-bold mb-2.5 ${activeTheme.accentText}`}>Aktifkan / Matikan Fitur Preview</h2>
              <div className="flex flex-wrap gap-2">
                {FEATURE_LABELS.map(({ key, label }) => {
                  const isOn = enabledFeatures[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleFeature(key)}
                      aria-pressed={isOn}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition-all ${
                        isOn
                          ? `${activeTheme.badge} shadow-xs`
                          : `${activeTheme.subSurface} opacity-50 line-through`
                      }`}
                    >
                      {isOn && <Check className="w-3 h-3 shrink-0" />}
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* B1: Envelope Intro Settings (shown when envelope feature is ON) */}
            {enabledFeatures.envelope && (
              <div className={`p-3.5 rounded-2xl border ${activeTheme.subSurface}`}>
                <p className={`text-xs font-bold mb-2 ${activeTheme.accentText}`}>💌 Pengaturan Amplop Pembuka (Intro Sebelum Kanvas Terbuka)</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={envelopeConfig.title}
                    onChange={(e) => setEnvelopeConfig({ ...envelopeConfig, title: e.target.value })}
                    placeholder="Judul Amplop (mis: Untuk Sayangku 💌)"
                    className={`w-full p-2.5 rounded-xl border outline-none text-xs ${activeTheme.inputSurface}`}
                  />
                  <input
                    type="text"
                    value={envelopeConfig.subtitle}
                    onChange={(e) => setEnvelopeConfig({ ...envelopeConfig, subtitle: e.target.value })}
                    placeholder="Subjudul / Petunjuk"
                    className={`w-full p-2.5 rounded-xl border outline-none text-xs ${activeTheme.inputSurface}`}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Main 2-Column Editor Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              {/* 1. Foto & Pin */}
              <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem]`}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h2 className={`text-lg font-bold ${activeTheme.accentText}`}>1. Foto Utama & Titik Rahasia</h2>
                  {cloudinaryConfig.source !== 'none' ? (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 border border-emerald-400/30 flex items-center gap-1">
                      ☁️ Cloudinary Aktif
                      {cloudinaryConfig.source === 'local' && (
                        <button
                          type="button"
                          onClick={() => setShowCloudinaryBox(prev => !prev)}
                          className="underline ml-1 cursor-pointer"
                        >
                          Ubah
                        </button>
                      )}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowCloudinaryBox(prev => !prev)}
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border cursor-pointer ${activeTheme.badge}`}
                    >
                      ☁️ Set Cloudinary (Link Pendek)
                    </button>
                  )}
                </div>
                <p className={`text-xs mb-3 ${activeTheme.mutedText}`}>
                  {cloudinaryConfig.source !== 'none'
                    ? 'Upload foto (otomatis ke Cloudinary agar link pendek & QR aktif), lalu klik foto untuk tambah pesan.'
                    : 'Upload foto atau tempel URL foto agar link ringkas & QR Code bisa di-scan.'}
                </p>

                {showCloudinaryBox && (
                  <div className={`p-3 rounded-2xl border mb-3 space-y-2 ${activeTheme.subSurface}`}>
                    <p className={`text-[11px] font-bold ${activeTheme.headingText}`}>
                      Pengaturan Cloudinary Unsigned Upload
                    </p>
                    <p className={`text-[10px] leading-relaxed ${activeTheme.mutedText}`}>
                      Buat preset gratis (Signing Mode: <strong>Unsigned</strong>) di Cloudinary Settings → Upload, lalu isi di bawah atau di env <code>VITE_CLOUDINARY_CLOUD_NAME</code> &amp; <code>VITE_CLOUDINARY_UPLOAD_PRESET</code>.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={cloudNameInput}
                        onChange={(e) => setCloudNameInput(e.target.value)}
                        placeholder="Cloud Name (mis: dxyz123)"
                        className={`w-full p-2 rounded-xl border outline-none text-xs ${activeTheme.inputSurface}`}
                      />
                      <input
                        type="text"
                        value={cloudPresetInput}
                        onChange={(e) => setCloudPresetInput(e.target.value)}
                        placeholder="Unsigned Upload Preset"
                        className={`w-full p-2 rounded-xl border outline-none text-xs ${activeTheme.inputSurface}`}
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleSaveCloudinary}
                        className={`${activeTheme.buttonPrimary} px-3.5 py-1.5 text-xs rounded-xl cursor-pointer`}
                      >
                        Simpan Cloudinary
                      </button>
                      {cloudinaryConfig.source === 'local' && (
                        <button
                          type="button"
                          onClick={handleClearCloudinary}
                          className="px-3 py-1.5 text-xs rounded-xl border border-red-300 text-red-500 font-bold cursor-pointer"
                        >
                          Hapus
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowCloudinaryBox(false)}
                        className={`px-3 py-1.5 text-xs rounded-xl border cursor-pointer ${activeTheme.subSurface}`}
                      >
                        Tutup
                      </button>
                    </div>
                  </div>
                )}

                {!image ? (
                  <>
                    <div className={`w-full h-52 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-colors ${activeTheme.subSurface}`} onClick={() => !isUploadingImage && document.getElementById('file-upload').click()}>
                      <UploadCloud className={`w-10 h-10 mb-2 ${activeTheme.accentText} ${isUploadingImage ? 'animate-bounce' : ''}`}/>
                      <span className={`text-sm font-bold ${activeTheme.headingText}`}>
                        {isUploadingImage ? 'Mengupload ke Cloudinary...' : 'Pilih Foto (Max 5MB)'}
                      </span>
                      <input id="file-upload" type="file" className="hidden" accept="image/*" onChange={handleFileUpload} disabled={isUploadingImage} />
                    </div>
                    <div className="flex gap-2 mt-2.5">
                      <input
                        type="text"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleUseImageUrl()}
                        placeholder="Atau tempel URL foto langsung (https://...)"
                        className={`flex-1 p-2 rounded-xl border outline-none text-xs ${activeTheme.inputSurface}`}
                      />
                      <button
                        type="button"
                        onClick={handleUseImageUrl}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${activeTheme.badge}`}
                      >
                        Pakai URL
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="relative rounded-2xl overflow-hidden bg-black/10 flex justify-center w-full max-h-[400px]">
                    <img src={image} alt="Canvas" className="max-w-full h-auto object-contain cursor-crosshair" onClick={handleImageClick} draggable={false} />
                    {pins.map(pin => <InteractiveMarker key={pin.id} pin={pin} isPreview={false} onRemove={removePin} />)}
                    {tempPin && (
                      <div className="absolute z-40 flex items-center justify-center shadow-lg bg-white/95 backdrop-blur rounded-xl border border-pink-200 p-1.5" style={{ left: `${Math.min(Math.max(tempPin.x, 10), 90)}%`, top: `${Math.min(Math.max(tempPin.y, 10), 90)}%`, transform: 'translate(-50%, -120%)' }}>
                        <input type="text" autoFocus value={inputText} onChange={(e) => setInputText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && savePin()} placeholder="Pesan..." className="w-28 px-2 py-1 text-xs bg-transparent outline-none font-handwriting text-gray-700 font-bold" />
                        <button onClick={savePin} className="p-1 bg-pink-100 text-pink-500 rounded hover:bg-pink-200 cursor-pointer"><Check className="w-3 h-3"/></button>
                      </div>
                    )}
                    <button onClick={() => {setImage(null); setPins([]);}} className="absolute top-2 right-2 bg-white/85 p-2 rounded-full shadow hover:bg-white text-xs font-bold text-red-500 cursor-pointer">Ganti Foto</button>
                  </div>
                )}
              </div>

              {/* 2. Music URL */}
              <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem] transition-opacity ${!enabledFeatures.music ? 'opacity-50' : ''}`}>
                <div className="flex items-center justify-between mb-1">
                  <h2 className={`text-lg font-bold ${activeTheme.accentText}`}>2. Lagu Kita (Music)</h2>
                  {!enabledFeatures.music && <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${activeTheme.subSurface}`}>Nonaktif</span>}
                </div>
                <p className={`text-xs mb-3 ${activeTheme.mutedText}`}>Paste link YouTube atau link MP3 langsung (kosongkan jika tanpa lagu).</p>
                <input type="text" value={musicUrl} onChange={e => setMusicUrl(e.target.value)} className={`w-full p-3 rounded-xl border outline-none text-xs ${activeTheme.inputSurface}`} placeholder="https://youtube.com/watch?v=... atau link MP3" />
                {musicUrl && isYouTubeUrl(musicUrl) && (
                  <div className="mt-2 flex items-center gap-2 text-xs text-emerald-500 font-bold">
                    <Check className="w-3 h-3"/> YouTube terdeteksi ✨
                  </div>
                )}
              </div>

              {/* 3. Secret Letter */}
              <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem] transition-opacity ${!enabledFeatures.letter ? 'opacity-50' : ''}`}>
                <div className="flex items-center justify-between mb-1">
                  <h2 className={`text-lg font-bold ${activeTheme.accentText}`}>3. Surat Cinta Rahasia</h2>
                  {!enabledFeatures.letter && <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${activeTheme.subSurface}`}>Nonaktif</span>}
                </div>
                <p className={`text-xs mb-3 ${activeTheme.mutedText}`}>Tulis pesan panjang untuknya.</p>
                <textarea value={secretLetter} onChange={e => setSecretLetter(e.target.value)} className={`w-full p-3 h-28 rounded-xl border outline-none text-sm resize-none font-handwriting ${activeTheme.inputSurface}`} placeholder="Dear sayang..."></textarea>
              </div>

              {/* 4. Argo Waktu */}
              <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem] transition-opacity ${!enabledFeatures.timer ? 'opacity-50' : ''}`}>
                <div className="flex items-center justify-between mb-1">
                  <h2 className={`text-lg font-bold ${activeTheme.accentText}`}>4. Waktu Bersama</h2>
                  {!enabledFeatures.timer && <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${activeTheme.subSurface}`}>Nonaktif</span>}
                </div>
                <p className={`text-xs mb-3 ${activeTheme.mutedText}`}>Tanggal jadian / pertama ketemu?</p>
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className={`w-full p-3 rounded-xl border outline-none text-sm font-bold ${activeTheme.inputSurface}`} />
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {/* 5. Cek Mood */}
              <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem] transition-opacity ${!enabledFeatures.mood ? 'opacity-50' : ''}`}>
                <div className="flex items-center justify-between mb-1">
                  <h2 className={`text-lg font-bold ${activeTheme.accentText}`}>5. Cek Mood</h2>
                  {!enabledFeatures.mood && <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${activeTheme.subSurface}`}>Nonaktif</span>}
                </div>
                <div className="space-y-2 mt-2">
                  <div className="flex items-center gap-2"><Smile className="text-green-500 w-5 h-5 shrink-0"/><input type="text" value={moods.happy} onChange={e=>setMoods({...moods, happy: e.target.value})} className={`flex-1 p-2 text-xs rounded-lg border outline-none ${activeTheme.inputSurface}`} /></div>
                  <div className="flex items-center gap-2"><Meh className="text-orange-400 w-5 h-5 shrink-0"/><input type="text" value={moods.tired} onChange={e=>setMoods({...moods, tired: e.target.value})} className={`flex-1 p-2 text-xs rounded-lg border outline-none ${activeTheme.inputSurface}`} /></div>
                  <div className="flex items-center gap-2"><Frown className="text-blue-400 w-5 h-5 shrink-0"/><input type="text" value={moods.sad} onChange={e=>setMoods({...moods, sad: e.target.value})} className={`flex-1 p-2 text-xs rounded-lg border outline-none ${activeTheme.inputSurface}`} /></div>
                </div>
              </div>

              {/* 6. Kupon */}
              <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem] transition-opacity ${!enabledFeatures.coupons ? 'opacity-50' : ''}`}>
                <div className="flex items-center justify-between mb-1">
                  <h2 className={`text-lg font-bold ${activeTheme.accentText}`}>6. Kupon Bucin</h2>
                  {!enabledFeatures.coupons && <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${activeTheme.subSurface}`}>Nonaktif</span>}
                </div>
                <div className="space-y-2 mt-2">
                  {[0,1,2].map(i => <input key={i} type="text" value={coupons[i]} onChange={e => {const newC = [...coupons]; newC[i] = e.target.value; setCoupons(newC);}} className={`w-full p-2 text-xs rounded-lg border outline-none ${activeTheme.inputSurface}`} />)}
                </div>
                <label className={`mt-3 flex items-center gap-2 text-xs font-bold cursor-pointer ${activeTheme.mutedText}`}>
                  <input
                    type="checkbox"
                    checked={scratchConfig.coupons}
                    onChange={(e) => setScratchConfig({ ...scratchConfig, coupons: e.target.checked })}
                    className="accent-pink-500 w-4 h-4 rounded cursor-pointer"
                  />
                  <span>Mode Kartu Gosok (Scratch-to-Reveal) ✨</span>
                </label>
              </div>

              {/* 7. Jar */}
              <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem] transition-opacity ${!enabledFeatures.jar ? 'opacity-50' : ''}`}>
                <div className="flex items-center justify-between mb-1">
                  <h2 className={`text-lg font-bold ${activeTheme.accentText}`}>7. Jar of Love</h2>
                  {!enabledFeatures.jar && <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${activeTheme.subSurface}`}>Nonaktif</span>}
                </div>
                <p className={`text-xs mb-2 ${activeTheme.mutedText}`}>Alasan sayang (pisahkan dengan koma).</p>
                <textarea value={jarReasons} onChange={e => setJarReasons(e.target.value)} className={`w-full p-2 h-16 rounded-xl border outline-none text-xs resize-none ${activeTheme.inputSurface}`}></textarea>
              </div>

              {/* 8. Secret Gift Lock */}
              <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem] transition-opacity ${!enabledFeatures.giftLock ? 'opacity-50' : ''}`}>
                <div className="flex items-center justify-between mb-1">
                  <h2 className={`text-lg font-bold ${activeTheme.accentText}`}>8. Kado Rahasia (Terkunci)</h2>
                  {!enabledFeatures.giftLock && <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${activeTheme.subSurface}`}>Nonaktif</span>}
                </div>
                <p className={`text-xs mb-3 ${activeTheme.mutedText}`}>Dia harus masukin password buat buka kado.</p>
                <input type="text" value={giftLock.hint} onChange={e => setGiftLock({...giftLock, hint: e.target.value})} className={`w-full p-2 mb-2 text-xs rounded-lg border outline-none ${activeTheme.inputSurface}`} placeholder="Pertanyaan / Clue" />
                <input type="text" value={giftLock.password} onChange={e => setGiftLock({...giftLock, password: e.target.value})} className={`w-full p-2 mb-2 text-xs rounded-lg border outline-none font-bold ${activeTheme.inputSurface}`} placeholder="Jawaban Password-nya" />
                <div className="space-y-2 mt-2 pt-2 border-t border-current/10">
                  <p className={`text-xs font-bold ${activeTheme.accentText}`}>Pilihan Hadiah (Isi 3):</p>
                  {[0,1,2].map(i => <input key={i} type="text" value={giftLock.gifts[i]} onChange={e => {const newG = [...giftLock.gifts]; newG[i] = e.target.value; setGiftLock({...giftLock, gifts: newG});}} placeholder={`Kado ${i+1}`} className={`w-full p-2 text-xs rounded-lg border outline-none ${activeTheme.inputSurface}`} />)}
                </div>
                <label className={`mt-3 flex items-center gap-2 text-xs font-bold cursor-pointer ${activeTheme.mutedText}`}>
                  <input
                    type="checkbox"
                    checked={scratchConfig.gifts}
                    onChange={(e) => setScratchConfig({ ...scratchConfig, gifts: e.target.checked })}
                    className="accent-pink-500 w-4 h-4 rounded cursor-pointer"
                  />
                  <span>Mode Kartu Gosok Misteri saat dibuka ✨</span>
                </label>
              </div>

              {/* 9. Trap Question */}
              <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem] transition-opacity ${!enabledFeatures.trapQuestion ? 'opacity-50' : ''}`}>
                <div className="flex items-center justify-between mb-1">
                  <h2 className={`text-lg font-bold ${activeTheme.accentText}`}>9. Pertanyaan Jebakan 😜</h2>
                  {!enabledFeatures.trapQuestion && <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${activeTheme.subSurface}`}>Nonaktif</span>}
                </div>
                <p className={`text-xs mb-3 ${activeTheme.mutedText}`}>Tombol negatif bakal kabur & mengecil saat mau diklik!</p>
                <input
                  type="text"
                  value={trapQuestion.question}
                  onChange={e => setTrapQuestion({ ...trapQuestion, question: e.target.value })}
                  placeholder="Pertanyaan (mis: Kamu kangen aku nggak?)"
                  className={`w-full p-2 mb-2 text-xs rounded-lg border outline-none font-bold ${activeTheme.inputSurface}`}
                />
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <input
                    type="text"
                    value={trapQuestion.yesText}
                    onChange={e => setTrapQuestion({ ...trapQuestion, yesText: e.target.value })}
                    placeholder="Tombol Ya (membesar)"
                    className={`w-full p-2 text-xs rounded-lg border outline-none ${activeTheme.inputSurface}`}
                  />
                  <input
                    type="text"
                    value={trapQuestion.noText}
                    onChange={e => setTrapQuestion({ ...trapQuestion, noText: e.target.value })}
                    placeholder="Tombol Kabur"
                    className={`w-full p-2 text-xs rounded-lg border outline-none ${activeTheme.inputSurface}`}
                  />
                </div>
                <input
                  type="text"
                  value={trapQuestion.replyText}
                  onChange={e => setTrapQuestion({ ...trapQuestion, replyText: e.target.value })}
                  placeholder="Balasan setelah dia klik Ya..."
                  className={`w-full p-2 text-xs rounded-lg border outline-none ${activeTheme.inputSurface}`}
                />
              </div>

              <button onClick={handleSaveAndShare} disabled={isSaving} className={`${activeTheme.buttonPrimary} w-full py-4 mt-2 text-lg flex items-center justify-center gap-2 cursor-pointer`}>
                {isSaving ? 'Menyimpan...' : <><Share className="w-5 h-5"/> Buat QR Code & Bagikan</>}
              </button>
            </div>
          </div>
        </main>
      )}

      {/* ==================================== */}
      {/* 🔗 SHARE SCREEN (QR CODE)            */}
      {/* ==================================== */}
      {appMode === 'MAKER' && shareUrl && (
        <div className="flex-1 flex items-center justify-center p-4 z-10">
          <div className={`${activeTheme.glassPanel} p-8 rounded-[2rem] max-w-md w-full text-center animate-in zoom-in duration-300`}>
            <div className="w-16 h-16 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4"><Check className="w-8 h-8"/></div>
            <h2 className={`text-2xl font-bold mb-2 font-handwriting ${activeTheme.headingText}`}>Selesai Dibuat!</h2>
            <p className={`text-xs mb-3 ${activeTheme.mutedText}`}>
              {qrDataUrl
                ? 'Scan QR Code atau copy link ringkas di bawah untuk berbagi.'
                : 'Link kanvas siap dibagikan! Copy link di bawah untuk dikirim ke pasanganmu.'}
            </p>
            <div className="mb-5">
              <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${activeTheme.badge}`}>
                Panjang link: {shareUrl.length.toLocaleString('id-ID')} karakter {qrDataUrl ? '✅ QR Aktif' : ''}
              </span>
            </div>
            
            {qrDataUrl ? (
              <div className="flex flex-col items-center mb-5">
                <div className="bg-white p-3.5 rounded-2xl shadow-inner inline-block border border-pink-100 mb-3">
                  <img src={qrDataUrl} alt="QR Code" className="w-48 h-48" />
                </div>
                <a
                  href={qrDataUrl}
                  download="lovecanvas-qr.png"
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full border cursor-pointer ${activeTheme.badge}`}
                >
                  <Download className="w-3.5 h-3.5" /> Download QR Code (PNG)
                </a>
              </div>
            ) : (
              <div className={`p-4 rounded-2xl border mb-5 text-xs ${activeTheme.subSurface}`}>
                {image?.startsWith('data:image/') ? (
                  <>
                    <p className="font-bold mb-1">🔗 Link Masih Mengandung Data Foto</p>
                    <p className={`text-[11px] leading-relaxed ${activeTheme.mutedText}`}>
                      Foto belum di-upload ke Cloudinary (masih tersimpan di dalam link), sehingga panjangnya melebihi batas kapasitas QR Code (~2.850 karakter). Gunakan tombol <strong>Copy Link</strong> di bawah atau aktifkan Cloudinary agar QR Code muncul!
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-bold mb-1">🔗 Isi Kanvas Terlalu Panjang untuk QR Code</p>
                    <p className={`text-[11px] leading-relaxed ${activeTheme.mutedText}`}>
                      Foto sudah aman, namun panjang link melebihi batas kapasitas QR Code (~2.850 karakter). Gunakan tombol <strong>Copy Link</strong> di bawah untuk langsung membagikan kanvasmu!
                    </p>
                  </>
                )}
              </div>
            )}

            <div className={`p-3 rounded-xl break-all text-[10px] font-medium mb-4 border max-h-20 overflow-y-auto ${activeTheme.badge}`}>{shareUrl}</div>
            <button onClick={copyToClipboard} className={`${activeTheme.buttonPrimary} w-full py-3 text-sm flex items-center justify-center gap-2 cursor-pointer`}>
              <Copy className="w-4 h-4"/> {copied ? 'Tersalin! ✅' : 'Copy Link'}
            </button>
            <button onClick={() => window.open(shareUrl, '_blank')} className={`w-full py-3 text-sm mt-2 font-bold rounded-2xl transition-colors cursor-pointer ${activeTheme.buttonOutline}`}>Buka Mode Preview</button>
            <button onClick={() => setShareUrl('')} className={`mt-4 text-xs font-bold cursor-pointer ${activeTheme.subtleText} hover:opacity-80`}>Edit Lagi</button>
          </div>
        </div>
      )}

      {/* ==================================== */}
      {/* ⏳ VIEWER LOADING STATE              */}
      {/* ==================================== */}
      {appMode === 'VIEWER' && viewState.loading && (
        <div className="flex-1 flex items-center justify-center p-4 z-10">
          <div className={`${activeTheme.glassPanel} p-8 rounded-[2rem] max-w-sm w-full text-center`}>
            <Heart className={`w-10 h-10 mx-auto mb-3 animate-pulse ${activeTheme.accentText}`} />
            <p className={`font-handwriting text-2xl font-bold mb-1 ${activeTheme.headingText}`}>Membuka Kenangan...</p>
            <p className={`text-xs ${activeTheme.mutedText}`}>Sebentar ya, lagi menyiapkan kejutan spesial untukmu 💌</p>
          </div>
        </div>
      )}

      {/* ==================================== */}
      {/* 💖 VIEWER MODE                       */}
      {/* ==================================== */}
      {appMode === 'VIEWER' && viewerData && (
        <>
          {/* Audio / YouTube Element (Mounted at Viewer root so opening envelope starts music smoothly) */}
          {viewerFeatures.music && (
            isYouTubeUrl(viewerData.musicUrl) ? (
              <iframe
                ref={ytPlayerRef}
                width="200"
                height="200"
                src={`https://www.youtube.com/embed/${extractYouTubeId(viewerData.musicUrl)}?enablejsapi=1&playsinline=1&loop=1&playlist=${extractYouTubeId(viewerData.musicUrl)}&origin=${encodeURIComponent(window.location.origin)}`}
                title="YouTube Music"
                allow="autoplay; encrypted-media"
                className="fixed -left-[9999px] top-0 opacity-0 pointer-events-none"
              />
            ) : viewerData.musicUrl ? (
              <audio ref={audioRef} src={viewerData.musicUrl} loop />
            ) : null
          )}

          {/* B1: Sealed Envelope Intro */}
          {viewerFeatures.envelope && !isEnvelopeOpened ? (
            <EnvelopeIntro
              theme={activeTheme}
              title={viewerEnvelope.title}
              subtitle={viewerEnvelope.subtitle}
              onOpen={() => {
                startMusicPlayback();
                setIsEnvelopeOpened(true);
              }}
            />
          ) : (
            <main className="flex-1 w-full max-w-6xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-6 z-10 pb-24 relative">
              
              {/* LEFT: Image Canvas (7 cols) */}
              <div className="lg:col-span-7 flex flex-col gap-4 animate-in zoom-in-95 duration-500">
                 <div className={`${activeTheme.glassPanel} p-3 pt-2.5 rounded-[2rem] w-full relative`}>
                    {viewerData.pins?.length > 0 && (
                      <div className="flex justify-center mb-2">
                        <span className={`inline-flex items-center gap-1.5 border px-3.5 py-1 rounded-full text-[11px] font-bold shadow-xs ${activeTheme.badge}`}>
                          ✨ Sentuh area berdenyut di foto untuk melihat pesan
                        </span>
                      </div>
                    )}
                    <div className="relative rounded-2xl overflow-hidden bg-black/5 flex justify-center w-full shadow-inner">
                      <img src={viewerData.image} alt="Our Canvas" className="max-w-full h-auto max-h-[70vh] object-contain select-none" draggable={false}/>
                      {viewerData.pins?.map(pin => <InteractiveMarker key={pin.id} pin={pin} isPreview={true} />)}
                    </div>
                 </div>

                 {/* Bottom Widgets: Scanner & Music */}
                 {(viewerFeatures.scanner || viewerFeatures.music) && (
                   <div className={`grid gap-4 ${viewerFeatures.scanner && viewerFeatures.music ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      {/* Love Scanner */}
                      {viewerFeatures.scanner && (
                        <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem] flex flex-col items-center justify-center text-center cursor-pointer`} onPointerDown={startScan}>
                           <h3 className={`font-bold text-sm mb-3 ${activeTheme.headingText}`}>Scan Cinta 🖐️</h3>
                           <div className={`relative w-16 h-16 rounded-full border-2 flex items-center justify-center overflow-hidden ${activeTheme.iconBox} border-current/20`}>
                             <Fingerprint className="w-8 h-8" />
                             {scanResult === 'scanning' && <div className="scan-line"></div>}
                           </div>
                           <div className="mt-3 min-h-[20px]">
                             {scanResult === 'done' ? <span className={`font-black text-lg animate-in zoom-in ${activeTheme.accentText}`}>9999% BUCIN!</span> : <span className={`text-xs ${activeTheme.subtleText}`}>Tekan jari di sini</span>}
                           </div>
                        </div>
                      )}

                      {/* Music Player */}
                      {viewerFeatures.music && (
                        <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem] flex flex-col items-center justify-center text-center`}>
                          <h3 className={`font-bold text-sm mb-3 ${activeTheme.headingText}`}>Lagu Kita 🎵</h3>
                          <button onClick={toggleMusic} className="relative w-16 h-16 rounded-full bg-gray-900 border-4 border-gray-800 flex items-center justify-center text-white shadow-lg overflow-hidden group cursor-pointer active:scale-95 transition-transform">
                            <Disc className={`w-full h-full text-gray-700 ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '3s' }} />
                            <div className={`absolute inset-0 flex items-center justify-center bg-black/35 transition-opacity ${isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-85 group-hover:opacity-100'}`}>
                              {isPlaying ? <Pause className="w-6 h-6"/> : <Play className="w-6 h-6 ml-1"/>}
                            </div>
                          </button>
                          <span className={`text-xs mt-3 ${activeTheme.subtleText}`}>{isPlaying ? 'Sedang diputar...' : 'Klik untuk memutar'}</span>
                        </div>
                      )}
                   </div>
                 )}

                 {/* Playful Trap Question Card */}
                 {viewerFeatures.trapQuestion && (
                   <TrapQuestionCard
                     theme={activeTheme}
                     question={viewerData.trapQuestion?.question}
                     yesText={viewerData.trapQuestion?.yesText}
                     noText={viewerData.trapQuestion?.noText}
                     replyText={viewerData.trapQuestion?.replyText}
                     onAccept={() => spawnKangenWave(16, 0.45)}
                   />
                 )}
              </div>

              {/* RIGHT: Interactive Dashboard (5 cols) */}
              <div className="lg:col-span-5 flex flex-col gap-4 animate-in slide-in-from-right-8 duration-500">
                
                {viewerFeatures.letter && (
                  <div className={`${activeTheme.glassPanel} p-4 rounded-[2rem] flex items-center justify-between cursor-pointer hover:opacity-95 transition-opacity`} onClick={() => setShowLetterModal(true)}>
                     <div className="flex items-center gap-3">
                       <div className={`p-3 rounded-xl ${activeTheme.iconBox}`}><Mail className="w-6 h-6"/></div>
                       <div className="text-left">
                         <h3 className={`font-bold text-sm ${activeTheme.headingText}`}>Surat Rahasia</h3>
                         <p className={`text-[10px] ${activeTheme.subtleText}`}>Ada pesan untukmu 💌</p>
                       </div>
                     </div>
                     <button className={`${activeTheme.buttonPrimary} px-4 py-1.5 rounded-full text-xs cursor-pointer`}>Buka</button>
                  </div>
                )}

                {viewerFeatures.timer && viewerData.startDate && (
                  <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem] relative overflow-hidden`}>
                    <div className={`absolute top-0 right-0 p-4 opacity-10 ${activeTheme.accentText}`}><Clock className="w-16 h-16"/></div>
                    <h3 className={`font-bold text-sm mb-3 ${activeTheme.headingText}`}>Waktu Bersama ⏳</h3>
                    <div className="flex gap-2 text-center">
                      {[['Hari', argoTime.d], ['Jam', argoTime.h], ['Mnt', argoTime.m], ['Dtk', argoTime.s]].map(([label, val]) => (
                        <div key={label} className={`flex-1 p-2 rounded-xl shadow-sm border ${activeTheme.timerBox}`}>
                          <div className={`text-xl font-black ${activeTheme.accentText}`}>{val}</div>
                          <div className={`text-[9px] font-bold uppercase tracking-wider ${activeTheme.subtleText}`}>{label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {viewerFeatures.mood && (
                  <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem]`}>
                     <h3 className={`font-bold text-sm mb-3 ${activeTheme.headingText}`}>Gimana harimu? ☁️</h3>
                     <div className="flex gap-3 mb-3">
                       <button onClick={() => setActiveMood(viewerData.moods.happy)} className={`flex-1 py-3 rounded-xl shadow-sm border flex justify-center text-green-500 transition-colors cursor-pointer ${activeTheme.subSurface} hover:bg-green-50/30`}><Smile className="w-6 h-6"/></button>
                       <button onClick={() => setActiveMood(viewerData.moods.tired)} className={`flex-1 py-3 rounded-xl shadow-sm border flex justify-center text-orange-400 transition-colors cursor-pointer ${activeTheme.subSurface} hover:bg-orange-50/30`}><Meh className="w-6 h-6"/></button>
                       <button onClick={() => setActiveMood(viewerData.moods.sad)} className={`flex-1 py-3 rounded-xl shadow-sm border flex justify-center text-blue-400 transition-colors cursor-pointer ${activeTheme.subSurface} hover:bg-blue-50/30`}><Frown className="w-6 h-6"/></button>
                     </div>
                     {activeMood && <div className={`p-3 font-handwriting text-lg text-center rounded-xl border animate-in fade-in duration-300 ${activeTheme.badge}`}>"{activeMood}"</div>}
                  </div>
                )}

                {/* Secret Gift Lock Viewer (with optional B2 Mystery Scratch Mode) */}
                {viewerFeatures.giftLock && viewerData.giftLock && (
                  <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem]`}>
                     <h3 className={`font-bold text-sm mb-3 ${activeTheme.headingText}`}>Kado Rahasia 🎁</h3>
                     {!isGiftUnlocked ? (
                       <div className={`text-center p-4 rounded-xl border ${activeTheme.subSurface}`}>
                         <Lock className={`w-6 h-6 mx-auto mb-2 ${activeTheme.accentText}`}/>
                         <p className={`text-xs font-bold mb-1 ${activeTheme.headingText}`}>Terkunci!</p>
                         <p className={`text-[10px] mb-3 ${activeTheme.subtleText}`}>{viewerData.giftLock.hint}</p>
                         <div className="flex gap-2">
                           <input type="text" value={giftLockInput} onChange={e=>setGiftLockInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleUnlockGift()} placeholder="Password..." className={`flex-1 p-2 text-xs rounded-lg border outline-none text-center font-bold ${activeTheme.inputSurface}`} />
                           <button onClick={handleUnlockGift} className={`${activeTheme.buttonPrimary} px-4 rounded-lg text-xs cursor-pointer`}>Buka</button>
                         </div>
                         {giftError && <p className="text-[10px] text-red-400 font-bold mt-2 animate-pulse">Ups, jawabannya salah! Coba lagi ya 🥺</p>}
                       </div>
                     ) : (
                       <div className="animate-in fade-in zoom-in duration-300">
                          {!selectedGift ? (
                            <>
                              <p className={`text-xs font-bold mb-3 text-center ${activeTheme.accentText}`}>
                                {viewerScratch.gifts
                                  ? 'Yeay Terbuka! Gosok & pilih kadomu 🎉'
                                  : 'Yeay Terbuka! Pilih salah satu kadomu 🎉'}
                              </p>
                              <div className="space-y-2">
                                {viewerData.giftLock.gifts.map((gift, i) => gift && (
                                  viewerScratch.gifts ? (
                                    <ScratchCard
                                      key={i}
                                      foilColors={activeTheme.foilColors}
                                      foilTextColor={activeTheme.foilTextColor}
                                      promptText={`🎁 Gosok Kado Misteri #${i + 1}`}
                                      className={`rounded-xl border shadow-sm ${activeTheme.subSurface}`}
                                    >
                                      <button
                                        onClick={() => setSelectedGift(gift)}
                                        className={`w-full p-3 text-xs font-bold flex items-center justify-between cursor-pointer ${activeTheme.accentText}`}
                                      >
                                        <span>{gift}</span>
                                        <span className={`px-2.5 py-1 rounded-full text-[10px] ${activeTheme.buttonPrimary}`}>Pilih 🎉</span>
                                      </button>
                                    </ScratchCard>
                                  ) : (
                                    <button key={i} onClick={() => setSelectedGift(gift)} className={`w-full p-3 text-xs font-bold rounded-xl border transition-colors shadow-sm flex items-center justify-between cursor-pointer ${activeTheme.badge}`}>
                                      <span>{gift}</span>
                                      <Gift className="w-4 h-4"/>
                                    </button>
                                  )
                                ))}
                              </div>
                            </>
                          ) : (
                            <div className="text-center p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-gray-800">
                              <Gift className="w-8 h-8 text-emerald-500 mx-auto mb-2 animate-bounce"/>
                              <p className="text-sm font-bold text-emerald-600 mb-1">Kamu pilih hadiah:</p>
                              <p className="text-lg font-black text-gray-800 mb-4">{selectedGift}</p>
                              <div className="text-[10px] bg-white text-gray-600 p-2.5 rounded-lg font-bold border border-emerald-200 shadow-sm">
                                📸 Screenshot ini & kirim ke aku buat klaim!
                              </div>
                            </div>
                          )}
                       </div>
                     )}
                  </div>
                )}

                {/* Coupons (with B2 Scratch-to-Reveal Mode) */}
                {viewerFeatures.coupons && (
                  <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem]`}>
                     <div className="flex items-center justify-between mb-3">
                       <h3 className={`font-bold text-sm ${activeTheme.headingText}`}>Kupon Spesial 🎟️</h3>
                       {viewerScratch.coupons && (
                         <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${activeTheme.badge}`}>Gosok kupon!</span>
                       )}
                     </div>
                     <div className="space-y-2.5">
                       {viewerData.coupons.map((kupon, i) => kupon && (
                         viewerScratch.coupons ? (
                           <ScratchCard
                             key={i}
                             foilColors={activeTheme.foilColors}
                             foilTextColor={activeTheme.foilTextColor}
                             promptText={`✨ Gosok Kupon #${i + 1}`}
                             className={`rounded-xl border shadow-sm ${activeTheme.subSurface}`}
                           >
                             <div className="flex items-center gap-3 p-3">
                               <div className={`p-1.5 rounded-lg ${activeTheme.iconBox}`}><Ticket className="w-4 h-4"/></div>
                               <span className={`text-xs font-bold ${activeTheme.headingText}`}>{kupon}</span>
                             </div>
                           </ScratchCard>
                         ) : (
                           <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border shadow-sm ${activeTheme.subSurface}`}>
                              <div className={`p-1.5 rounded-lg ${activeTheme.iconBox}`}><Ticket className="w-4 h-4"/></div>
                              <span className={`text-xs font-bold ${activeTheme.headingText}`}>{kupon}</span>
                           </div>
                         )
                       ))}
                     </div>
                  </div>
                )}

                {viewerFeatures.jar && (
                  <div className={`${activeTheme.glassPanel} p-5 rounded-[2rem] text-center`}>
                     <h3 className={`font-bold text-sm mb-2 ${activeTheme.headingText}`}>Kenapa Aku Sayang Kamu?</h3>
                     <button onClick={openJar} className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-colors shadow-sm cursor-pointer ${activeTheme.iconBox}`}><Archive className="w-5 h-5"/></button>
                     {jarReveal ? <div className={`min-h-[40px] px-4 font-handwriting text-xl animate-in zoom-in duration-200 ${activeTheme.accentText}`}>"{jarReveal}"</div> : <div className={`min-h-[40px] text-xs flex items-center justify-center ${activeTheme.subtleText}`}>Klik toplesnya!</div>}
                  </div>
                )}
              </div>

              {viewerFeatures.kangenBtn && (
                <button
                  onClick={toggleKangen}
                  className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 text-white px-8 py-3.5 rounded-full hover:scale-105 active:scale-95 transition-all flex items-center gap-2 font-black text-sm uppercase tracking-wider cursor-pointer whitespace-nowrap ${
                    isKangenActive
                      ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 ring-4 ring-pink-300/70 shadow-[0_6px_30px_rgba(244,63,94,0.65)]'
                      : 'bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 shadow-[0_6px_25px_rgba(244,63,94,0.45)]'
                  }`}
                >
                  <Heart className={`w-5 h-5 fill-white ${isKangenActive ? 'animate-bounce' : 'animate-pulse'}`} />
                  {isKangenActive ? 'Lagi Kangen! (Stop)' : 'KANGEN!'}
                </button>
              )}

              {/* Letter Modal */}
              {showLetterModal && (
                <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in" onClick={() => setShowLetterModal(false)}>
                   <div className="bg-[#fdfbf7] w-full max-w-md rounded-lg shadow-2xl p-8 relative overflow-hidden" onClick={e => e.stopPropagation()}>
                      <button onClick={() => setShowLetterModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-5 h-5"/></button>
                      <div className="absolute top-0 left-0 w-full h-2 bg-pink-400"></div>
                      <h3 className="font-bold text-gray-400 text-xs uppercase tracking-widest mb-6">Surat Untukmu</h3>
                      <div className="font-handwriting text-2xl text-gray-800 whitespace-pre-wrap leading-relaxed">
                        {viewerData.secretLetter || "Belum ada surat yang ditulis..."}
                      </div>
                   </div>
                </div>
              )}
            </main>
          )}
        </>
      )}
    </div>
  );
}
