import {
  Track,
  UserTastePreferences,
  ScoreBreakdown,
  RecommendationBadgeType,
  Artist,
} from '../types/music';

export interface ExplanationResult {
  primaryReason: string;
  secondaryReason: string;
  badgeType: RecommendationBadgeType;
}

export function generateExplanation(params: {
  track: Track;
  breakdown: ScoreBreakdown;
  preferences: UserTastePreferences;
  artistsMap: Record<string, Artist>;
  artistRelationsMap: Record<string, string[]>;
}): ExplanationResult {
  const { track, breakdown, preferences, artistsMap, artistRelationsMap } = params;

  const { genreScore, moodScore, featureScore, serendipityScore, popularityScore } = breakdown;
  const activeMood = preferences.activeListeningContext;
  const favoriteArtistIds = preferences.favoriteArtistIds || [];
  const selectedGenres = preferences.selectedGenres || [];

  // 1. Direct Favorite Artist
  if (favoriteArtistIds.includes(track.artistId)) {
    return {
      primaryReason: `By ${track.artistName}, from your favorite artists`,
      secondaryReason: `Aligned with your ${track.genres.slice(0, 2).join(' & ')} preferences`,
      badgeType: 'artist',
    };
  }

  // 2. Related Artist to a Favorite
  for (const favId of favoriteArtistIds) {
    const related = artistRelationsMap[favId] || [];
    if (related.includes(track.artistId)) {
      const favArtist = artistsMap[favId]?.name || 'artists you like';
      return {
        primaryReason: `Similar style to ${favArtist}`,
        secondaryReason: `Shared ${track.genres[0] || 'music'} sound signature`,
        badgeType: 'artist',
      };
    }
  }

  // 3. Active Mood Match
  if (activeMood && moodScore >= 75) {
    const moodCapitalized = activeMood.charAt(0).toUpperCase() + activeMood.slice(1).replace('-', ' ');
    const energyDescriptor = track.features.energy > 0.7 ? 'High energy' : track.features.energy < 0.4 ? 'Mellow' : 'Balanced';
    return {
      primaryReason: `Curated for your ${moodCapitalized} session`,
      secondaryReason: `${energyDescriptor} sound with ${track.features.tempo} BPM tempo`,
      badgeType: 'mood',
    };
  }

  // 4. Strong Genre Match
  const matchingGenre = track.genres.find((g) =>
    selectedGenres.some((sg) => sg.toLowerCase() === g.toLowerCase())
  );
  if (matchingGenre && genreScore >= 70) {
    return {
      primaryReason: `Popular in your selected genre: ${matchingGenre}`,
      secondaryReason: `Matches ${Math.round(featureScore)}% of your acoustic profile`,
      badgeType: 'genre',
    };
  }

  // 5. Audio Sonic Fit (Acoustic / Energy / Danceability alignment)
  if (featureScore >= 75) {
    const featureDetail =
      track.features.energy > 0.75
        ? 'high-octane energy'
        : track.features.acousticness > 0.6
        ? 'organic acoustic instrumentation'
        : track.features.danceability > 0.75
        ? 'infectious rhythmic groove'
        : 'dynamic instrumental arrangement';
    return {
      primaryReason: `Matches your sonic acoustic profile`,
      secondaryReason: `Selected for its ${featureDetail}`,
      badgeType: 'audio-fit',
    };
  }

  // 6. Emerging / Discovery Pick
  if (serendipityScore >= 70 && track.popularity < 65) {
    return {
      primaryReason: `Emerging discovery pick`,
      secondaryReason: `Under-the-radar gem in ${track.genres[0] || 'the underground'}`,
      badgeType: 'emerging',
    };
  }

  // 7. Trending Hit
  if (popularityScore >= 75 && track.popularity >= 80) {
    return {
      primaryReason: `Trending worldwide right now`,
      secondaryReason: `Chart-topping favorite in ${track.genres[0] || 'modern music'}`,
      badgeType: 'trending',
    };
  }

  // 8. General Hybrid Match
  return {
    primaryReason: `Matches your overall taste profile`,
    secondaryReason: `Combines elements of ${track.genres.slice(0, 2).join(' & ')}`,
    badgeType: 'hybrid',
  };
}
