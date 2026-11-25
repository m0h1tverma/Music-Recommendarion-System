import React from 'react';
import { useTaste } from '../../store';
import { X, Sliders, RotateCcw, Compass, Radio, Heart, Zap, Sparkles, Filter } from 'lucide-react';

interface RecommendationTunerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RecommendationTunerModal: React.FC<RecommendationTunerModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { tuning, updateTuning } = useTaste();

  if (!isOpen) return null;

  const handleReset = () => {
    updateTuning({
      discoveryFactor: 0.25,
      genreWeight: 0.35,
      artistWeight: 0.25,
      audioFeatureWeight: 0.25,
      moodWeight: 0.2,
      popularityBias: 0.0,
      filterAlreadyHeard: false,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-surface-card border border-surface-border rounded-3xl p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white hover:bg-surface-panel transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-6 pb-4 border-b border-surface-border">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">
            <Sliders className="w-3.5 h-3.5" />
            <span>Algorithm Control Deck</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Recommendation Engine Tuner
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Fine-tune the balance of discovery, artist loyalty, mood sensitivity, and sonic attributes in real-time.
          </p>
        </div>

        {/* Controls Grid */}
        <div className="space-y-6">
          {/* 1. Discovery / Serendipity Factor */}
          <div className="p-4 rounded-2xl bg-surface-panel/70 border border-surface-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-amber-400" />
                Discovery vs Familiarity
              </span>
              <span className="text-xs font-bold text-amber-400">
                {Math.round(tuning.discoveryFactor * 100)}% Serendipity
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              Low values stick to your proven favorites. High values introduce unexpected emerging gems from adjacent musical territories.
            </p>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={tuning.discoveryFactor}
              onChange={(e) => updateTuning({ discoveryFactor: parseFloat(e.target.value) })}
              className="w-full accent-amber-500 cursor-pointer h-2 bg-surface-card rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-medium mt-1">
              <span>Pure Familiarity</span>
              <span>Balanced</span>
              <span>Adventurous Explorer</span>
            </div>
          </div>

          {/* 2. Popularity Bias */}
          <div className="p-4 rounded-2xl bg-surface-panel/70 border border-surface-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                Catalog Popularity Bias
              </span>
              <span className="text-xs font-bold text-purple-400">
                {tuning.popularityBias < 0
                  ? 'Favor Deep Cuts'
                  : tuning.popularityBias > 0
                  ? 'Favor Mainstream Hits'
                  : 'Neutral'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              Bias results towards obscure underground releases or worldwide mainstream chart-toppers.
            </p>
            <input
              type="range"
              min="-1"
              max="1"
              step="0.1"
              value={tuning.popularityBias}
              onChange={(e) => updateTuning({ popularityBias: parseFloat(e.target.value) })}
              className="w-full accent-purple-500 cursor-pointer h-2 bg-surface-card rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-medium mt-1">
              <span>Indie Deep Cuts (-1.0)</span>
              <span>Neutral (0.0)</span>
              <span>Billboard Hits (+1.0)</span>
            </div>
          </div>

          {/* 3. Dimension Weight Sliders (Genre, Artist, Sonic Vector, Mood) */}
          <div className="p-4 rounded-2xl bg-surface-panel/70 border border-surface-border">
            <h4 className="text-sm font-semibold text-white mb-4">
              Scoring Dimension Weights
            </h4>

            <div className="space-y-4">
              {/* Genre Weight */}
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                  <span className="flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-cyan-400" />
                    Genre Affinity Weight
                  </span>
                  <span className="text-cyan-400">{Math.round(tuning.genreWeight * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={tuning.genreWeight}
                  onChange={(e) => updateTuning({ genreWeight: parseFloat(e.target.value) })}
                  className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-surface-card rounded-lg"
                />
              </div>

              {/* Artist Weight */}
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                  <span className="flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-emerald-400" />
                    Artist Proximity Weight
                  </span>
                  <span className="text-emerald-400">{Math.round(tuning.artistWeight * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={tuning.artistWeight}
                  onChange={(e) => updateTuning({ artistWeight: parseFloat(e.target.value) })}
                  className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-surface-card rounded-lg"
                />
              </div>

              {/* Audio Vector Weight */}
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                  <span className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-indigo-400" />
                    Acoustic Feature Alignment Weight
                  </span>
                  <span className="text-indigo-400">{Math.round(tuning.audioFeatureWeight * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={tuning.audioFeatureWeight}
                  onChange={(e) => updateTuning({ audioFeatureWeight: parseFloat(e.target.value) })}
                  className="w-full accent-indigo-500 cursor-pointer h-1.5 bg-surface-card rounded-lg"
                />
              </div>

              {/* Mood Weight */}
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    Mood Context Sensitivity
                  </span>
                  <span className="text-purple-400">{Math.round(tuning.moodWeight * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={tuning.moodWeight}
                  onChange={(e) => updateTuning({ moodWeight: parseFloat(e.target.value) })}
                  className="w-full accent-purple-500 cursor-pointer h-1.5 bg-surface-card rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* 4. Filter Already Heard Toggle */}
          <div className="p-4 rounded-2xl bg-surface-panel/70 border border-surface-border flex items-center justify-between">
            <div className="max-w-md">
              <h5 className="text-sm font-semibold text-white flex items-center gap-2">
                <Filter className="w-4 h-4 text-emerald-400" />
                Exclude Already Heard Tracks
              </h5>
              <p className="text-xs text-slate-400 mt-0.5">
                Automatically hide tracks you have already marked as heard or listened to in your session.
              </p>
            </div>
            <button
              onClick={() => updateTuning({ filterAlreadyHeard: !tuning.filterAlreadyHeard })}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                tuning.filterAlreadyHeard ? 'bg-emerald-500' : 'bg-surface-border'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                  tuning.filterAlreadyHeard ? 'left-7' : 'left-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between pt-6 mt-6 border-t border-surface-border">
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Default Weights
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-lg shadow-emerald-900/30"
          >
            Apply & Close
          </button>
        </div>
      </div>
    </div>
  );
};
