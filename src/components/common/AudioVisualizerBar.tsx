import React from 'react';

interface AudioVisualizerBarProps {
  isPlaying: boolean;
  bars?: number;
  data?: Uint8Array;
}

export const AudioVisualizerBar: React.FC<AudioVisualizerBarProps> = ({
  isPlaying,
  bars = 16,
  data,
}) => {
  return (
    <div className="flex items-end gap-1 h-6 px-1">
      {Array.from({ length: bars }).map((_, i) => {
        let heightPct = 15;
        if (isPlaying) {
          if (data && data.length > i * 2) {
            const rawVal = data[i * 2] || 0;
            heightPct = Math.max(15, Math.min(100, (rawVal / 255) * 100));
          } else {
            // Dynamic subtle animated fallback
            const rand = Math.sin((i + Date.now() / 200) * 0.8) * 40 + 50;
            heightPct = Math.max(20, Math.min(95, rand));
          }
        }

        return (
          <span
            key={i}
            className={`w-1 rounded-full transition-all duration-100 ${
              isPlaying
                ? 'bg-gradient-to-t from-emerald-500 to-cyan-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                : 'bg-slate-700/60'
            }`}
            style={{
              height: `${heightPct}%`,
            }}
          />
        );
      })}
    </div>
  );
};
