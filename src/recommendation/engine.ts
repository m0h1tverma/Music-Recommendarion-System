import {
  Track,
  Artist,
  UserTastePreferences,
  RecommendationTuningWeights,
  ScoredRecommendation,
  FilterState,
  MoodType,
} from '../types/music';
import { scoreTrack, computeUserTasteCentroid, UserFeedbackState } from './scoring';
import { generateExplanation } from './explanations';
import { getColdStartRecommendations } from './coldStart';

export interface RecommendParams {
  catalog: Track[];
  artists: Artist[];
  preferences: UserTastePreferences;
  feedback: UserFeedbackState;
  tuning: RecommendationTuningWeights;
  filters?: Partial<FilterState>;
  limit?: number;
}

/**
 * Applies search & filters (genre, mood, decade, energy range, popularity, search query, hide heard).
 */
export function applyFilters(tracks: Track[], filters?: Partial<FilterState>, heardTrackIds: string[] = []): Track[] {
  if (!filters) return tracks;

  return tracks.filter((t) => {
    // 1. Text Search Query (Title, Artist, Album, Genre)
    if (filters.searchQuery && filters.searchQuery.trim() !== '') {
      const q = filters.searchQuery.toLowerCase().trim();
      const titleMatch = t.title.toLowerCase().includes(q);
      const artistMatch = t.artistName.toLowerCase().includes(q);
      const albumMatch = t.albumTitle.toLowerCase().includes(q);
      const genreMatch = t.genres.some((g) => g.toLowerCase().includes(q));
      if (!titleMatch && !artistMatch && !albumMatch && !genreMatch) return false;
    }

    // 2. Selected Genres filter
    if (filters.selectedGenres && filters.selectedGenres.length > 0) {
      const hasGenre = t.genres.some((g) =>
        filters.selectedGenres!.some((fg) => fg.toLowerCase() === g.toLowerCase())
      );
      if (!hasGenre) return false;
    }

    // 3. Selected Moods filter
    if (filters.selectedMoods && filters.selectedMoods.length > 0) {
      const hasMood = t.moods.some((m) => filters.selectedMoods!.includes(m));
      if (!hasMood) return false;
    }

    // 4. Decade filter
    if (filters.decade && filters.decade !== 'all') {
      const year = t.releaseYear;
      if (filters.decade === '1970s' && (year < 1970 || year > 1979)) return false;
      if (filters.decade === '1980s' && (year < 1980 || year > 1989)) return false;
      if (filters.decade === '1990s' && (year < 1990 || year > 1999)) return false;
      if (filters.decade === '2000s' && (year < 2000 || year > 2009)) return false;
      if (filters.decade === '2010s' && (year < 2010 || year > 2019)) return false;
      if (filters.decade === '2020s' && (year < 2020 || year > 2029)) return false;
    }

    // 5. Energy Range filter
    if (filters.energyRange) {
      const [minEnergy, maxEnergy] = filters.energyRange;
      if (t.features.energy < minEnergy || t.features.energy > maxEnergy) return false;
    }

    // 6. Minimum Popularity filter
    if (typeof filters.minPopularity === 'number' && filters.minPopularity > 0) {
      if (t.popularity < filters.minPopularity) return false;
    }

    // 7. Hide Already Heard filter
    if (filters.hideAlreadyHeard && heardTrackIds.includes(t.id)) {
      return false;
    }

    return true;
  });
}

/**
 * Main Hybrid Recommendation Engine.
 * Evaluates candidate tracks across multiple dimensions, applies user feedback modifiers,
 * generates transparent human-readable explanations, and returns ranked recommendations.
 */
export function getRecommendations(params: RecommendParams): ScoredRecommendation[] {
  const { catalog, artists, preferences, feedback, tuning, filters, limit = 20 } = params;

  // Build quick lookup maps
  const artistsMap = artists.reduce<Record<string, Artist>>((acc, a) => {
    acc[a.id] = a;
    return acc;
  }, {});

  const artistRelationsMap = artists.reduce<Record<string, string[]>>((acc, a) => {
    acc[a.id] = a.relatedArtistIds || [];
    return acc;
  }, {});

  const artistGenresMap = artists.reduce<Record<string, string[]>>((acc, a) => {
    acc[a.id] = a.genres || [];
    return acc;
  }, {});

  // Determine if user is in cold start (no onboarding preferences and no likes/saves)
  const hasTasteSetup =
    (preferences.selectedGenres && preferences.selectedGenres.length > 0) ||
    (preferences.selectedMoods && preferences.selectedMoods.length > 0) ||
    (preferences.favoriteArtistIds && preferences.favoriteArtistIds.length > 0);

  const hasFeedback = feedback.likes.length > 0 || feedback.saves.length > 0;

  if (!hasTasteSetup && !hasFeedback) {
    // Transparent Cold-Start Strategy
    const filteredTracks = applyFilters(catalog, filters, feedback.heard);
    return getColdStartRecommendations(filteredTracks, { limit });
  }

  // Find liked and saved tracks for centroid calculation
  const catalogMap = new Map<string, Track>(catalog.map((t) => [t.id, t]));
  const likedTracks = feedback.likes.map((id) => catalogMap.get(id)).filter((t): t is Track => !!t);
  const savedTracks = feedback.saves.map((id) => catalogMap.get(id)).filter((t): t is Track => !!t);

  const userCentroid = computeUserTasteCentroid(preferences, likedTracks, savedTracks);

  // Apply search/filters first to prune candidate set
  let candidates = applyFilters(catalog, filters, feedback.heard);

  // If filterAlreadyHeard is requested in tuning
  if (tuning.filterAlreadyHeard) {
    candidates = candidates.filter((t) => !feedback.heard.includes(t.id));
  }

  // Score each candidate track
  const scoredList: ScoredRecommendation[] = [];

  for (const track of candidates) {
    const { finalScore, matchPercentage, breakdown, isDisliked } = scoreTrack({
      track,
      preferences,
      feedback,
      tuning,
      userCentroid,
      artistRelationsMap,
      artistGenresMap,
    });

    // Exclude disliked tracks completely from recommendation feeds
    if (isDisliked) continue;

    const explanation = generateExplanation({
      track,
      breakdown,
      preferences,
      artistsMap,
      artistRelationsMap,
    });

    scoredList.push({
      track,
      score: finalScore,
      matchPercentage,
      primaryReason: explanation.primaryReason,
      secondaryReason: explanation.secondaryReason,
      badgeType: explanation.badgeType,
      breakdown,
    });
  }

  // Apply sorting
  const sortBy = filters?.sortBy || 'recommended';
  if (sortBy === 'recommended') {
    scoredList.sort((a, b) => b.score - a.score);
  } else if (sortBy === 'popularity') {
    scoredList.sort((a, b) => b.track.popularity - a.track.popularity);
  } else if (sortBy === 'energy') {
    scoredList.sort((a, b) => b.track.features.energy - a.track.features.energy);
  } else if (sortBy === 'newest') {
    scoredList.sort((a, b) => b.track.releaseYear - a.track.releaseYear);
  } else if (sortBy === 'title') {
    scoredList.sort((a, b) => a.track.title.localeCompare(b.track.title));
  }

  return scoredList.slice(0, limit);
}

/**
 * Finds tracks similar to a given track based on audio features and genres.
 */
export function getSimilarTracks(
  targetTrack: Track,
  catalog: Track[],
  limit: number = 6
): Track[] {
  const targetVector = [
    targetTrack.features.energy,
    targetTrack.features.valence,
    targetTrack.features.danceability,
    targetTrack.features.acousticness,
  ];

  return catalog
    .filter((t) => t.id !== targetTrack.id)
    .map((t) => {
      const vec = [t.features.energy, t.features.valence, t.features.danceability, t.features.acousticness];
      let distance = 0;
      for (let i = 0; i < 4; i++) distance += Math.pow(targetVector[i] - vec[i], 2);

      const genreBonus = t.genres.some((g) => targetTrack.genres.includes(g)) ? -0.2 : 0;
      const artistBonus = t.artistId === targetTrack.artistId ? -0.4 : 0;

      return { track: t, distance: Math.sqrt(distance) + genreBonus + artistBonus };
    })
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit)
    .map((item) => item.track);
}

/**
 * Curates a special mood-based slice of recommendations.
 */
export function getMoodSlice(
  catalog: Track[],
  mood: MoodType,
  limit: number = 8
): Track[] {
  return catalog
    .filter((t) => t.moods.includes(mood))
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, limit);
}
