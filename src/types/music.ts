export type MoodType =
  | 'chill'
  | 'focus'
  | 'workout'
  | 'party'
  | 'late-night'
  | 'upbeat'
  | 'melancholic'
  | 'ambient';

export interface AudioFeatures {
  energy: number;           // 0.0 - 1.0 (intensity, noise, fast tempo)
  valence: number;          // 0.0 - 1.0 (musical positiveness: high = happy/cheerful, low = sad/dark)
  danceability: number;     // 0.0 - 1.0 (rhythm regularity, beat strength)
  acousticness: number;     // 0.0 - 1.0 (organic/acoustic instrument presence)
  tempo: number;            // BPM (e.g. 65 - 175)
  instrumentalness: number; // 0.0 - 1.0 (likelihood of no vocals)
  speechiness: number;      // 0.0 - 1.0 (spoken words presence)
  key: string;              // e.g. "C Major", "A Minor", "F# Minor"
}

export interface Track {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  albumId: string;
  albumTitle: string;
  coverUrl: string;
  duration: number;         // seconds
  releaseYear: number;
  genres: string[];
  moods: MoodType[];
  popularity: number;       // 0 - 100
  features: AudioFeatures;
  previewUrl?: string;      // Optional audio URL or synthesized sound
}

export interface Artist {
  id: string;
  name: string;
  genres: string[];
  imageUrl: string;
  bio: string;
  monthlyListeners: number;
  relatedArtistIds: string[];
}

export interface Album {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  coverUrl: string;
  releaseYear: number;
  genres: string[];
  trackCount: number;
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  coverUrl: string;
  curator: string;
  trackIds: string[];
  genre?: string;
  mood?: MoodType;
}

export interface GenreInfo {
  id: string;
  name: string;
  description: string;
  color: string;
  iconName: string;
  typicalBpm: [number, number];
  primaryMoods: MoodType[];
}

export interface MoodInfo {
  id: MoodType;
  label: string;
  description: string;
  emoji: string;
  color: string;
  targetEnergy: number;
  targetValence: number;
}

export interface UserTastePreferences {
  selectedGenres: string[];
  selectedMoods: MoodType[];
  favoriteArtistIds: string[];
  seedTrackIds: string[];
  archetype?: string;
  preferredDecades: string[];
  activeListeningContext?: MoodType;
}

export interface RecommendationTuningWeights {
  discoveryFactor: number;     // 0.0 (safe/familiar) to 1.0 (maximum serendipity/adventurous)
  genreWeight: number;         // 0.0 to 1.0
  artistWeight: number;        // 0.0 to 1.0
  audioFeatureWeight: number;  // 0.0 to 1.0
  moodWeight: number;          // 0.0 to 1.0
  popularityBias: number;      // -1.0 (deep cuts / indie) to +1.0 (mainstream hits)
  filterAlreadyHeard: boolean;
}

export type RecommendationBadgeType =
  | 'mood'
  | 'artist'
  | 'genre'
  | 'emerging'
  | 'trending'
  | 'hybrid'
  | 'audio-fit';

export interface ScoreBreakdown {
  genreScore: number;
  artistScore: number;
  moodScore: number;
  featureScore: number;
  feedbackModifier: number;
  serendipityScore: number;
  popularityScore: number;
}

export interface ScoredRecommendation {
  track: Track;
  score: number;             // 0.0 - 100.0
  matchPercentage: number;   // 0 - 99%
  primaryReason: string;
  secondaryReason: string;
  badgeType: RecommendationBadgeType;
  breakdown: ScoreBreakdown;
}

export interface FilterState {
  searchQuery: string;
  selectedGenres: string[];
  selectedMoods: MoodType[];
  decade: string;            // 'all' | '1970s' | '1980s' | '1990s' | '2000s' | '2010s' | '2020s'
  energyRange: [number, number]; // [0.0, 1.0]
  minPopularity: number;     // 0 - 100
  hideAlreadyHeard: boolean;
  sortBy: 'recommended' | 'popularity' | 'energy' | 'newest' | 'title';
}
