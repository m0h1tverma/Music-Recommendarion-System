import React from 'react';
import { Track, ScoredRecommendation } from '../../types/music';
import { usePlayer, useTaste } from '../../store';
import { Badge } from '../common/Badge';
import {
  X,
  Play,
  Pause,
  ThumbsUp,
  ThumbsDown,
  Bookmark,
  Activity,
  Zap,
  Smile,
  Disc,
  Clock,
  Radio,
  Sliders,
} from 'lucide-react';

interface TrackDetailModalProps {
  track: Track;
  recommendation: ScoredRecommendation;
  onClose: () => void;
}

export const TrackDetailModal: React.FC<TrackDetailModalProps> = ({
  track,
  recommendation,
  onClose,
}) => {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();
  const { feedback, toggleLike, toggleDislike, toggleSave } = useTaste();

  const isCurrent = currentTrack?.id === track.id;
  const isCurrentlyPlaying = isCurrent && isPlaying;
  const isLiked = feedback.likes.includes(track.id);
  const isDisliked = feedback.dislikes.includes(track.id);
  const isSaved = feedback.saves.includes(track.id);
  const skipCount = feedback.skips[track.id] || 0;

  const { breakdown, matchPercentage, primaryReason, badgeType } = recommendation;

  const handlePlayToggle = () => {
    if (isCurrent) {
      togglePlay();
    } else {
      playTrack(track);
    }
  };

  const audioFeaturesList = [
    { label: 'Energy', val: Math.round(track.features.energy * 100), icon: <Zap className="w-4 h-4 text-amber-400" /> },
    { label: 'Valence (Mood)', val: Math.round(track.features.valence * 100), icon: <Smile className="w-4 h-4 text-emerald-400" /> },
    { label: 'Danceability', val: Math.round(track.features.danceability * 100), icon: <Activity className="w-4 h-4 text-cyan-400" /> },
    { label: 'Acousticness', val: Math.round(track.features.acousticness * 100), icon: <Disc className="w-4 h-4 text-purple-400" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-surface-card border border-surface-border rounded-3xl p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white hover:bg-surface-panel transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Track Info */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-surface-border">
          <div className="relative w-32 h-32 rounded-2xl overflow-hidden shadow-xl shrink-0 group">
            <img
              src={track.coverUrl}
              alt={track.title}
              className="w-full h-full object-cover"
            />
            <button
              onClick={handlePlayToggle}
              className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
            >
              <div className="w-12 h-12 rounded-full bg-emerald-500 text-black flex items-center justify-center shadow-lg">
                {isCurrentlyPlaying ? (
                  <Pause className="w-6 h-6 fill-current" />
                ) : (
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                )}
              </div>
            </button>
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="mb-2">
              <Badge type={badgeType} label={primaryReason} />
            </div>
            <h3 className="text-2xl font-bold text-white tracking-tight">{track.title}</h3>
            <p className="text-slate-400 text-sm mt-0.5 font-medium">
              {track.artistName} • <span className="text-slate-500">{track.albumTitle}</span>
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-slate-400 mt-3">
              <span className="px-2.5 py-1 rounded-md bg-surface-panel text-slate-300 font-medium">
                {track.genres.join(', ')}
              </span>
              <span>•</span>
              <span>{track.releaseYear}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {Math.floor(track.duration / 60)}:
                {Math.floor(track.duration % 60) < 10 ? '0' : ''}
                {Math.floor(track.duration % 60)}
              </span>
              <span>•</span>
              <span className="text-emerald-400 font-semibold">{track.features.key}</span>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-center sm:justify-start gap-2 mt-4">
              <button
                onClick={handlePlayToggle}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition-all"
              >
                {isCurrentlyPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                {isCurrentlyPlaying ? 'Pause Preview' : 'Play Preview'}
              </button>

              <button
                onClick={() => toggleLike(track.id)}
                className={`p-2 rounded-xl border transition-colors ${
                  isLiked
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                    : 'bg-surface-panel border-surface-border text-slate-400 hover:text-white'
                }`}
                title={isLiked ? 'Liked' : 'Like'}
              >
                <ThumbsUp className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              </button>

              <button
                onClick={() => toggleDislike(track.id)}
                className={`p-2 rounded-xl border transition-colors ${
                  isDisliked
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                    : 'bg-surface-panel border-surface-border text-slate-400 hover:text-white'
                }`}
                title={isDisliked ? 'Disliked' : 'Dislike'}
              >
                <ThumbsDown className={`w-4 h-4 ${isDisliked ? 'fill-current' : ''}`} />
              </button>

              <button
                onClick={() => toggleSave(track.id)}
                className={`p-2 rounded-xl border transition-colors ${
                  isSaved
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                    : 'bg-surface-panel border-surface-border text-slate-400 hover:text-white'
                }`}
                title={isSaved ? 'Saved' : 'Save'}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Middle: Algorithmic Transparency Breakdown */}
        <div className="py-6 border-b border-surface-border">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-base font-semibold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              Recommendation Score Breakdown
            </h4>
            <div className="px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-sm font-bold">
              {matchPercentage}% Total Match
            </div>
          </div>

          <p className="text-xs text-slate-400 mb-5 leading-relaxed">
            This recommendation was computed in real-time based on your taste profile, genre affinity, active mood, acoustic similarities, and feedback history.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Genre Affinity */}
            <div className="p-3.5 rounded-xl bg-surface-panel/60 border border-surface-border/60">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-300 font-medium">Genre Alignment</span>
                <span className="font-semibold text-cyan-400">{breakdown.genreScore}%</span>
              </div>
              <div className="w-full bg-surface-border/80 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-cyan-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${breakdown.genreScore}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Matches: {track.genres.join(', ')}
              </p>
            </div>

            {/* Artist Affinity */}
            <div className="p-3.5 rounded-xl bg-surface-panel/60 border border-surface-border/60">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-300 font-medium">Artist Affinity</span>
                <span className="font-semibold text-emerald-400">{breakdown.artistScore}%</span>
              </div>
              <div className="w-full bg-surface-border/80 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${breakdown.artistScore}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Similarity to your favorited artists
              </p>
            </div>

            {/* Audio Profile Fit */}
            <div className="p-3.5 rounded-xl bg-surface-panel/60 border border-surface-border/60">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-300 font-medium">Acoustic Vector Similarity</span>
                <span className="font-semibold text-indigo-400">{breakdown.featureScore}%</span>
              </div>
              <div className="w-full bg-surface-border/80 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${breakdown.featureScore}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Cosine similarity to your taste centroid
              </p>
            </div>

            {/* Mood Alignment */}
            <div className="p-3.5 rounded-xl bg-surface-panel/60 border border-surface-border/60">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-300 font-medium">Mood & Context Fit</span>
                <span className="font-semibold text-purple-400">{breakdown.moodScore}%</span>
              </div>
              <div className="w-full bg-surface-border/80 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-purple-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${breakdown.moodScore}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Mood tags: {track.moods.join(', ')}
              </p>
            </div>
          </div>

          {/* Feedback Modifier impact */}
          <div className="mt-4 p-3 rounded-xl bg-surface-panel/40 border border-surface-border/40 flex items-center justify-between text-xs text-slate-400">
            <span>User Feedback Modifier:</span>
            <div className="flex items-center gap-3">
              {isLiked && <span className="text-emerald-400 font-medium">+18 (Liked Track)</span>}
              {isSaved && <span className="text-emerald-400 font-medium">+12 (Saved Track)</span>}
              {skipCount > 0 && (
                <span className="text-rose-400 font-medium">-{skipCount * 12} ({skipCount} skips)</span>
              )}
              {!isLiked && !isSaved && skipCount === 0 && (
                <span className="text-slate-400">Neutral (0)</span>
              )}
            </div>
          </div>
        </div>

        {/* Bottom: Audio Features Inspection */}
        <div className="pt-6">
          <h4 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-400" />
            Track Acoustic Telemetry
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {audioFeaturesList.map((f, i) => (
              <div key={i} className="p-3 rounded-xl bg-surface-panel border border-surface-border">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                  {f.icon}
                  <span>{f.label}</span>
                </div>
                <div className="text-lg font-bold text-white">{f.val}%</div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between text-xs text-slate-400 bg-surface-panel/60 p-3 rounded-xl border border-surface-border/60">
            <span>Tempo: <strong className="text-white">{track.features.tempo} BPM</strong></span>
            <span>Popularity: <strong className="text-white">{track.popularity}/100</strong></span>
            <span>Key: <strong className="text-white">{track.features.key}</strong></span>
            <span>Instrumentalness: <strong className="text-white">{Math.round(track.features.instrumentalness * 100)}%</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
};
