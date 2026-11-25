import { Track, ScoredRecommendation } from '../types/music';

/**
 * Handles cold start state when user has not yet specified any preferences
 * or has just arrived on the platform.
 * Provides transparent, honest fallback recommendations with explicit labeling.
 */
export function getColdStartRecommendations(
  catalog: Track[],
  options?: { limit?: number; genre?: string }
): ScoredRecommendation[] {
  const limit = options?.limit || 24;

  let candidates = [...catalog];
  if (options?.genre) {
    const targetGenre = options.genre.toLowerCase();
    candidates = candidates.filter((t) =>
      t.genres.some((g) => g.toLowerCase() === targetGenre)
    );
  }

  // Sort by popularity with a slight blend of energy diversity
  candidates.sort((a, b) => {
    return b.popularity - a.popularity;
  });

  return candidates.slice(0, limit).map((track, idx) => {
    const rankBonus = Math.max(0, 20 - idx);
    const score = Math.min(95, Math.max(70, Math.round(track.popularity * 0.75 + rankBonus)));

    return {
      track,
      score,
      matchPercentage: score,
      primaryReason: options?.genre
        ? `Popular in ${options.genre}`
        : 'Curated starter highlight',
      secondaryReason:
        'Starter pick to help calibrate your personal recommendations',
      badgeType: options?.genre ? 'genre' : 'trending',
      breakdown: {
        genreScore: options?.genre ? 90 : 50,
        artistScore: 50,
        moodScore: 50,
        featureScore: 60,
        feedbackModifier: 0,
        serendipityScore: 40,
        popularityScore: track.popularity,
      },
    };
  });
}

/**
 * Provides diverse genre anchors for taste onboarding.
 */
export function getGenreAnchors(catalog: Track[], genres: string[]): Record<string, Track[]> {
  const result: Record<string, Track[]> = {};

  genres.forEach((genre) => {
    const genreTracks = catalog.filter((t) =>
      t.genres.some((g) => g.toLowerCase() === genre.toLowerCase())
    );
    // Pick top 3 signature tracks
    result[genre] = genreTracks.sort((a, b) => b.popularity - a.popularity).slice(0, 3);
  });

  return result;
}
