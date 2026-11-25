import React from 'react';
import { usePlayer, useTaste } from '../../store';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ThumbsUp,
  ThumbsDown,
  Bookmark,
} from 'lucide-react';
import { AudioVisualizerBar } from '../common/AudioVisualizerBar';

export const PlayerBar: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    togglePlay,
    seek,
    setVolume,
    toggleMute,
    nextTrack,
    prevTrack,
    visualizerData,
  } = usePlayer();

  const { feedback, toggleLike, toggleDislike, toggleSave } = useTaste();

  if (!currentTrack) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#090a0f]/95 border-t border-surface-border/80 px-4 py-3 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-slate-700" />
            <span>Select any track above to preview sound and trigger recommendation intelligence</span>
          </div>
          <span className="hidden sm:inline text-slate-600 font-mono">Procedural Web Audio Engine Ready</span>
        </div>
      </div>
    );
  }

  const isLiked = feedback.likes.includes(currentTrack.id);
  const isDisliked = feedback.dislikes.includes(currentTrack.id);
  const isSaved = feedback.saves.includes(currentTrack.id);

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remaining = Math.floor(sec % 60);
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = (parseFloat(e.target.value) / 100) * duration;
    seek(newTime);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#090a0f]/95 border-t border-surface-border px-4 py-3 backdrop-blur-xl shadow-2xl">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-6">
        {/* Left: Track Information & Quick Feedback */}
        <div className="flex items-center gap-3 w-full sm:w-1/4 min-w-0">
          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-surface-panel shrink-0 shadow-md">
            <img
              src={currentTrack.coverUrl}
              alt={currentTrack.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-bold text-white truncate">{currentTrack.title}</h4>
            <p className="text-xs text-slate-400 truncate mt-0.5">{currentTrack.artistName}</p>
          </div>

          {/* Quick feedback actions */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => toggleLike(currentTrack.id)}
              className={`p-1.5 rounded-lg transition-colors ${
                isLiked ? 'text-emerald-400 bg-emerald-500/20' : 'text-slate-400 hover:text-white'
              }`}
              title={isLiked ? 'Liked' : 'Like'}
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={() => toggleDislike(currentTrack.id)}
              className={`p-1.5 rounded-lg transition-colors ${
                isDisliked ? 'text-rose-400 bg-rose-500/20' : 'text-slate-400 hover:text-white'
              }`}
              title="Dislike"
            >
              <ThumbsDown className={`w-3.5 h-3.5 ${isDisliked ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={() => toggleSave(currentTrack.id)}
              className={`p-1.5 rounded-lg transition-colors ${
                isSaved ? 'text-rose-400 bg-rose-500/20' : 'text-slate-400 hover:text-white'
              }`}
              title="Save to Library"
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Center: Playback Controls & Progress Scrubber */}
        <div className="flex flex-col items-center w-full sm:w-2/4">
          <div className="flex items-center gap-4 mb-1">
            {/* Prev Track */}
            <button
              onClick={prevTrack}
              className="text-slate-400 hover:text-white transition-colors"
              title="Previous Track"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            {/* Play/Pause Button */}
            <button
              onClick={togglePlay}
              className="w-9 h-9 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black flex items-center justify-center transition-all shadow-md shadow-emerald-500/30"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            {/* Next Track */}
            <button
              onClick={nextTrack}
              className="text-slate-400 hover:text-white transition-colors"
              title="Next Track (skipping early registers penalty)"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          {/* Progress bar & timestamps */}
          <div className="w-full flex items-center gap-2">
            <span className="text-[10px] font-mono text-slate-400 w-8 text-right">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min="0"
              max="100"
              value={progressPercent || 0}
              onChange={handleScrub}
              className="flex-1 accent-emerald-500 cursor-pointer h-1 bg-surface-border rounded-lg"
            />
            <span className="text-[10px] font-mono text-slate-400 w-8">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Right: Real-time Audio Spectrum & Volume Slider */}
        <div className="hidden lg:flex items-center justify-end gap-4 w-1/4">
          {/* Live Waveform Spectrum */}
          <div className="flex items-center gap-2">
            <AudioVisualizerBar isPlaying={isPlaying} bars={12} data={visualizerData} />
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleMute}
              className="text-slate-400 hover:text-white transition-colors"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-16 accent-emerald-500 cursor-pointer h-1 bg-surface-border rounded-lg"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
