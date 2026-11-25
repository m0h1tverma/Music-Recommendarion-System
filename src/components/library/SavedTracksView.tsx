import React, { useState } from 'react';
import { useTaste, usePlayer } from '../../store';
import { TRACKS } from '../../data/tracks';
import { Track } from '../../types/music';
import {
  Bookmark,
  Heart,
  Clock,
  Play,
  Pause,
  ThumbsUp,
  Music,
} from 'lucide-react';
import { EmptyState } from '../common/EmptyState';

export const SavedTracksView: React.FC<{ onExplore: () => void }> = ({ onExplore }) => {
  const { feedback, toggleLike, toggleSave } = useTaste();
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();

  const [activeTab, setActiveTab] = useState<'saved' | 'liked' | 'history'>('saved');

  const tracksMap = new Map(TRACKS.map((t) => [t.id, t]));

  const savedTracks = feedback.saves.map((id) => tracksMap.get(id)).filter((t): t is Track => !!t);
  const likedTracks = feedback.likes.map((id) => tracksMap.get(id)).filter((t): t is Track => !!t);
  const heardTracks = feedback.heard.map((id) => tracksMap.get(id)).filter((t): t is Track => !!t);

  const currentList =
    activeTab === 'saved' ? savedTracks : activeTab === 'liked' ? likedTracks : heardTracks;

  const handlePlay = (track: Track) => {
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      playTrack(track, currentList);
    }
  };

  return (
    <div className="w-full">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-surface-border">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Your Music Collection</h2>
          <p className="text-xs text-slate-400 mt-1">
            Tracks you have saved to your personal library, liked, and previewed across sessions.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-surface-card border border-surface-border">
          <button
            onClick={() => setActiveTab('saved')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'saved'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved ({savedTracks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('liked')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'liked'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Liked ({likedTracks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'history'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>History ({heardTracks.length})</span>
          </button>
        </div>
      </div>

      {/* Content List */}
      {currentList.length === 0 ? (
        <EmptyState
          title={
            activeTab === 'saved'
              ? 'No saved tracks yet'
              : activeTab === 'liked'
              ? 'No liked tracks yet'
              : 'No listening history'
          }
          description={
            activeTab === 'saved'
              ? 'Bookmark tracks during discovery to save them to your permanent offline library.'
              : activeTab === 'liked'
              ? 'Tap thumbs up on any track to teach the recommendation engine what sounds you love.'
              : 'Preview audio on the discovery page to build your session history.'
          }
          actionText="Explore Music Discovery"
          onAction={onExplore}
          icon={<Music className="w-8 h-8 text-emerald-400" />}
        />
      ) : (
        <div className="space-y-2">
          {currentList.map((track, idx) => {
            const isCurrent = currentTrack?.id === track.id;
            const isPlayingThis = isCurrent && isPlaying;
            const isLiked = feedback.likes.includes(track.id);
            const isSaved = feedback.saves.includes(track.id);

            return (
              <div
                key={track.id}
                className={`group flex items-center justify-between p-3 rounded-2xl border transition-all ${
                  isCurrent
                    ? 'bg-emerald-950/20 border-emerald-500/40 ring-1 ring-emerald-500/30'
                    : 'bg-surface-card border-surface-border/70 hover:bg-surface-cardHover hover:border-surface-borderHover'
                }`}
              >
                {/* Left: Index, Cover, Title, Artist */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="text-xs font-mono text-slate-500 w-5 text-center shrink-0">
                    {idx + 1}
                  </span>

                  <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-surface-panel shrink-0 shadow-md">
                    <img
                      src={track.coverUrl}
                      alt={track.title}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => handlePlay(track)}
                      className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      {isPlayingThis ? (
                        <Pause className="w-5 h-5 text-white fill-current" />
                      ) : (
                        <Play className="w-5 h-5 text-white fill-current ml-0.5" />
                      )}
                    </button>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4
                      className="text-sm font-semibold text-white truncate cursor-pointer hover:text-emerald-400"
                      onClick={() => handlePlay(track)}
                    >
                      {track.title}
                    </h4>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {track.artistName} • <span className="text-slate-500">{track.albumTitle}</span>
                    </p>
                  </div>
                </div>

                {/* Middle: Genre & Key */}
                <div className="hidden md:flex items-center gap-3 text-xs text-slate-400 px-4">
                  <span className="px-2.5 py-1 rounded-md bg-surface-panel text-slate-300 font-medium">
                    {track.genres[0]}
                  </span>
                  <span>{track.features.tempo} BPM</span>
                  <span className="text-emerald-400 font-semibold">{track.features.key}</span>
                </div>

                {/* Right: Actions (Like, Save, Play) */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => toggleLike(track.id)}
                    className={`p-2 rounded-xl transition-colors ${
                      isLiked ? 'text-emerald-400 bg-emerald-500/20' : 'text-slate-400 hover:text-white'
                    }`}
                    title={isLiked ? 'Liked' : 'Like'}
                  >
                    <ThumbsUp className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    onClick={() => toggleSave(track.id)}
                    className={`p-2 rounded-xl transition-colors ${
                      isSaved ? 'text-rose-400 bg-rose-500/20' : 'text-slate-400 hover:text-white'
                    }`}
                    title={isSaved ? 'Remove from saved' : 'Save to library'}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    onClick={() => handlePlay(track)}
                    className="p-2 rounded-xl bg-emerald-500 text-black hover:bg-emerald-400 transition-colors ml-1"
                    title={isPlayingThis ? 'Pause' : 'Play'}
                  >
                    {isPlayingThis ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
