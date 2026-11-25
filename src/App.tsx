import React, { useState, useMemo } from 'react';
import { TRACKS } from './data/tracks';
import { ARTISTS } from './data/artists';
import { CURATED_PLAYLISTS } from './data/playlists';
import { getRecommendations, getMoodSlice } from './recommendation';
import { useTaste, useFilters, usePlayer } from './store';
import { Navbar } from './components/layout/Navbar';
import { PlayerBar } from './components/layout/PlayerBar';
import { HeroBanner } from './components/discovery/HeroBanner';
import { ListeningContextBar } from './components/discovery/ListeningContextBar';
import { SearchAndFilterBar } from './components/search/SearchAndFilterBar';
import { TrackCard } from './components/discovery/TrackCard';
import { ArtistCard } from './components/discovery/ArtistCard';
import { PlaylistCard } from './components/discovery/PlaylistCard';
import { SavedTracksView } from './components/library/SavedTracksView';
import { TasteOnboardingModal } from './components/onboarding/TasteOnboardingModal';
import { RecommendationTunerModal } from './components/tuning/RecommendationTunerModal';
import { TasteProfileModal } from './components/library/TasteProfileModal';
import { EmptyState } from './components/common/EmptyState';
import {
  Sparkles,
  Flame,
  Compass,
  Radio,
  Disc3,
  SlidersHorizontal,
} from 'lucide-react';
import { Track } from './types/music';

export const App: React.FC = () => {
  const { preferences, feedback, tuning } = useTaste();
  const { filters, toggleFilterGenre, resetFilters } = useFilters();
  const { playTrack } = usePlayer();

  const [activeView, setActiveView] = useState<'discovery' | 'library' | 'artists' | 'playlists'>('discovery');
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isTunerOpen, setIsTunerOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Compute Primary Recommendations dynamically based on preferences, feedback, tuning, and filters
  const recommendations = useMemo(() => {
    return getRecommendations({
      catalog: TRACKS,
      artists: ARTISTS,
      preferences,
      feedback,
      tuning,
      filters,
      limit: 28,
    });
  }, [preferences, feedback, tuning, filters]);

  // Top pick recommendation for hero banner
  const topPick = recommendations[0];

  // Mood-specific slice
  const moodSliceTracks = useMemo(() => {
    const targetMood = preferences.activeListeningContext || preferences.selectedMoods[0] || 'late-night';
    return getMoodSlice(TRACKS, targetMood, 6);
  }, [preferences.activeListeningContext, preferences.selectedMoods]);

  // Deep cuts / Hidden gems slice
  const deepCutsRecommendations = useMemo(() => {
    return recommendations
      .filter((r) => r.track.popularity < 75 && !feedback.dislikes.includes(r.track.id))
      .slice(0, 6);
  }, [recommendations, feedback.dislikes]);

  const tracksMap = useMemo(() => new Map(TRACKS.map((t) => [t.id, t])), []);

  const handlePlayRecommendedList = (selectedTrack: Track) => {
    const trackQueue = recommendations.map((r) => r.track);
    playTrack(selectedTrack, trackQueue);
  };

  return (
    <div className="min-h-screen bg-[#090a0f] text-slate-100 flex flex-col font-sans pb-28">
      {/* Top Navbar */}
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenTuner={() => setIsTunerOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenOnboarding={() => setIsOnboardingOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* VIEW 1: DISCOVERY FEED */}
        {activeView === 'discovery' && (
          <div>
            {/* Hero Banner */}
            <HeroBanner
              topPick={topPick}
              onOpenTuner={() => setIsTunerOpen(true)}
              onOpenOnboarding={() => setIsOnboardingOpen(true)}
            />

            {/* Listening Context & Mood Switcher */}
            <ListeningContextBar />

            {/* Search & Multi-criteria Filter Bar */}
            <SearchAndFilterBar />

            {/* Primary Recommendations Section */}
            <section className="mb-12">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-400" />
                    Recommended For You
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Scored via hybrid acoustic vector similarity, genre affinity, and active mood weights.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-medium hidden sm:inline">
                    {recommendations.length} curated matches
                  </span>
                  <button
                    onClick={() => setIsTunerOpen(true)}
                    className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 font-semibold px-2 py-1 rounded-lg bg-surface-card border border-surface-border"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Tune</span>
                  </button>
                </div>
              </div>

              {/* Recommendations Grid or Empty State */}
              {recommendations.length === 0 ? (
                <EmptyState
                  title="No matching tracks found"
                  description="Your active filters (genre, energy range, or search query) didn't match any tracks in the catalog."
                  actionText="Clear All Filters"
                  onAction={resetFilters}
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {recommendations.map((rec) => (
                    <TrackCard
                      key={rec.track.id}
                      recommendation={rec}
                      onPlayList={handlePlayRecommendedList}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Contextual Mood Spotlight Carousel */}
            {moodSliceTracks.length > 0 && (
              <section className="mb-12 pt-6 border-t border-surface-border/60">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                      <Flame className="w-4 h-4 text-purple-400" />
                      Session Spotlight: {preferences.activeListeningContext || 'Late Night Vibes'}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Curated tracks aligned with target energy and acoustic dynamics for this mood.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  {moodSliceTracks.map((track) => (
                    <div
                      key={track.id}
                      onClick={() => playTrack(track, moodSliceTracks)}
                      className="group p-3 rounded-2xl bg-surface-card border border-surface-border/70 hover:border-purple-500/40 hover:bg-surface-cardHover cursor-pointer transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-surface-panel shadow-sm mb-2.5">
                          <img
                            src={track.coverUrl}
                            alt={track.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <h5 className="text-xs font-semibold text-white truncate group-hover:text-purple-300">
                          {track.title}
                        </h5>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">
                          {track.artistName}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium mt-2 pt-2 border-t border-surface-border/40">
                        <span>{track.features.tempo} BPM</span>
                        <span className="text-purple-400">Energy {Math.round(track.features.energy * 100)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Hidden Gems & Deep Cuts Section */}
            {deepCutsRecommendations.length > 0 && (
              <section className="mb-12 pt-6 border-t border-surface-border/60">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                      <Compass className="w-4 h-4 text-amber-400" />
                      Under-the-Radar & Deep Cuts
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      High acoustic quality gems with lower mainstream popularity to expand your listening horizon.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  {deepCutsRecommendations.map((rec) => (
                    <div
                      key={rec.track.id}
                      onClick={() => playTrack(rec.track)}
                      className="group p-3 rounded-2xl bg-surface-card border border-surface-border/70 hover:border-amber-500/40 hover:bg-surface-cardHover cursor-pointer transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-surface-panel shadow-sm mb-2.5">
                          <img
                            src={rec.track.coverUrl}
                            alt={rec.track.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <h5 className="text-xs font-semibold text-white truncate group-hover:text-amber-300">
                          {rec.track.title}
                        </h5>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">
                          {rec.track.artistName}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium mt-2 pt-2 border-t border-surface-border/40">
                        <span>{rec.track.releaseYear}</span>
                        <span className="text-amber-400 font-bold">{rec.matchPercentage}% Fit</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* VIEW 2: CURATED PLAYLISTS */}
        {activeView === 'playlists' && (
          <div>
            <div className="mb-8 pb-4 border-b border-surface-border">
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
                <Disc3 className="w-7 h-7 text-emerald-400" />
                Editorial Playlists
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Hand-curated thematic mixes built around sonic textures, tempos, and emotional vibes.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {CURATED_PLAYLISTS.map((pl) => {
                const plTracks = pl.trackIds
                  .map((id) => tracksMap.get(id))
                  .filter((t): t is Track => !!t);

                return <PlaylistCard key={pl.id} playlist={pl} tracks={plTracks} />;
              })}
            </div>
          </div>
        )}

        {/* VIEW 3: ARTIST GRAPH */}
        {activeView === 'artists' && (
          <div>
            <div className="mb-8 pb-4 border-b border-surface-border">
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
                <Radio className="w-7 h-7 text-cyan-400" />
                Artist Explorer & Relations
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Explore the relational graph of artists, monthly listeners, and interconnected music signatures.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {ARTISTS.map((artist) => (
                <ArtistCard
                  key={artist.id}
                  artist={artist}
                  onSelectGenre={(genre) => {
                    toggleFilterGenre(genre);
                    setActiveView('discovery');
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* VIEW 4: SAVED LIBRARY */}
        {activeView === 'library' && (
          <SavedTracksView onExplore={() => setActiveView('discovery')} />
        )}
      </main>

      {/* Persistent Audio Player Bar */}
      <PlayerBar />

      {/* Modals */}
      <TasteOnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
      />

      <RecommendationTunerModal
        isOpen={isTunerOpen}
        onClose={() => setIsTunerOpen(false)}
      />

      <TasteProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        onOpenOnboarding={() => {
          setIsProfileOpen(false);
          setIsOnboardingOpen(true);
        }}
      />
    </div>
  );
};

export default App;
