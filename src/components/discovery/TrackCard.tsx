import React, { useState } from 'react';
import { ScoredRecommendation, Track } from '../../types/music';
import { usePlayer, useTaste } from '../../store';
import { Badge } from '../common/Badge';
import {
  Play,
  Pause,
  ThumbsUp,
  ThumbsDown,
  Bookmark,
  Info,
  CheckCircle2,
  Clock,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { TrackDetailModal } from './TrackDetailModal';

interface TrackCardProps {
  recommendation: ScoredRecommendation;
  onPlayList?: (track: Track) => void;
}

export const TrackCard: React.FC<TrackCardProps> = ({ recommendation, onPlayList }) => {
  const { track, matchPercentage, primaryReason, secondaryReason, badgeType } =
    recommendation;
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();
  const { feedback, toggleLike, toggleDislike, toggleSave, markAsHeard } = useTaste();

  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const isCurrent = currentTrack?.id === track.id;
  const isCurrentlyPlaying = isCurrent && isPlaying;
  const isLiked = feedback.likes.includes(track.id);
  const isDisliked = feedback.dislikes.includes(track.id);
  const isSaved = feedback.saves.includes(track.id);
  const isHeard = feedback.heard.includes(track.id);

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCurrent) {
      togglePlay();
    } else {
      if (onPlayList) {
        onPlayList(track);
      } else {
        playTrack(track);
      }
    }
  };

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remaining = Math.floor(sec % 60);
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  return (
    <>
      <div
        className={`group relative flex flex-col justify-between rounded-2xl p-3.5 transition-all duration-300 border backdrop-blur-sm ${
          isCurrent
            ? 'bg-emerald-950/20 border-emerald-500/40 shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-500/30'
            : 'bg-surface-card/90 border-surface-border/80 hover:border-surface-borderHover hover:bg-surface-cardHover hover:shadow-xl hover:shadow-black/50'
        }`}
      >
        {/* Top: Album Art & Match Pill */}
        <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-surface-panel shadow-md mb-3">
          <img
            src={track.coverUrl}
            alt={`${track.title} cover`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Gradient overlay on hover/active */}
          <div
            className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-300 ${
              isCurrentlyPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          />

          {/* Match Score Badge */}
          <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md bg-black/70 border border-white/10 text-emerald-400 shadow-md">
            <Sparkles className="w-3 h-3 text-emerald-400" />
            <span>{matchPercentage}% Match</span>
          </div>

          {/* Quick Play Overlay Button */}
          <button
            onClick={handlePlayClick}
            aria-label={isCurrentlyPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
            className={`absolute bottom-3 right-3 z-10 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl ${
              isCurrentlyPlaying
                ? 'bg-emerald-500 text-black scale-100 shadow-emerald-500/40'
                : 'bg-emerald-500 text-black hover:bg-emerald-400 hover:scale-110 opacity-0 group-hover:opacity-100'
            }`}
          >
            {isCurrentlyPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          {/* Live Audio Playing Indicator on Cover */}
          {isCurrentlyPlaying && (
            <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
              <Volume2 className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
              <span>Preview</span>
            </div>
          )}

          {/* Heard status indicator pill */}
          {isHeard && !isCurrentlyPlaying && (
            <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 text-slate-300 text-[10px] border border-white/10">
              <CheckCircle2 className="w-3 h-3 text-slate-400" />
              <span>Heard</span>
            </div>
          )}
        </div>

        {/* Middle: Track Info & Transparent Explanation */}
        <div className="flex-1 flex flex-col justify-between mb-3">
          <div>
            {/* Recommendation Reason Badge */}
            <div className="mb-2">
              <Badge type={badgeType} label={primaryReason} />
            </div>

            {/* Track Title */}
            <h4
              className="text-base font-semibold text-white tracking-tight line-clamp-1 hover:text-emerald-400 transition-colors cursor-pointer"
              onClick={() => setIsDetailOpen(true)}
              title={track.title}
            >
              {track.title}
            </h4>

            {/* Artist & Album */}
            <p className="text-xs text-slate-400 font-medium line-clamp-1 mt-0.5">
              {track.artistName} • <span className="text-slate-500">{track.albumTitle}</span>
            </p>

            {/* Transparent secondary explanation */}
            <p className="text-[11px] text-slate-400/90 mt-1.5 italic line-clamp-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/80 inline-block"></span>
              {secondaryReason}
            </p>
          </div>

          {/* Metadata chips */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2.5 pt-2 border-t border-surface-border/50">
            <span className="px-2 py-0.5 rounded bg-surface-panel text-slate-300 font-medium">
              {track.genres[0]}
            </span>
            <div className="flex items-center gap-2 text-slate-400">
              <span>{track.releaseYear}</span>
              <span>•</span>
              <span className="flex items-center gap-0.5">
                <Clock className="w-3 h-3" />
                {formatDuration(track.duration)}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom: User Feedback Action Bar */}
        <div className="flex items-center justify-between pt-2 border-t border-surface-border/60">
          <div className="flex items-center gap-1">
            {/* Like Button */}
            <button
              onClick={() => toggleLike(track.id)}
              aria-label={isLiked ? 'Unlike' : 'Like'}
              title={isLiked ? 'Liked (influencing recommendations)' : 'Like this track'}
              className={`p-1.5 rounded-lg transition-colors ${
                isLiked
                  ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-surface-panel'
              }`}
            >
              <ThumbsUp className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>

            {/* Dislike Button */}
            <button
              onClick={() => toggleDislike(track.id)}
              aria-label={isDisliked ? 'Remove dislike' : 'Dislike'}
              title={
                isDisliked ? 'Disliked (removed from feed)' : 'Dislike (will stop recommending)'
              }
              className={`p-1.5 rounded-lg transition-colors ${
                isDisliked
                  ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-surface-panel'
              }`}
            >
              <ThumbsDown className={`w-4 h-4 ${isDisliked ? 'fill-current' : ''}`} />
            </button>

            {/* Save to Library */}
            <button
              onClick={() => toggleSave(track.id)}
              aria-label={isSaved ? 'Remove from saved' : 'Save to library'}
              title={isSaved ? 'Saved in your library' : 'Save track to library'}
              className={`p-1.5 rounded-lg transition-colors ${
                isSaved
                  ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-surface-panel'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>

            {/* Mark as Heard toggle */}
            <button
              onClick={() => markAsHeard(track.id)}
              aria-label="Mark as already heard"
              title={isHeard ? 'Marked as heard' : 'Mark as already heard'}
              className={`p-1.5 rounded-lg transition-colors ${
                isHeard
                  ? 'text-emerald-400 bg-emerald-950/30'
                  : 'text-slate-400 hover:text-white hover:bg-surface-panel'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>

          {/* Details / Algorithm Inspector Trigger */}
          <button
            onClick={() => setIsDetailOpen(true)}
            aria-label="Inspect recommendation details"
            title="Inspect why this track was recommended"
            className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-slate-400 hover:text-emerald-300 hover:bg-emerald-950/30 transition-colors"
          >
            <Info className="w-3.5 h-3.5" />
            <span className="font-medium text-[11px]">Why?</span>
          </button>
        </div>
      </div>

      {/* Detail & Explainability Modal */}
      {isDetailOpen && (
        <TrackDetailModal
          track={track}
          recommendation={recommendation}
          onClose={() => setIsDetailOpen(false)}
        />
      )}
    </>
  );
};
