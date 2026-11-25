import React from 'react';
import { Artist } from '../../types/music';
import { Users, Heart } from 'lucide-react';
import { useTaste } from '../../store';

interface ArtistCardProps {
  artist: Artist;
  onSelectGenre?: (genre: string) => void;
}

export const ArtistCard: React.FC<ArtistCardProps> = ({ artist, onSelectGenre }) => {
  const { preferences, updatePreferences } = useTaste();
  const isFavorite = preferences.favoriteArtistIds.includes(artist.id);

  const toggleFavoriteArtist = () => {
    const updated = isFavorite
      ? preferences.favoriteArtistIds.filter((id) => id !== artist.id)
      : [...preferences.favoriteArtistIds, artist.id];
    updatePreferences({ favoriteArtistIds: updated });
  };

  const formatFollowers = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${Math.round(count / 1000)}k`;
    return count.toString();
  };

  return (
    <div className="group rounded-2xl p-4 bg-surface-card border border-surface-border/70 hover:border-surface-borderHover hover:bg-surface-cardHover transition-all flex flex-col justify-between">
      <div>
        <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-surface-panel shadow-md mb-3">
          <img
            src={artist.imageUrl}
            alt={artist.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <button
            onClick={toggleFavoriteArtist}
            aria-label={isFavorite ? `Unfavorite ${artist.name}` : `Favorite ${artist.name}`}
            className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md transition-all shadow-md ${
              isFavorite
                ? 'bg-emerald-500 text-black'
                : 'bg-black/60 text-white/80 hover:text-white hover:bg-black/80'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        <h4 className="text-base font-semibold text-white tracking-tight line-clamp-1">
          {artist.name}
        </h4>

        <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
          <Users className="w-3 h-3 text-slate-500" />
          <span>{formatFollowers(artist.monthlyListeners)} monthly listeners</span>
        </div>

        <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
          {artist.bio}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-surface-border/50">
        {artist.genres.slice(0, 2).map((g) => (
          <span
            key={g}
            onClick={() => onSelectGenre && onSelectGenre(g)}
            className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-surface-panel text-slate-300 hover:text-emerald-400 hover:bg-surface-border cursor-pointer transition-colors"
          >
            {g}
          </span>
        ))}
      </div>
    </div>
  );
};
