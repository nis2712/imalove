import React, { useState, useEffect, useRef } from 'react';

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

// ==========================================
// 🔧 DATA ENCODING UTILS (No Firebase needed)
// ==========================================
const compressAndEncode = (data) => {
  try {
    const jsonStr = JSON.stringify(data);
    const encoded = btoa(unescape(encodeURIComponent(jsonStr)));
    return encoded;
  } catch (err) {
    console.error('Encode error:', err);
    return null;
  }
};

const decodeAndDecompress = (encoded) => {
  try {
    const jsonStr = decodeURIComponent(escape(atob(encoded)));
    return JSON.parse(jsonStr);
  } catch (err) {
    console.error('Decode error:', err);
    return null;
  }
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

// ==========================================
// 🎨 GLOBAL STYLES & ANIMATIONS
// ==========================================
const GLASS_PANEL = "bg-white/60 backdrop-blur-xl border border-white/60 shadow-[0_8px_32px_0_rgba(255,182,193,0.3)]";
const BUTTON_PRIMARY = "bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white shadow-lg shadow-pink-200/50 transition-all font-bold rounded-2xl";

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

    .tooltip-enter { opacity: 0; transform: translate(-50%, 0) scale(0.95); transition: all 0.2s ease-out; }
    .tooltip-enter-active { opacity: 1; transform: translate(-50%, -8px) scale(1); }
  `;
  if (!existing) document.head.appendChild(style);
};

// ==========================================
// 🧩 SMART LABEL POSITIONING
// ==========================================
const getLabelPosition = (x, y) => {
  // Determine the best direction based on where the pin sits in the image
  // Prioritize: enough room so the label isn't clipped by container edges

  const spaceRight = 100 - x;
  const spaceLeft = x;
  const spaceBottom = 100 - y;
  const spaceTop = y;

  // Score each direction (higher = more room)
  const directions = [
    { dir: 'right',  score: spaceRight,  min: 20 },
    { dir: 'left',   score: spaceLeft,   min: 20 },
    { dir: 'bottom', score: spaceBottom, min: 12 },
    { dir: 'top',    score: spaceTop,    min: 12 },
  ];

  // Filter directions that have enough minimum space, then pick the best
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
const InteractiveMarker = ({ pin, isPreview }) => {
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
          /* Subtle background-only heartbeat area (no heart icon, slightly visible on any photo) */
          <div
            className={`relative flex items-center justify-center w-6 h-6 rounded-full transition-all duration-200 ${
              showText
                ? 'bg-rose-400/25 ring-1 ring-white/75 scale-110 shadow-[0_0_12px_rgba(244,63,94,0.4)]'
                : 'bg-rose-400/12 ring-1 ring-white/35 shadow-[0_0_8px_rgba(244,63,94,0.2)] hover:bg-rose-400/20 hover:ring-white/60'
            }`}
          >
            {/* Double-beat expanding background ripples inside the small circle */}
            <span className="absolute inset-0 rounded-full border border-white/70 shadow-[0_0_6px_rgba(244,63,94,0.35)] heartbeat-ring pointer-events-none" />
            <span
              className="absolute inset-0 rounded-full border border-rose-300/75 heartbeat-ring pointer-events-none"
              style={{ animationDelay: '0.32s' }}
            />
            {/* Soft diffused pulse core (gentle visibility without harsh dot/heart) */}
            <span className="relative z-10 w-2 h-2 rounded-full bg-white/75 shadow-[0_0_8px_rgba(244,63,94,0.65)] blur-[0.35px] heartbeat-core pointer-events-none" />
          </div>
        ) : (
          <div className="relative z-10 w-3.5 h-3.5 rounded-full border-2 border-white/90 bg-rose-400/55 backdrop-blur-xs shadow-sm" />
        )}
      </div>
      {/* Preview (viewer) mode: auto-positioned label */}
      {isPreview && showText && (
        <div className={`absolute ${labelPos} px-2.5 py-1 bg-black/55 backdrop-blur-sm rounded-lg pointer-events-none whitespace-nowrap z-30 shadow-sm`}>
          <span className="font-handwriting text-sm text-white font-bold leading-none drop-shadow-sm">{pin.text}</span>
        </div>
      )}
      {/* Maker mode: always-visible small label below the dot */}
      {!isPreview && (
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 px-1.5 py-0.5 bg-black/40 text-white text-[10px] rounded backdrop-blur-sm whitespace-nowrap pointer-events-none">{pin.text}</div>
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

  const [appMode, setAppMode] = useState('LOADING'); 
  const [viewerData, setViewerData] = useState(null);

  // --- Maker States ---
  const [image, setImage] = useState(null); 
  const [pins, setPins] = useState([]);
  const [tempPin, setTempPin] = useState(null);
  const [inputText, setInputText] = useState('');
  
  const [musicUrl, setMusicUrl] = useState(''); 
  const [secretLetter, setSecretLetter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [moods, setMoods] = useState({ happy: 'Kamu hebat! I love you 💕', tired: 'Istirahat ya sayang, jangan capek 🫂', sad: 'Sini peluk, aku selalu ada buat kamu ❤️' });
  const [coupons, setCoupons] = useState(['Kupon Bebas Ngambek', 'Traktir Makan Sepuasnya', 'Pijat Punggung 15 Menit']);
  const [jarReasons, setJarReasons] = useState('Senyum ngantuknya lucu, Sabar banget, Wangi parfumnya bikin kangen');
  const [giftLock, setGiftLock] = useState({ hint: 'Tanggal jadian kita? (contoh: 12-05-2023)', password: '', gifts: ['Sepatu Baru', 'Dinner Romantis', 'Hoodie Gemas'] });
  
  const [isSaving, setIsSaving] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // --- Viewer States ---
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
  const [isPlaying, setIsPlaying] = useState(false);
  const [scanResult, setScanResult] = useState(null); 
  const [showLetterModal, setShowLetterModal] = useState(false);

  // 1. Check URL for encoded data on load
  useEffect(() => {
    const hash = window.location.hash.slice(1); // remove #
    if (hash) {
      const data = decodeAndDecompress(hash);
      if (data) {
        setViewerData(data);
        setAppMode('VIEWER');
      } else {
        setErrorMsg("Link kanvas cinta tidak valid 💔");
        setAppMode('MAKER');
      }
    } else {
      setAppMode('MAKER');
    }
  }, []);

  // 2. Argo Waktu Tick (Viewer)
  useEffect(() => {
    if (appMode === 'VIEWER' && viewerData?.startDate) {
      const timer = setInterval(() => {
        const now = new Date();
        const start = new Date(viewerData.startDate);
        const diff = now - start;
        if(diff < 0) return;
        setArgoTime({
          d: Math.floor(diff / (1000 * 60 * 60 * 24)),
          h: Math.floor((diff / (1000 * 60 * 60)) % 24),
          m: Math.floor((diff / 1000 / 60) % 60),
          s: Math.floor((diff / 1000) % 60)
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [appMode, viewerData]);

  // Foto Handler
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg("Ukuran foto maksimal 2MB!");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 600; 
        let width = img.width; let height = img.height;
        if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        setImage(canvas.toDataURL('image/jpeg', 0.4)); 
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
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
    if (inputText.trim()) { setPins([...pins, { id: Date.now().toString(), x: tempPin.x, y: tempPin.y, text: inputText.trim() }]); }
    setTempPin(null);
  };

  // Simpan & Generate Link (tanpa Firebase)
  const handleSaveAndShare = async () => {
    if (!image) return setErrorMsg("Foto wajib diisi!");
    if (!startDate) return setErrorMsg("Tanggal mulai wajib diisi!");
    if (!giftLock.password) return setErrorMsg("Password Kado wajib diisi!");
    
    setIsSaving(true); setErrorMsg('');
    try {
      const defaultMusic = "https://cdn.pixabay.com/download/audio/2022/10/25/audio_5119c4d3fc.mp3";
      const finalMusicUrl = musicUrl.trim() || defaultMusic;

      const canvasData = {
        image, pins, startDate, moods, coupons, jarReasons,
        musicUrl: finalMusicUrl, secretLetter, giftLock,
        createdAt: new Date().toISOString()
      };

      const encoded = compressAndEncode(canvasData);
      if (!encoded) {
        setErrorMsg("Gagal mengenkode data.");
        setIsSaving(false);
        return;
      }

      // Check if the encoded data is too large for a URL (browsers support ~2MB hash)
      if (encoded.length > 1500000) {
        setErrorMsg("Data terlalu besar! Coba pakai foto yang lebih kecil.");
        setIsSaving(false);
        return;
      }

      const newUrl = `${window.location.origin}${window.location.pathname}#${encoded}`;
      setShareUrl(newUrl);
    } catch (err) {
      console.error(err); setErrorMsg("Gagal menyimpan data.");
    }
    setIsSaving(false);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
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
    // Initial burst when turned on, followed by continuous steady waves
    spawnKangenWave(18, 0.9);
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
    setIsKangenActive(prev => !prev);
  };

  const openJar = () => {
    const reasonsArray = viewerData.jarReasons.split(',').map(s => s.trim()).filter(Boolean);
    if(reasonsArray.length > 0) {
      const random = reasonsArray[Math.floor(Math.random() * reasonsArray.length)];
      setJarReveal(random); setTimeout(() => setJarReveal(null), 4000);
    }
  };

  const ytPlayerRef = useRef(null);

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
      if (isPlaying) { audioRef.current.pause(); } 
      else { audioRef.current.play().catch(e => console.log("Audio play blocked", e)); }
      setIsPlaying(!isPlaying);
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
  if (appMode === 'LOADING') return <div className="min-h-screen flex items-center justify-center text-pink-400 font-bold">Memuat...</div>;

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-pink-50 via-rose-50 to-pink-100 flex flex-col relative overflow-x-hidden text-gray-700">
      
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
          <div className="bg-gradient-to-br from-pink-400 to-rose-400 p-2 rounded-xl text-white shadow-md shadow-pink-200">
            <Heart className="w-5 h-5 fill-white" />
          </div>
          <span className="text-xl md:text-2xl font-bold text-pink-500 tracking-tight font-handwriting">LoveCanvas</span>
        </div>
      </header>

      {errorMsg && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-500/90 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg backdrop-blur flex items-center gap-2">
          <AlertCircle className="w-4 h-4"/> {errorMsg}
        </div>
      )}

      {/* ==================================== */}
      {/* 🛠️ MAKER MODE                       */}
      {/* ==================================== */}
      {appMode === 'MAKER' && !shareUrl && (
        <main className="flex-1 w-full max-w-6xl mx-auto p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-2 gap-6 z-10 pb-20">
          
          <div className="flex flex-col gap-4">
            {/* Foto & Pin */}
            <div className={`${GLASS_PANEL} p-5 rounded-[2rem]`}>
              <h2 className="text-lg font-bold text-pink-500 mb-1">1. Foto Utama & Titik Rahasia</h2>
              <p className="text-xs text-gray-500 mb-4">Upload foto, klik di foto untuk menambah pesan sembunyi.</p>
              {!image ? (
                <div className="w-full h-56 border-2 border-dashed border-pink-300 bg-white/50 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-pink-50 transition-colors" onClick={() => document.getElementById('file-upload').click()}>
                  <UploadCloud className="w-10 h-10 text-pink-400 mb-2"/>
                  <span className="text-sm font-bold text-gray-600">Pilih Foto (Max 2MB)</span>
                  <input id="file-upload" type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                </div>
              ) : (
                <div className="relative rounded-2xl overflow-hidden bg-gray-100 flex justify-center w-full max-h-[400px]">
                  <img src={image} alt="Canvas" className="max-w-full h-auto object-contain cursor-crosshair" onClick={handleImageClick} draggable={false} />
                  {pins.map(pin => <InteractiveMarker key={pin.id} pin={pin} isPreview={false} />)}
                  {tempPin && (
                    <div className="absolute z-40 flex items-center justify-center shadow-lg bg-white/95 backdrop-blur rounded-xl border border-pink-200 p-1.5" style={{ left: `${Math.min(Math.max(tempPin.x, 10), 90)}%`, top: `${Math.min(Math.max(tempPin.y, 10), 90)}%`, transform: 'translate(-50%, -120%)' }}>
                      <input type="text" autoFocus value={inputText} onChange={(e) => setInputText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && savePin()} placeholder="Pesan..." className="w-28 px-2 py-1 text-xs bg-transparent outline-none font-handwriting text-gray-700 font-bold" />
                      <button onClick={savePin} className="p-1 bg-pink-100 text-pink-500 rounded hover:bg-pink-200"><Check className="w-3 h-3"/></button>
                    </div>
                  )}
                  <button onClick={() => {setImage(null); setPins([]);}} className="absolute top-2 right-2 bg-white/80 p-2 rounded-full shadow hover:bg-white text-xs font-bold text-red-400">Ganti Foto</button>
                </div>
              )}
            </div>

            {/* Music URL */}
            <div className={`${GLASS_PANEL} p-5 rounded-[2rem]`}>
              <h2 className="text-lg font-bold text-pink-500 mb-1">2. Lagu Kita (Music)</h2>
              <p className="text-xs text-gray-500 mb-3">Paste link YouTube atau link MP3 langsung.</p>
              <input type="text" value={musicUrl} onChange={e => setMusicUrl(e.target.value)} className="w-full p-3 rounded-xl bg-white/70 border border-pink-200 outline-none text-xs" placeholder="https://youtube.com/watch?v=... atau link MP3" />
              {musicUrl && isYouTubeUrl(musicUrl) && (
                <div className="mt-2 flex items-center gap-2 text-xs text-green-600 font-bold">
                  <Check className="w-3 h-3"/> YouTube terdeteksi ✨
                </div>
              )}
            </div>

            {/* Secret Letter */}
            <div className={`${GLASS_PANEL} p-5 rounded-[2rem]`}>
              <h2 className="text-lg font-bold text-pink-500 mb-1">3. Surat Cinta Rahasia</h2>
              <p className="text-xs text-gray-500 mb-3">Tulis pesan panjang untuknya.</p>
              <textarea value={secretLetter} onChange={e => setSecretLetter(e.target.value)} className="w-full p-3 h-28 rounded-xl bg-white/50 border border-pink-100 outline-none text-sm resize-none font-handwriting" placeholder="Dear sayang..."></textarea>
            </div>

            {/* Argo Waktu */}
            <div className={`${GLASS_PANEL} p-5 rounded-[2rem]`}>
              <h2 className="text-lg font-bold text-pink-500 mb-1">4. Waktu Bersama</h2>
              <p className="text-xs text-gray-500 mb-3">Tanggal jadian / pertama ketemu?</p>
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-3 rounded-xl bg-white/70 border border-pink-200 outline-none text-sm font-bold text-gray-600" />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {/* Cek Mood */}
            <div className={`${GLASS_PANEL} p-5 rounded-[2rem]`}>
              <h2 className="text-lg font-bold text-pink-500 mb-1">5. Cek Mood</h2>
              <div className="space-y-2 mt-2">
                <div className="flex items-center gap-2"><Smile className="text-green-500 w-5 h-5 shrink-0"/><input type="text" value={moods.happy} onChange={e=>setMoods({...moods, happy: e.target.value})} className="flex-1 p-2 text-xs rounded-lg bg-white/50 border border-pink-100" /></div>
                <div className="flex items-center gap-2"><Meh className="text-orange-400 w-5 h-5 shrink-0"/><input type="text" value={moods.tired} onChange={e=>setMoods({...moods, tired: e.target.value})} className="flex-1 p-2 text-xs rounded-lg bg-white/50 border border-pink-100" /></div>
                <div className="flex items-center gap-2"><Frown className="text-blue-400 w-5 h-5 shrink-0"/><input type="text" value={moods.sad} onChange={e=>setMoods({...moods, sad: e.target.value})} className="flex-1 p-2 text-xs rounded-lg bg-white/50 border border-pink-100" /></div>
              </div>
            </div>

            {/* Kupon */}
            <div className={`${GLASS_PANEL} p-5 rounded-[2rem]`}>
              <h2 className="text-lg font-bold text-pink-500 mb-1">6. Kupon Bucin</h2>
              <div className="space-y-2 mt-2">
                {[0,1,2].map(i => <input key={i} type="text" value={coupons[i]} onChange={e => {const newC = [...coupons]; newC[i] = e.target.value; setCoupons(newC);}} className="w-full p-2 text-xs rounded-lg bg-white/50 border border-pink-100" />)}
              </div>
            </div>

            {/* Jar */}
            <div className={`${GLASS_PANEL} p-5 rounded-[2rem]`}>
              <h2 className="text-lg font-bold text-pink-500 mb-1">7. Jar of Love</h2>
              <p className="text-xs text-gray-500 mb-2">Alasan sayang (pisahkan dengan koma).</p>
              <textarea value={jarReasons} onChange={e => setJarReasons(e.target.value)} className="w-full p-2 h-16 rounded-xl bg-white/50 border border-pink-100 outline-none text-xs resize-none"></textarea>
            </div>

            {/* Secret Gift Lock */}
            <div className={`${GLASS_PANEL} p-5 rounded-[2rem]`}>
              <h2 className="text-lg font-bold text-pink-500 mb-1">8. Kado Rahasia (Terkunci)</h2>
              <p className="text-xs text-gray-500 mb-3">Dia harus masukin password buat buka kado.</p>
              <input type="text" value={giftLock.hint} onChange={e => setGiftLock({...giftLock, hint: e.target.value})} className="w-full p-2 mb-2 text-xs rounded-lg bg-white/50 border border-pink-100" placeholder="Pertanyaan / Clue" />
              <input type="text" value={giftLock.password} onChange={e => setGiftLock({...giftLock, password: e.target.value})} className="w-full p-2 mb-2 text-xs rounded-lg bg-white/50 border border-pink-100 font-bold text-pink-600" placeholder="Jawaban Password-nya" />
              <div className="space-y-2 mt-2 pt-2 border-t border-pink-100">
                <p className="text-xs font-bold text-pink-400">Pilihan Hadiah (Isi 3):</p>
                {[0,1,2].map(i => <input key={i} type="text" value={giftLock.gifts[i]} onChange={e => {const newG = [...giftLock.gifts]; newG[i] = e.target.value; setGiftLock({...giftLock, gifts: newG});}} placeholder={`Kado ${i+1}`} className="w-full p-2 text-xs rounded-lg bg-white/50 border border-pink-100" />)}
              </div>
            </div>

            <button onClick={handleSaveAndShare} disabled={isSaving} className={`${BUTTON_PRIMARY} w-full py-4 mt-2 text-lg flex items-center justify-center gap-2`}>
              {isSaving ? 'Menyimpan...' : <><Share className="w-5 h-5"/> Buat QR Code & Bagikan</>}
            </button>
          </div>
        </main>
      )}

      {/* ==================================== */}
      {/* 🔗 SHARE SCREEN (QR CODE)            */}
      {/* ==================================== */}
      {appMode === 'MAKER' && shareUrl && (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className={`${GLASS_PANEL} p-8 rounded-[2rem] max-w-md w-full text-center animate-in zoom-in duration-300`}>
            <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4"><Check className="w-8 h-8"/></div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2 font-handwriting">Selesai Dibuat!</h2>
            <p className="text-xs text-gray-500 mb-6">Scan QR Code atau copy link di bawah untuk berbagi.</p>
            
            <div className="bg-white p-4 rounded-2xl shadow-inner inline-block border border-pink-100 mb-6">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareUrl)}&color=f43f5e&bgcolor=ffffff`} alt="QR Code" className="w-48 h-48" />
            </div>

            <div className="bg-pink-50 p-3 rounded-xl break-all text-[10px] text-pink-600 font-medium mb-4 border border-pink-200 max-h-20 overflow-y-auto">{shareUrl}</div>
            <button onClick={copyToClipboard} className={`${BUTTON_PRIMARY} w-full py-3 text-sm flex items-center justify-center gap-2`}>
              <Copy className="w-4 h-4"/> {copied ? 'Tersalin! ✅' : 'Copy Link'}
            </button>
            <button onClick={() => window.open(shareUrl, '_blank')} className={`w-full py-3 text-sm mt-2 border-2 border-pink-300 text-pink-500 font-bold rounded-2xl hover:bg-pink-50 transition-colors`}>Buka Mode Preview</button>
            <button onClick={() => setShareUrl('')} className="mt-4 text-xs text-gray-400 hover:text-pink-500 font-bold">Edit Lagi</button>
          </div>
        </div>
      )}

      {/* ==================================== */}
      {/* 💖 VIEWER MODE                       */}
      {/* ==================================== */}
      {appMode === 'VIEWER' && viewerData && (
        <main className="flex-1 w-full max-w-6xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-6 z-10 pb-24 relative">
          
          {/* Audio / YouTube Element (Background) */}
          {isYouTubeUrl(viewerData.musicUrl) ? (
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
          ) : null}

          {/* LEFT: Image Canvas (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-4 animate-in zoom-in-95 duration-500">
             <div className={`${GLASS_PANEL} p-3 pt-2.5 rounded-[2rem] w-full relative`}>
                {viewerData.pins?.length > 0 && (
                  <div className="flex justify-center mb-2">
                    <span className="inline-flex items-center gap-1.5 bg-white/80 border border-pink-100 px-3.5 py-1 rounded-full text-pink-500 text-[11px] font-bold shadow-xs">
                      ✨ Sentuh area berdenyut di foto untuk melihat pesan
                    </span>
                  </div>
                )}
                <div className="relative rounded-2xl overflow-hidden bg-white/50 flex justify-center w-full shadow-inner">
                  <img src={viewerData.image} alt="Our Canvas" className="max-w-full h-auto max-h-[70vh] object-contain select-none" draggable={false}/>
                  {viewerData.pins.map(pin => <InteractiveMarker key={pin.id} pin={pin} isPreview={true} />)}
                </div>
             </div>

             {/* Bottom Widgets: Scanner & Music */}
             <div className="grid grid-cols-2 gap-4">
                {/* Love Scanner */}
                <div className={`${GLASS_PANEL} p-5 rounded-[2rem] flex flex-col items-center justify-center text-center cursor-pointer`} onPointerDown={startScan}>
                   <h3 className="font-bold text-gray-700 text-sm mb-3">Scan Cinta 🖐️</h3>
                   <div className="relative w-16 h-16 rounded-full bg-pink-50 border-2 border-pink-200 flex items-center justify-center overflow-hidden text-pink-400">
                     <Fingerprint className="w-8 h-8" />
                     {scanResult === 'scanning' && <div className="scan-line"></div>}
                   </div>
                   <div className="mt-3 min-h-[20px]">
                     {scanResult === 'done' ? <span className="font-black text-rose-500 text-lg animate-in zoom-in">9999% BUCIN!</span> : <span className="text-xs text-gray-400">Tekan jari di sini</span>}
                   </div>
                </div>

                {/* Music Player */}
                <div className={`${GLASS_PANEL} p-5 rounded-[2rem] flex flex-col items-center justify-center text-center`}>
                  <h3 className="font-bold text-gray-700 text-sm mb-3">Lagu Kita 🎵</h3>
                  <button onClick={toggleMusic} className="relative w-16 h-16 rounded-full bg-gray-900 border-4 border-gray-800 flex items-center justify-center text-white shadow-lg overflow-hidden group cursor-pointer active:scale-95 transition-transform">
                    <Disc className={`w-full h-full text-gray-700 ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '3s' }} />
                    <div className={`absolute inset-0 flex items-center justify-center bg-black/35 transition-opacity ${isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-85 group-hover:opacity-100'}`}>
                      {isPlaying ? <Pause className="w-6 h-6"/> : <Play className="w-6 h-6 ml-1"/>}
                    </div>
                  </button>
                  <span className="text-xs text-gray-400 mt-3">{isPlaying ? 'Sedang diputar...' : 'Klik untuk memutar'}</span>
                </div>
             </div>
          </div>

          {/* RIGHT: Interactive Dashboard (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-4 animate-in slide-in-from-right-8 duration-500">
            
            <div className={`${GLASS_PANEL} p-4 rounded-[2rem] flex items-center justify-between cursor-pointer hover:bg-white/70 transition-colors`} onClick={() => setShowLetterModal(true)}>
               <div className="flex items-center gap-3">
                 <div className="p-3 bg-pink-100 text-pink-500 rounded-xl"><Mail className="w-6 h-6"/></div>
                 <div className="text-left">
                   <h3 className="font-bold text-gray-700 text-sm">Surat Rahasia</h3>
                   <p className="text-[10px] text-gray-400">Ada pesan untukmu 💌</p>
                 </div>
               </div>
               <button className="bg-pink-500 text-white px-4 py-1.5 rounded-full text-xs font-bold shadow">Buka</button>
            </div>

            <div className={`${GLASS_PANEL} p-5 rounded-[2rem] relative overflow-hidden`}>
              <div className="absolute top-0 right-0 p-4 opacity-10 text-pink-400"><Clock className="w-16 h-16"/></div>
              <h3 className="font-bold text-gray-700 text-sm mb-3">Waktu Bersama ⏳</h3>
              <div className="flex gap-2 text-center">
                {[['Hari', argoTime.d], ['Jam', argoTime.h], ['Mnt', argoTime.m], ['Dtk', argoTime.s]].map(([label, val]) => (
                  <div key={label} className="flex-1 bg-white/70 p-2 rounded-xl shadow-sm border border-pink-50">
                    <div className="text-xl font-black text-pink-500">{val}</div>
                    <div className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">{label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className={`${GLASS_PANEL} p-5 rounded-[2rem]`}>
               <h3 className="font-bold text-gray-700 text-sm mb-3">Gimana harimu? ☁️</h3>
               <div className="flex gap-3 mb-3">
                 <button onClick={() => setActiveMood(viewerData.moods.happy)} className="flex-1 py-3 bg-white hover:bg-green-50 rounded-xl shadow-sm border border-green-100 flex justify-center text-green-500 transition-colors"><Smile className="w-6 h-6"/></button>
                 <button onClick={() => setActiveMood(viewerData.moods.tired)} className="flex-1 py-3 bg-white hover:bg-orange-50 rounded-xl shadow-sm border border-orange-100 flex justify-center text-orange-400 transition-colors"><Meh className="w-6 h-6"/></button>
                 <button onClick={() => setActiveMood(viewerData.moods.sad)} className="flex-1 py-3 bg-white hover:bg-blue-50 rounded-xl shadow-sm border border-blue-100 flex justify-center text-blue-400 transition-colors"><Frown className="w-6 h-6"/></button>
               </div>
               {activeMood && <div className="p-3 bg-pink-50 text-pink-600 font-handwriting text-lg text-center rounded-xl border border-pink-100 animate-in fade-in duration-300">"{activeMood}"</div>}
            </div>

            {/* Secret Gift Lock Viewer */}
            {viewerData.giftLock && (
              <div className={`${GLASS_PANEL} p-5 rounded-[2rem]`}>
                 <h3 className="font-bold text-gray-700 text-sm mb-3">Kado Rahasia 🎁</h3>
                 {!isGiftUnlocked ? (
                   <div className="text-center bg-white/50 p-4 rounded-xl border border-pink-100">
                     <Lock className="w-6 h-6 text-pink-400 mx-auto mb-2"/>
                     <p className="text-xs font-bold text-gray-600 mb-1">Terkunci!</p>
                     <p className="text-[10px] text-gray-400 mb-3">{viewerData.giftLock.hint}</p>
                     <div className="flex gap-2">
                       <input type="text" value={giftLockInput} onChange={e=>setGiftLockInput(e.target.value)} placeholder="Password..." className="flex-1 p-2 text-xs rounded-lg bg-white/70 border border-pink-200 outline-none text-center font-bold" />
                       <button onClick={handleUnlockGift} className="bg-pink-400 text-white px-4 rounded-lg text-xs font-bold shadow-sm hover:bg-pink-500">Buka</button>
                     </div>
                     {giftError && <p className="text-[10px] text-red-400 font-bold mt-2 animate-pulse">Ups, jawabannya salah! Coba lagi ya 🥺</p>}
                   </div>
                 ) : (
                   <div className="animate-in fade-in zoom-in duration-300">
                      {!selectedGift ? (
                        <>
                          <p className="text-xs font-bold text-pink-500 mb-3 text-center">Yeay Terbuka! Pilih salah satu kadomu 🎉</p>
                          <div className="space-y-2">
                            {viewerData.giftLock.gifts.map((gift, i) => gift && (
                              <button key={i} onClick={() => setSelectedGift(gift)} className="w-full p-3 bg-gradient-to-r from-pink-50 to-rose-50 hover:from-pink-100 hover:to-rose-100 text-pink-600 text-xs font-bold rounded-xl border border-pink-200 transition-colors shadow-sm flex items-center justify-between">
                                <span>{gift}</span>
                                <Gift className="w-4 h-4"/>
                              </button>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div className="text-center p-4 bg-green-50 border border-green-200 rounded-xl">
                          <Gift className="w-8 h-8 text-green-500 mx-auto mb-2 animate-bounce"/>
                          <p className="text-sm font-bold text-green-600 mb-1">Kamu pilih hadiah:</p>
                          <p className="text-lg font-black text-gray-800 mb-4">{selectedGift}</p>
                          <div className="text-[10px] bg-white text-gray-600 p-2.5 rounded-lg font-bold border border-green-200 shadow-sm">
                            📸 Screenshot ini & kirim ke aku buat klaim!
                          </div>
                        </div>
                      )}
                   </div>
                 )}
              </div>
            )}

            <div className={`${GLASS_PANEL} p-5 rounded-[2rem]`}>
               <h3 className="font-bold text-gray-700 text-sm mb-3">Kupon Spesial 🎟️</h3>
               <div className="space-y-2">
                 {viewerData.coupons.map((kupon, i) => kupon && (
                   <div key={i} className="flex items-center gap-3 p-3 bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl border border-pink-100 shadow-sm">
                      <div className="bg-pink-200/50 p-1.5 rounded-lg text-pink-500"><Ticket className="w-4 h-4"/></div>
                      <span className="text-xs font-bold text-gray-600">{kupon}</span>
                   </div>
                 ))}
               </div>
            </div>

            <div className={`${GLASS_PANEL} p-5 rounded-[2rem] text-center`}>
               <h3 className="font-bold text-gray-700 text-sm mb-2">Kenapa Aku Sayang Kamu?</h3>
               <button onClick={openJar} className="mx-auto w-12 h-12 bg-rose-100 hover:bg-rose-200 text-rose-500 rounded-full flex items-center justify-center mb-3 transition-colors shadow-sm"><Archive className="w-5 h-5"/></button>
               {jarReveal ? <div className="min-h-[40px] px-4 font-handwriting text-xl text-rose-500 animate-in zoom-in duration-200">"{jarReveal}"</div> : <div className="min-h-[40px] text-xs text-gray-400 flex items-center justify-center">Klik toplesnya!</div>}
            </div>
          </div>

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

          {/* Letter Modal */}
          {showLetterModal && (
            <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in" onClick={() => setShowLetterModal(false)}>
               <div className="bg-[#fdfbf7] w-full max-w-md rounded-lg shadow-2xl p-8 relative overflow-hidden" onClick={e => e.stopPropagation()}>
                  <button onClick={() => setShowLetterModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700"><X className="w-5 h-5"/></button>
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
    </div>
  );
}
