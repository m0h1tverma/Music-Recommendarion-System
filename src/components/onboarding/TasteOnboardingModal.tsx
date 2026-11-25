import React, { useState } from 'react';
import { GENRES, MOODS } from '../../data/genres';
import { ARTISTS } from '../../data/artists';
import { TRACKS } from '../../data/tracks';
import { UserTastePreferences, MoodType } from '../../types/music';
import { useTaste } from '../../store';
import {
  X,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Heart,
} from 'lucide-react';

interface TasteOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ARCHETYPES = [
  {
    id: 'night-owl',
    name: 'Eclectic Night Owl',
    description: 'Moody synth pads, midnight drives, neon reflections, and downtempo flow.',
    genres: ['Synthwave', 'Neo-Soul & R&B', 'Lo-Fi Hip Hop'],
    moods: ['late-night', 'focus'] as MoodType[],
    artists: ['art-kavinsky-style', 'art-tycho-style'],
    emoji: '🌃',
  },
  {
    id: 'workout-warrior',
    name: 'Kinetic Adrenaline Runner',
    description: 'High-octane electronic beats, driving basslines, and adrenaline-fueled workouts.',
    genres: ['Techno & Industrial', 'Cyberpunk & Darksynth', 'Deep House'],
    moods: ['workout', 'party'] as MoodType[],
    artists: ['art-bicep-style', 'art-gunship-style'],
    emoji: '⚡',
  },
  {
    id: 'focus-architect',
    name: 'Deep Focus Architect',
    description: 'Ambient stillness, tape loops, minimal distraction, and flow-state sonic textures.',
    genres: ['Ambient & Drone', 'Lo-Fi Hip Hop', 'Post-Rock'],
    moods: ['focus', 'ambient'] as MoodType[],
    artists: ['art-tycho-style', 'art-lofi-girl-style'],
    emoji: '🧠',
  },
  {
    id: 'analog-purist',
    name: 'Coffeehouse Vinyl Purist',
    description: 'Warm fingerpicked acoustics, intimate vocals, indie rock, and dusty vinyl.',
    genres: ['Acoustic Folk', 'Indie Rock', 'Dream Pop & Shoegaze'],
    moods: ['chill', 'melancholic'] as MoodType[],
    artists: ['art-phoebe-style', 'art-boniver-style'],
    emoji: '☕',
  },
];

export const TasteOnboardingModal: React.FC<TasteOnboardingModalProps> = ({ isOpen, onClose }) => {
  const { preferences, completeOnboarding } = useTaste();

  const [step, setStep] = useState<number>(1);
  const [selectedGenres, setSelectedGenres] = useState<string[]>(preferences.selectedGenres || []);
  const [selectedMoods, setSelectedMoods] = useState<MoodType[]>(preferences.selectedMoods || []);
  const [selectedArtistIds, setSelectedArtistIds] = useState<string[]>(
    preferences.favoriteArtistIds || []
  );
  const [seedTrackIds, setSeedTrackIds] = useState<string[]>(preferences.seedTrackIds || []);
  const [selectedArchetype, setSelectedArchetype] = useState<string | undefined>(
    preferences.archetype
  );

  if (!isOpen) return null;

  const handleApplyArchetype = (arc: (typeof ARCHETYPES)[0]) => {
    setSelectedArchetype(arc.name);
    setSelectedGenres(arc.genres);
    setSelectedMoods(arc.moods);
    setSelectedArtistIds(arc.artists);
  };

  const toggleGenre = (genreName: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genreName) ? prev.filter((g) => g !== genreName) : [...prev, genreName]
    );
  };

  const toggleMood = (moodId: MoodType) => {
    setSelectedMoods((prev) =>
      prev.includes(moodId) ? prev.filter((m) => m !== moodId) : [...prev, moodId]
    );
  };

  const toggleArtist = (artistId: string) => {
    setSelectedArtistIds((prev) =>
      prev.includes(artistId) ? prev.filter((a) => a !== artistId) : [...prev, artistId]
    );
  };

  const toggleSeedTrack = (trackId: string) => {
    setSeedTrackIds((prev) =>
      prev.includes(trackId) ? prev.filter((t) => t !== trackId) : [...prev, trackId]
    );
  };

  const handleFinish = () => {
    const updatedPrefs: UserTastePreferences = {
      selectedGenres,
      selectedMoods,
      favoriteArtistIds: selectedArtistIds,
      seedTrackIds,
      archetype: selectedArchetype || 'Custom Taste',
      preferredDecades: ['2020s', '2010s', '1980s'],
      activeListeningContext: selectedMoods[0] || undefined,
    };
    completeOnboarding(updatedPrefs);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-surface-card border border-surface-border rounded-3xl p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[92vh]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white hover:bg-surface-panel transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Stepper Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-surface-border/60">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Taste Calibration Profile</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {step === 1 && 'Choose Your Sonic Archetype'}
              {step === 2 && 'Select Your Favorite Genres'}
              {step === 3 && 'Pick Artists You Admire'}
              {step === 4 && 'Tune Your Listening Moods'}
              {step === 5 && 'Seed Initial Tracks'}
            </h2>
          </div>

          <div className="text-xs font-semibold text-slate-400 bg-surface-panel px-3 py-1.5 rounded-full border border-surface-border">
            Step {step} of 5
          </div>
        </div>

        {/* STEP 1: Archetypes */}
        {step === 1 && (
          <div>
            <p className="text-sm text-slate-400 mb-6">
              Start with a curated taste profile or skip to customize every genre and artist manually.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              {ARCHETYPES.map((arc) => {
                const isSelected = selectedArchetype === arc.name;
                return (
                  <div
                    key={arc.id}
                    onClick={() => handleApplyArchetype(arc)}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-emerald-950/30 border-emerald-500 shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-500/50'
                        : 'bg-surface-panel/70 border-surface-border hover:border-surface-borderHover hover:bg-surface-panel'
                    }`}
                  >
                    <div>
                      <div className="text-3xl mb-3">{arc.emoji}</div>
                      <h4 className="text-base font-bold text-white mb-1">{arc.name}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed mb-4">
                        {arc.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-3 border-t border-surface-border/50">
                      {arc.genres.map((g) => (
                        <span
                          key={g}
                          className="px-2 py-0.5 rounded-md bg-surface-card text-[11px] font-medium text-slate-300"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: Genres */}
        {step === 2 && (
          <div>
            <p className="text-sm text-slate-400 mb-6">
              Select at least 2 genres that resonate with your music style.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
              {GENRES.map((g) => {
                const isChecked = selectedGenres.includes(g.name);
                return (
                  <div
                    key={g.id}
                    onClick={() => toggleGenre(g.name)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                      isChecked
                        ? 'bg-emerald-950/40 border-emerald-500 text-white shadow-md'
                        : 'bg-surface-panel/60 border-surface-border text-slate-300 hover:border-surface-borderHover'
                    }`}
                  >
                    <div>
                      <h5 className="text-sm font-semibold text-white">{g.name}</h5>
                      <p className="text-[11px] text-slate-400 line-clamp-1">{g.description}</p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ml-2 ${
                        isChecked
                          ? 'bg-emerald-500 border-emerald-400 text-black'
                          : 'border-slate-600'
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: Artists */}
        {step === 3 && (
          <div>
            <p className="text-sm text-slate-400 mb-6">
              Choose artists you like. The recommendation graph uses their acoustic profiles and related artist relationships.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8 max-h-96 overflow-y-auto pr-1">
              {ARTISTS.map((artist) => {
                const isFavorite = selectedArtistIds.includes(artist.id);
                return (
                  <div
                    key={artist.id}
                    onClick={() => toggleArtist(artist.id)}
                    className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
                      isFavorite
                        ? 'bg-emerald-950/30 border-emerald-500 shadow-md'
                        : 'bg-surface-panel/60 border-surface-border hover:border-surface-borderHover'
                    }`}
                  >
                    <img
                      src={artist.imageUrl}
                      alt={artist.name}
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h5 className="text-xs font-semibold text-white truncate">{artist.name}</h5>
                      <p className="text-[10px] text-slate-400 truncate">{artist.genres[0]}</p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                        isFavorite ? 'bg-emerald-500 border-emerald-400 text-black' : 'border-slate-600'
                      }`}
                    >
                      {isFavorite && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 4: Moods */}
        {step === 4 && (
          <div>
            <p className="text-sm text-slate-400 mb-6">
              Which listening sessions matter most to you? We use this to balance energy, tempo, and instrumentalness.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              {MOODS.map((m) => {
                const isSelected = selectedMoods.includes(m.id);
                return (
                  <div
                    key={m.id}
                    onClick={() => toggleMood(m.id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-purple-950/40 border-purple-500 shadow-md ring-1 ring-purple-500/40'
                        : 'bg-surface-panel/60 border-surface-border hover:border-surface-borderHover'
                    }`}
                  >
                    <div className="text-2xl mb-2">{m.emoji}</div>
                    <h5 className="text-xs font-bold text-white mb-1">{m.label}</h5>
                    <p className="text-[10px] text-slate-400 leading-tight mb-3">{m.description}</p>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center self-end border ${
                        isSelected ? 'bg-purple-500 border-purple-400 text-white' : 'border-slate-600'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 5: Starter Tracks */}
        {step === 5 && (
          <div>
            <p className="text-sm text-slate-400 mb-6">
              Pick a few starter tracks you enjoy to calculate your initial acoustic centroid.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 max-h-96 overflow-y-auto pr-1">
              {TRACKS.slice(0, 12).map((t) => {
                const isLiked = seedTrackIds.includes(t.id);
                return (
                  <div
                    key={t.id}
                    onClick={() => toggleSeedTrack(t.id)}
                    className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
                      isLiked
                        ? 'bg-emerald-950/30 border-emerald-500 shadow-md'
                        : 'bg-surface-panel/60 border-surface-border hover:border-surface-borderHover'
                    }`}
                  >
                    <img
                      src={t.coverUrl}
                      alt={t.title}
                      className="w-11 h-11 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h5 className="text-xs font-semibold text-white truncate">{t.title}</h5>
                      <p className="text-[11px] text-slate-400 truncate">{t.artistName}</p>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                        isLiked ? 'bg-emerald-500 border-emerald-400 text-black' : 'border-slate-600'
                      }`}
                    >
                      {isLiked ? (
                        <Check className="w-4 h-4 stroke-[3]" />
                      ) : (
                        <Heart className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-surface-border">
          {step > 1 ? (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-panel hover:bg-surface-border border border-surface-border text-white text-xs font-semibold transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-lg shadow-emerald-900/30"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-extrabold transition-all shadow-xl shadow-emerald-500/30 active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              Calibrate & Discover
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
