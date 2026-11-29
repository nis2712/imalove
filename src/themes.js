// ==========================================
// 🎨 THEME DEFINITIONS & PRESETS
// ==========================================
export const THEMES = {
  pink: {
    id: 'pink',
    name: 'Pink Pastel',
    swatch: 'from-pink-300 to-rose-400',
    pageBg: 'text-gray-700',
    pageStyle: 'radial-gradient(ellipse at top right, #fdf2f8 0%, #fff1f2 50%, #fce7f3 100%)',
    glassPanel: 'bg-white/65 backdrop-blur-xl border border-white/65 shadow-[0_8px_32px_0_rgba(255,182,193,0.3)]',
    subSurface: 'bg-white/65 border-pink-100 text-gray-700',
    inputSurface: 'bg-white/75 border-pink-200 text-gray-700 placeholder:text-gray-400',
    accentText: 'text-pink-500',
    headingText: 'text-gray-700',
    mutedText: 'text-gray-500',
    subtleText: 'text-gray-400',
    badge: 'bg-pink-50 text-pink-600 border-pink-200',
    buttonPrimary: 'bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white shadow-lg shadow-pink-200/50 transition-all font-bold rounded-2xl',
    buttonOutline: 'border-2 border-pink-300 text-pink-500 hover:bg-pink-50',
    iconBox: 'bg-pink-100 text-pink-500',
    timerBox: 'bg-white/75 border-pink-50',
    foilColors: ['#fbcfe8', '#f9a8d4', '#fda4af'],
    foilTextColor: '#881337',
    envelopeOuter: 'from-rose-200 via-pink-200 to-rose-300',
    envelopeFlap: '#fda4af',
    envelopeInner: '#fff1f2',
    envelopeSeal: 'from-rose-500 to-pink-600',
    envelopeText: 'text-rose-800',
  },
  cinema: {
    id: 'cinema',
    name: 'Night Sky',
    swatch: 'from-slate-800 to-indigo-900',
    pageBg: 'text-slate-100',
    pageStyle: 'radial-gradient(ellipse at top, #1e1b4b 0%, #0f172a 55%, #020617 100%)',
    glassPanel: 'bg-slate-900/75 backdrop-blur-xl border border-indigo-400/20 shadow-[0_8px_32px_0_rgba(15,23,42,0.65)]',
    subSurface: 'bg-slate-800/75 border-indigo-400/20 text-slate-100',
    inputSurface: 'bg-slate-800/90 border-indigo-400/30 text-slate-100 placeholder:text-slate-400',
    accentText: 'text-amber-300',
    headingText: 'text-slate-100',
    mutedText: 'text-slate-300',
    subtleText: 'text-slate-400',
    badge: 'bg-slate-800/90 text-amber-300 border-amber-400/30',
    buttonPrimary: 'bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 text-slate-950 shadow-lg shadow-amber-500/20 transition-all font-bold rounded-2xl',
    buttonOutline: 'border-2 border-amber-300/60 text-amber-300 hover:bg-slate-800',
    iconBox: 'bg-amber-400/15 text-amber-300',
    timerBox: 'bg-slate-800/80 border-indigo-400/20',
    foilColors: ['#cbd5e1', '#94a3b8', '#fde68a'],
    foilTextColor: '#0f172a',
    envelopeOuter: 'from-slate-800 via-indigo-900 to-slate-900',
    envelopeFlap: '#312e81',
    envelopeInner: '#1e1b4b',
    envelopeSeal: 'from-amber-400 to-rose-500',
    envelopeText: 'text-amber-200',
  },
  vintage: {
    id: 'vintage',
    name: 'Vintage Paper',
    swatch: 'from-amber-200 to-amber-600',
    pageBg: 'text-stone-800',
    pageStyle: 'radial-gradient(ellipse at top, #fffbeb 0%, #fff7ed 50%, #e7e5e4 100%)',
    glassPanel: 'bg-[#fdf8f0]/90 backdrop-blur-md border border-amber-200/80 shadow-[0_8px_30px_0_rgba(146,96,46,0.16)]',
    subSurface: 'bg-amber-50/85 border-amber-200/80 text-stone-800',
    inputSurface: 'bg-white/80 border-amber-300/70 text-stone-800 placeholder:text-stone-400',
    accentText: 'text-amber-700',
    headingText: 'text-stone-800',
    mutedText: 'text-stone-600',
    subtleText: 'text-stone-500',
    badge: 'bg-amber-100/90 text-amber-800 border-amber-300',
    buttonPrimary: 'bg-gradient-to-r from-amber-600 to-rose-700 hover:from-amber-700 hover:to-rose-800 text-amber-50 shadow-lg shadow-amber-900/15 transition-all font-bold rounded-2xl',
    buttonOutline: 'border-2 border-amber-600/50 text-amber-800 hover:bg-amber-100/60',
    iconBox: 'bg-amber-100 text-amber-700',
    timerBox: 'bg-amber-50/90 border-amber-200/70',
    foilColors: ['#fde68a', '#e7d3b0', '#d6b888'],
    foilTextColor: '#78350f',
    envelopeOuter: 'from-amber-100 via-orange-100 to-amber-200',
    envelopeFlap: '#e7c9a5',
    envelopeInner: '#fdf8f0',
    envelopeSeal: 'from-rose-700 to-red-800',
    envelopeText: 'text-amber-900',
  },
  lavender: {
    id: 'lavender',
    name: 'Lavender Dream',
    swatch: 'from-purple-300 to-fuchsia-400',
    pageBg: 'text-slate-700',
    pageStyle: 'radial-gradient(ellipse at top right, #faf5ff 0%, #fdf4ff 50%, #e0e7ff 100%)',
    glassPanel: 'bg-white/65 backdrop-blur-xl border border-purple-200/65 shadow-[0_8px_32px_0_rgba(192,132,252,0.22)]',
    subSurface: 'bg-purple-50/65 border-purple-100 text-slate-700',
    inputSurface: 'bg-white/75 border-purple-200 text-slate-700 placeholder:text-slate-400',
    accentText: 'text-purple-600',
    headingText: 'text-slate-700',
    mutedText: 'text-slate-500',
    subtleText: 'text-slate-400',
    badge: 'bg-purple-50 text-purple-600 border-purple-200',
    buttonPrimary: 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg shadow-purple-200/60 transition-all font-bold rounded-2xl',
    buttonOutline: 'border-2 border-purple-300 text-purple-600 hover:bg-purple-50',
    iconBox: 'bg-purple-100 text-purple-600',
    timerBox: 'bg-white/80 border-purple-100',
    foilColors: ['#e9d5ff', '#d8b4fe', '#f5d0fe'],
    foilTextColor: '#581c87',
    envelopeOuter: 'from-purple-200 via-fuchsia-200 to-indigo-200',
    envelopeFlap: '#d8b4fe',
    envelopeInner: '#faf5ff',
    envelopeSeal: 'from-purple-600 to-fuchsia-600',
    envelopeText: 'text-purple-900',
  },
};

export const DEFAULT_FEATURES = {
  envelope: true,
  music: true,
  letter: true,
  timer: true,
  scanner: true,
  mood: true,
  giftLock: true,
  coupons: true,
  jar: true,
  trapQuestion: true,
  kangenBtn: true,
};

export const FEATURE_LABELS = [
  { key: 'envelope', label: 'Amplop Pembuka 💌' },
  { key: 'music', label: 'Lagu Kita 🎵' },
  { key: 'letter', label: 'Surat Rahasia ✉️' },
  { key: 'timer', label: 'Waktu Bersama ⏳' },
  { key: 'scanner', label: 'Scan Cinta 🖐️' },
  { key: 'mood', label: 'Cek Mood ☁️' },
  { key: 'giftLock', label: 'Kado Rahasia 🎁' },
  { key: 'coupons', label: 'Kupon Spesial 🎟️' },
  { key: 'jar', label: 'Jar of Love 🫙' },
  { key: 'trapQuestion', label: 'Pertanyaan Jebakan 😜' },
  { key: 'kangenBtn', label: 'Tombol Kangen ❤️' },
];

// Generate a lightweight sample canvas illustration (used when filling sample preset without an uploaded image)
export const createSampleCanvasImage = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 520;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  // Soft romantic gradient background
  const grad = ctx.createLinearGradient(0, 0, 520, 360);
  grad.addColorStop(0, '#ffe4e6');
  grad.addColorStop(0.5, '#fecdd3');
  grad.addColorStop(1, '#fbcfe8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 520, 360);

  // Decorative soft bokeh circles
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  [
    [90, 80, 42],
    [430, 95, 55],
    [140, 290, 36],
    [400, 280, 48],
  ].forEach(([cx, cy, r]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Polaroid card frame
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(244, 63, 94, 0.18)';
  ctx.shadowBlur = 18;
  ctx.fillRect(110, 45, 300, 270);
  ctx.shadowBlur = 0;

  // Inner sky/sunset inside polaroid
  const innerGrad = ctx.createLinearGradient(125, 60, 395, 255);
  innerGrad.addColorStop(0, '#fda4af');
  innerGrad.addColorStop(1, '#fb7185');
  ctx.fillStyle = innerGrad;
  ctx.fillRect(125, 60, 270, 195);

  // Cute center heart
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.moveTo(260, 185);
  ctx.bezierCurveTo(260, 182, 225, 155, 225, 134);
  ctx.bezierCurveTo(225, 118, 245, 115, 260, 132);
  ctx.bezierCurveTo(275, 115, 295, 118, 295, 134);
  ctx.bezierCurveTo(295, 155, 260, 182, 260, 185);
  ctx.fill();

  // Caption text
  ctx.fillStyle = '#be123c';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Our Sweet Memory ♥', 260, 292);

  return canvas.toDataURL('image/jpeg', 0.65);
};
