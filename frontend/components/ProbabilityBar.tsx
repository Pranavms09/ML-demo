"use client";

interface ProbabilityBarProps {
  label: string;
  value: number; // percentage 0–100
  rank: number;  // 0 = highest, used for animation delay
  isWinner: boolean;
}

// Map flower names to emoji + color
const FLOWER_CONFIG: Record<string, { emoji: string; color: string; glow: string }> = {
  daisy:     { emoji: "🌼", color: "from-yellow-400 to-yellow-300", glow: "shadow-yellow-400/30" },
  dandelion: { emoji: "🌾", color: "from-amber-500 to-amber-400",  glow: "shadow-amber-500/30" },
  rose:      { emoji: "🌹", color: "from-rose-500 to-pink-400",    glow: "shadow-rose-500/30" },
  sunflower: { emoji: "🌻", color: "from-orange-400 to-yellow-400", glow: "shadow-orange-400/30" },
  tulip:     { emoji: "🌷", color: "from-purple-400 to-pink-400",   glow: "shadow-purple-400/30" },
};

const DEFAULT_CONFIG = { emoji: "🌸", color: "from-leaf-500 to-leaf-400", glow: "shadow-leaf-500/30" };

export default function ProbabilityBar({ label, value, rank, isWinner }: ProbabilityBarProps) {
  const config = FLOWER_CONFIG[label.toLowerCase()] ?? DEFAULT_CONFIG;
  const delayMs = rank * 120;

  return (
    <div
      className={`
        rounded-xl p-4 transition-all duration-300
        ${isWinner
          ? "bg-white/8 border border-white/15 shadow-lg " + config.glow
          : "bg-white/4 border border-white/8"
        }
      `}
    >
      <div className="flex items-center justify-between mb-2.5">
        {/* Label */}
        <div className="flex items-center gap-2">
          <span className="text-lg" aria-hidden="true">{config.emoji}</span>
          <span className={`font-semibold capitalize text-sm ${isWinner ? "text-cream-100" : "text-cream-300/80"}`}>
            {label}
          </span>
          {isWinner && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-leaf-500/20 text-leaf-400 border border-leaf-500/30 font-medium">
              Top match
            </span>
          )}
        </div>

        {/* Percentage */}
        <span className={`text-sm font-bold tabular-nums ${isWinner ? "text-cream-100" : "text-cream-300/70"}`}>
          {value.toFixed(1)}%
        </span>
      </div>

      {/* Bar track */}
      <div
        className="h-2 rounded-full bg-white/8 overflow-hidden"
        role="progressbar"
        aria-label={`${label}: ${value.toFixed(1)}%`}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full bg-gradient-to-r ${config.color} progress-bar ${isWinner ? "shadow-sm" : ""}`}
          style={{
            ["--bar-width" as string]: `${value}%`,
            ["--delay" as string]: `${delayMs}ms`,
          }}
        />
      </div>
    </div>
  );
}
