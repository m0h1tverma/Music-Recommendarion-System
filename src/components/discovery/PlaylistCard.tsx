import React from 'react';
import { Playlist, Track } from '../../types/music';
import { Play, Disc3 } from 'lucide-react';
import { usePlayer } from '../../store';

interface PlaylistCardProps {
  playlist: Playlist;
  tracks: Track[];
}

export const PlaylistCard: React.FC<PlaylistCardProps> = ({ playlist, tracks }) => {
  const { playTrack } = usePlayer();

  const handlePlayPlaylist = () => {
    if (tracks.length > 0) {
      playTrack(tracks[0], tracks);
    }
  };

  return (
    <div
      onClick={handlePlayPlaylist}
      className="group rounded-2xl p-4 bg-surface-card border border-surface-border/70 hover:border-emerald-500/40 hover:bg-surface-cardHover hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between"
    >
      <div>
        <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-surface-panel shadow-md mb-3">
          <img
            src={playlist.coverUrl}
            alt={playlist.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500 text-black flex items-center justify-center shadow-lg shadow-emerald-500/30 transform scale-90 group-hover:scale-100 transition-transform">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </div>
          </div>
          <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold flex items-center gap-1">
            <Disc3 className="w-3 h-3 text-emerald-400" />
            <span>{playlist.trackIds.length} tracks</span>
          </div>
        </div>

        <h4 className="text-base font-semibold text-white tracking-tight line-clamp-1 group-hover:text-emerald-400 transition-colors">
          {playlist.title}
        </h4>
        <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
          {playlist.description}
        </p>
      </div>

      <div className="text-[11px] text-slate-500 font-medium mt-3 pt-2 border-t border-surface-border/40">
        Curated by <span className="text-slate-400">{playlist.curator}</span>
      </div>
    </div>
  );
};
