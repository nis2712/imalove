import { useState } from 'react';

const SAFE_DODGE_SPOTS = [
  { x: 18, y: 20 },
  { x: 82, y: 20 },
  { x: 16, y: 80 },
  { x: 84, y: 80 },
  { x: 50, y: 16 },
  { x: 14, y: 50 },
  { x: 86, y: 50 },
  { x: 26, y: 84 },
  { x: 74, y: 84 },
];

const getDodgeHint = (count, yesText) => {
  if (count === 0) return '';
  if (count <= 2) return 'Eits, meleset~ nggak kena 😜';
  if (count <= 4) return 'Kok tombolnya makin kecil & kabur ya? 👀';
  return `Udah menyerah aja, klik "${yesText}" 💕`;
};

/**
 * Playful trap question card: hovering or trying to tap the "No" button makes it
 * dodge to a random safe spot and shrink, while the "Yes" button grows larger.
 */
export default function TrapQuestionCard({
  theme,
  question = 'Kamu kangen aku nggak? 🥺',
  yesText = 'Kangen Banget!',
  noText = 'Enggak',
  replyText = 'Yeay! Aku juga kangen banget sama kamu 🥰💕',
  onAccept,
}) {
  const [dodgeCount, setDodgeCount] = useState(0);
  const [noPos, setNoPos] = useState({ x: 75, y: 50 });
  const [accepted, setAccepted] = useState(false);

  const yesScale = Math.min(1 + dodgeCount * 0.14, 1.75);
  const noScale = Math.max(1 - dodgeCount * 0.1, 0.42);
  const noOpacity = Math.max(1 - dodgeCount * 0.08, 0.45);

  const handleDodge = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();

    // Pick a new spot noticeably far from the current spot
    const candidates = SAFE_DODGE_SPOTS.filter(
      (spot) => Math.hypot(spot.x - noPos.x, spot.y - noPos.y) >= 28
    );
    const pool = candidates.length > 0 ? candidates : SAFE_DODGE_SPOTS;
    const nextSpot = pool[Math.floor(Math.random() * pool.length)];

    setNoPos(nextSpot);
    setDodgeCount((prev) => prev + 1);
  };

  const handleAccept = () => {
    setAccepted(true);
    onAccept?.();
  };

  const handleReset = () => {
    setAccepted(false);
    setDodgeCount(0);
    setNoPos({ x: 75, y: 50 });
  };

  const safeQuestion = question?.trim() || 'Kamu kangen aku nggak? 🥺';
  const safeYes = yesText?.trim() || 'Kangen Banget!';
  const safeNo = noText?.trim() || 'Enggak';
  const safeReply = replyText?.trim() || 'Yeay! Aku juga kangen banget sama kamu 🥰💕';

  return (
    <div className={`${theme.glassPanel} p-5 rounded-[2rem]`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className={`font-bold text-sm ${theme.headingText}`}>Pertanyaan Penting 😜</h3>
        {!accepted && dodgeCount > 0 && (
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${theme.badge}`}>
            Kabur {dodgeCount}×
          </span>
        )}
      </div>

      {!accepted ? (
        <>
          <p className={`font-handwriting text-2xl font-bold text-center mb-3 ${theme.accentText}`}>
            {safeQuestion}
          </p>

          {/* Interactive Dodge Arena */}
          <div
            className={`relative min-h-[155px] w-full rounded-2xl border p-4 flex flex-col items-center justify-center overflow-hidden ${theme.subSurface}`}
          >
            <div className={`flex items-center justify-center gap-3 ${dodgeCount > 0 ? 'py-3' : ''}`}>
              <button
                type="button"
                onClick={handleAccept}
                style={{ transform: `scale(${yesScale})` }}
                className={`${theme.buttonPrimary} relative z-10 px-5 py-2.5 text-xs sm:text-sm font-extrabold cursor-pointer transition-transform duration-300 ease-out shadow-md active:scale-95 whitespace-nowrap`}
              >
                {safeYes} 💖
              </button>

              {dodgeCount === 0 && (
                <button
                  type="button"
                  onMouseEnter={handleDodge}
                  onPointerDown={handleDodge}
                  onClick={handleDodge}
                  className={`px-4 py-2.5 text-xs font-bold rounded-2xl border cursor-pointer transition-all duration-200 whitespace-nowrap ${theme.inputSurface}`}
                >
                  {safeNo}
                </button>
              )}
            </div>

            {dodgeCount > 0 && (
              <button
                type="button"
                onMouseEnter={handleDodge}
                onPointerDown={handleDodge}
                onClick={handleDodge}
                style={{
                  left: `${noPos.x}%`,
                  top: `${noPos.y}%`,
                  transform: `translate(-50%, -50%) scale(${noScale})`,
                  opacity: noOpacity,
                }}
                className={`absolute z-20 px-3.5 py-2 text-xs font-bold rounded-2xl border cursor-pointer transition-all duration-200 ease-out whitespace-nowrap shadow-sm ${theme.inputSurface}`}
              >
                {safeNo}
              </button>
            )}
          </div>

          {dodgeCount > 0 && (
            <p className={`text-[11px] font-bold text-center mt-2.5 animate-pulse ${theme.mutedText}`}>
              {getDodgeHint(dodgeCount, safeYes)}
            </p>
          )}
        </>
      ) : (
        <div className={`text-center p-5 rounded-2xl border animate-in zoom-in duration-300 ${theme.badge}`}>
          <div className="text-3xl mb-2 animate-bounce">🥰</div>
          <p className="font-handwriting text-2xl font-bold mb-2 leading-snug">{safeReply}</p>
          <p className={`text-[10px] font-bold mb-3 opacity-80`}>
            {dodgeCount > 0
              ? `Sempat coba kabur ${dodgeCount}× tapi akhirnya jujur juga 😜`
              : 'Langsung jujur tanpa ragu 💖'}
          </p>
          <button
            type="button"
            onClick={handleReset}
            className={`text-[11px] font-bold px-3 py-1 rounded-full border cursor-pointer ${theme.subSurface} hover:opacity-90`}
          >
            Tanya Lagi
          </button>
        </div>
      )}
    </div>
  );
}
