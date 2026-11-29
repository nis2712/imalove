import { useState } from 'react';

/**
 * Interactive closed envelope intro with wax/heart seal.
 * Tapping the seal animates the flap opening and notifies parent via `onOpen`.
 */
export default function EnvelopeIntro({
  theme,
  title = 'Untuk Kamu yang Spesial 💌',
  subtitle = 'Ketuk segel di tengah untuk membuka kejutan kecil dariku',
  onOpen,
}) {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    setTimeout(() => {
      onOpen?.();
    }, 680);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 z-10 min-h-[75vh]">
      <div className="w-full max-w-md text-center animate-in zoom-in-95 duration-500">
        <p className={`text-xs font-bold uppercase tracking-widest mb-2 ${theme.accentText}`}>
          Pesan Rahasia Untukmu
        </p>
        <h1 className={`font-handwriting text-3xl md:text-4xl font-bold mb-2 ${theme.headingText}`}>
          {title || 'Untuk Kamu yang Spesial 💌'}
        </h1>
        <p className={`text-xs mb-8 ${theme.mutedText}`}>
          {subtitle || 'Ketuk segel di tengah untuk membuka kejutan kecil dariku'}
        </p>

        {/* Envelope Container */}
        <div
          onClick={handleOpen}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleOpen()}
          aria-label="Buka amplop kejutan"
          className="relative mx-auto w-72 sm:w-80 h-48 cursor-pointer select-none group"
          style={{ perspective: '1000px' }}
        >
          {/* Envelope Back Body */}
          <div
            className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${theme.envelopeOuter} shadow-2xl border border-white/40 overflow-hidden transition-transform duration-300 group-hover:scale-[1.02]`}
          >
            {/* Inner letter card peeking out when opening */}
            <div
              className="absolute inset-x-4 top-4 bottom-3 rounded-xl shadow-md flex flex-col items-center justify-center p-4 transition-all duration-500"
              style={{
                backgroundColor: theme.envelopeInner,
                transform: opening ? 'translateY(-42px) scale(1.02)' : 'translateY(6px)',
                opacity: opening ? 1 : 0.85,
              }}
            >
              <span className={`font-handwriting text-xl font-bold ${theme.envelopeText}`}>
                Ada kenangan indah di dalam ✨
              </span>
            </div>

            {/* Bottom & side envelope folds */}
            <svg
              viewBox="0 0 320 192"
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="none"
            >
              <polygon points="0,0 160,104 0,192" fill="rgba(255,255,255,0.22)" />
              <polygon points="320,0 160,104 320,192" fill="rgba(255,255,255,0.16)" />
              <polygon points="0,192 160,92 320,192" fill="rgba(255,255,255,0.34)" />
            </svg>
          </div>

          {/* Top Animated Flap */}
          <div
            className="absolute inset-x-0 top-0 h-28 origin-top transition-transform duration-700 ease-in-out pointer-events-none"
            style={{
              transform: opening ? 'rotateX(175deg)' : 'rotateX(0deg)',
              transformStyle: 'preserve-3d',
              zIndex: opening ? 5 : 20,
            }}
          >
            <svg viewBox="0 0 320 112" className="w-full h-full drop-shadow-md" preserveAspectRatio="none">
              <polygon points="0,0 320,0 160,108" fill={theme.envelopeFlap} />
            </svg>
          </div>

          {/* Wax Heart Seal Button */}
          <div
            className={`absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 z-30 transition-all duration-500 ${
              opening ? 'scale-0 opacity-0' : 'scale-100 opacity-100'
            }`}
          >
            <div
              className={`w-14 h-14 rounded-full bg-gradient-to-br ${theme.envelopeSeal} text-white shadow-[0_6px_20px_rgba(244,63,94,0.45)] border-4 border-white/80 flex items-center justify-center animate-pulse group-hover:scale-110 transition-transform`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-6 h-6"
              >
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpen}
          className={`${theme.buttonPrimary} mt-8 px-7 py-2.5 text-sm cursor-pointer`}
        >
          {opening ? 'Membuka...' : 'Buka Amplop 💌'}
        </button>
      </div>
    </div>
  );
}
