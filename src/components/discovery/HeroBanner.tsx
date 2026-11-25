import React from 'react';
import { ScoredRecommendation } from '../../types/music';
import { usePlayer, useTaste } from '../../store';
import { Play, Pause, Sparkles, SlidersHorizontal, UserCheck, Flame } from 'lucide-react';

interface HeroBannerProps {
  topPick?: ScoredRecommendation;
  onOpenTuner: () => void;
  onOpenOnboarding: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  topPick,
  onOpenTuner,
  onOpenOnboarding,
}) => {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();
  const { preferences } = useTaste();

  const isCurrentPlaying = topPick && currentTrack?.id === topPick.track.id && isPlaying;

  const handlePlayHero = () => {
    if (!topPick) return;
    if (currentTrack?.id === topPick.track.id) {
      togglePlay();
    } else {
      playTrack(topPick.track);
    }
  };

  return (
    <div className="relative w-full rounded-3xl overflow-hidden mb-8 border border-surface-border/80 shadow-2xl bg-gradient-to-br from-emerald-950/40 via-surface-card to-purple-950/30 p-6 sm:p-10">
      {/* Decorative ambient background glows */}
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        {/* Left: Dynamic Headline & User Taste Context */}
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Music Intelligence Engine</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
            Discover What Moves <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Your Mind</span>.
          </h2>

          <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
            Transparent, multi-dimensional music discovery tuned to your acoustic preferences, current mood, and listening habits.
          </p>

          {/* User profile tags preview */}
          <div className="flex flex-wrap items-center gap-2 mt-5">
            <span className="text-xs text-slate-400 font-medium">Calibrated for:</span>
            {preferences.selectedGenres.slice(0, 3).map((g) => (
              <span
                key={g}
                className="px-2.5 py-1 rounded-lg bg-surface-panel/80 border border-surface-border text-slate-200 text-xs font-medium"
              >
                {g}
              </span>
            ))}
            {preferences.selectedMoods.slice(0, 2).map((m) => (
              <span
                key={m}
                className="px-2.5 py-1 rounded-lg bg-purple-950/40 border border-purple-800/40 text-purple-300 text-xs font-medium"
              >
                #{m}
              </span>
            ))}
          </div>

          {/* Quick buttons */}
          <div className="flex flex-wrap items-center gap-3 mt-6">
            <button
              onClick={onOpenTuner}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-panel hover:bg-surface-border border border-surface-border text-white text-xs font-semibold transition-all hover:border-slate-500"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
              Adjust Recommendation Tuner
            </button>
            <button
              onClick={onOpenOnboarding}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-panel/60 hover:bg-surface-panel border border-surface-border text-slate-300 text-xs font-medium transition-all"
            >
              <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
              Reset / Edit Taste Setup
            </button>
          </div>
        </div>

        {/* Right: #1 Highlighted Recommendation Spot */}
        {topPick && (
          <div className="w-full md:w-80 shrink-0 bg-surface-card/90 rounded-2xl p-4 border border-surface-border/90 shadow-xl backdrop-blur-md">
            <div className="flex items-center justify-between mb-3 text-xs">
              <span className="text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-rose-500" />
                Top Suggestion
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                {topPick.matchPercentage}% Fit
              </span>
            </div>

            <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-surface-panel mb-3 shadow-inner">
              <img
                src={topPick.track.coverUrl}
                alt={topPick.track.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/30" />
              <button
                onClick={handlePlayHero}
                className="absolute inset-0 flex items-center justify-center group"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-500 text-black flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                  {isCurrentPlaying ? (
                    <Pause className="w-5 h-5 fill-current" />
                  ) : (
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  )}
                </div>
              </button>
            </div>

            <h4 className="text-sm font-bold text-white line-clamp-1">{topPick.track.title}</h4>
            <p className="text-xs text-slate-400 font-medium line-clamp-1">
              {topPick.track.artistName}
            </p>
            <p className="text-[11px] text-emerald-400 font-medium mt-1 line-clamp-1">
              {topPick.primaryReason}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
