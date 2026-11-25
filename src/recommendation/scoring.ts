import {
  Track,
  AudioFeatures,
  UserTastePreferences,
  RecommendationTuningWeights,
  ScoreBreakdown,
  MoodType,
} from '../types/music';
import {
  extractAudioVector,
  calculateCosineSimilarity,
  calculateFeatureDistanceSimilarity,
  calculateJaccardSimilarity,
  calculateArtistProximity,
} from './similarity';

export interface UserFeedbackState {
  likes: string[];
  dislikes: string[];
  saves: string[];
  skips: Record<string, number>;
  heard: string[];
}

// Mood feature target profiles
export const MOOD_AUDIO_PROFILES: Record<
  MoodType,
  Partial<AudioFeatures> & { preferredGenres?: string[] }
> = {
  chill: {
    energy: 0.35,
    valence: 0.55,
    danceability: 0.45,
    acousticness: 0.65,
    tempo: 85,
    instrumentalness: 0.4,
  },
  focus: {
    energy: 0.4,
    valence: 0.45,
    danceability: 0.3,
    acousticness: 0.6,
    tempo: 90,
    instrumentalness: 0.75, // high instrumental for concentration
  },
  workout: {
    energy: 0.88,
    valence: 0.75,
    danceability: 0.82,
    acousticness: 0.1,
    tempo: 135,
    instrumentalness: 0.2,
  },
  party: {
    energy: 0.85,
    valence: 0.8,
    danceability: 0.9,
    acousticness: 0.15,
    tempo: 124,
    instrumentalness: 0.1,
  },
  'late-night': {
    energy: 0.45,
    valence: 0.38,
    danceability: 0.55,
    acousticness: 0.5,
    tempo: 95,
    instrumentalness: 0.5,
  },
  upbeat: {
    energy: 0.78,
    valence: 0.85,
    danceability: 0.75,
    acousticness: 0.3,
    tempo: 120,
    instrumentalness: 0.1,
  },
  melancholic: {
    energy: 0.28,
    valence: 0.2,
    danceability: 0.35,
    acousticness: 0.75,
    tempo: 76,
    instrumentalness: 0.45,
  },
  ambient: {
    energy: 0.2,
    valence: 0.4,
    danceability: 0.15,
    acousticness: 0.85,
    tempo: 70,
    instrumentalness: 0.9,
  },
};

/**
 * Computes the aggregate audio taste centroid based on user's liked and saved tracks.
 * If no likes/saves exist yet, synthesizes an initial taste centroid from onboarding preferences.
 */
export function computeUserTasteCentroid(
  preferences: UserTastePreferences,
  likedTracks: Track[],
  savedTracks: Track[]
): AudioFeatures {
  const profileTracks = [...likedTracks, ...savedTracks];

  if (profileTracks.length > 0) {
    const sum = profileTracks.reduce(
      (acc, t) => {
        acc.energy += t.features.energy;
        acc.valence += t.features.valence;
        acc.danceability += t.features.danceability;
        acc.acousticness += t.features.acousticness;
        acc.tempo += t.features.tempo;
        acc.instrumentalness += t.features.instrumentalness;
        return acc;
      },
      { energy: 0, valence: 0, danceability: 0, acousticness: 0, tempo: 0, instrumentalness: 0 }
    );

    const n = profileTracks.length;
    return {
      energy: sum.energy / n,
      valence: sum.valence / n,
      danceability: sum.danceability / n,
      acousticness: sum.acousticness / n,
      tempo: sum.tempo / n,
      instrumentalness: sum.instrumentalness / n,
      speechiness: 0.1,
      key: 'Various',
    };
  }

  // Fallback to onboarding mood/genre averages
  const targetMoods = preferences.selectedMoods;
  if (targetMoods.length > 0) {
    let sumEnergy = 0;
    let sumValence = 0;
    let sumDance = 0;
    let sumAcoustic = 0;
    let sumTempo = 0;
    let sumInst = 0;

    targetMoods.forEach((m) => {
      const p = MOOD_AUDIO_PROFILES[m];
      sumEnergy += p.energy ?? 0.5;
      sumValence += p.valence ?? 0.5;
      sumDance += p.danceability ?? 0.5;
      sumAcoustic += p.acousticness ?? 0.4;
      sumTempo += p.tempo ?? 110;
      sumInst += p.instrumentalness ?? 0.3;
    });

    const count = targetMoods.length;
    return {
      energy: sumEnergy / count,
      valence: sumValence / count,
      danceability: sumDance / count,
      acousticness: sumAcoustic / count,
      tempo: sumTempo / count,
      instrumentalness: sumInst / count,
      speechiness: 0.1,
      key: 'Neutral',
    };
  }

  // Neutral balanced centroid
  return {
    energy: 0.6,
    valence: 0.55,
    danceability: 0.6,
    acousticness: 0.35,
    tempo: 115,
    instrumentalness: 0.25,
    speechiness: 0.1,
    key: 'C Major',
  };
}

/**
 * Calculates mood alignment score [0.0, 1.0] between a track and active or preferred moods.
 */
export function calculateMoodScore(track: Track, activeMood?: MoodType, preferredMoods: MoodType[] = []): number {
  if (activeMood) {
    // If track explicitly lists the active mood
    const tagMatch = track.moods.includes(activeMood) ? 0.95 : 0.0;

    // Feature distance to mood ideal profile
    const profile = MOOD_AUDIO_PROFILES[activeMood];
    const idealFeatures: AudioFeatures = {
      energy: profile.energy ?? 0.5,
      valence: profile.valence ?? 0.5,
      danceability: profile.danceability ?? 0.5,
      acousticness: profile.acousticness ?? 0.5,
      tempo: profile.tempo ?? 110,
      instrumentalness: profile.instrumentalness ?? 0.3,
      speechiness: 0.1,
      key: track.features.key,
    };

    const vecIdeal = extractAudioVector(idealFeatures);
    const vecTrack = extractAudioVector(track.features);
    const featureFit = calculateFeatureDistanceSimilarity(vecIdeal, vecTrack);

    return Math.max(tagMatch, featureFit * 0.9);
  }

  if (preferredMoods.length > 0) {
    const jaccard = calculateJaccardSimilarity(track.moods, preferredMoods);
    if (jaccard > 0) return Math.min(1.0, 0.4 + jaccard * 0.6);

    // Check closest preferred mood feature fit
    let maxFit = 0;
    preferredMoods.forEach((m) => {
      const p = MOOD_AUDIO_PROFILES[m];
      const ideal: AudioFeatures = {
        energy: p.energy ?? 0.5,
        valence: p.valence ?? 0.5,
        danceability: p.danceability ?? 0.5,
        acousticness: p.acousticness ?? 0.5,
        tempo: p.tempo ?? 110,
        instrumentalness: p.instrumentalness ?? 0.3,
        speechiness: 0.1,
        key: track.features.key,
      };
      const fit = calculateFeatureDistanceSimilarity(extractAudioVector(ideal), extractAudioVector(track.features));
      if (fit > maxFit) maxFit = fit;
    });
    return maxFit * 0.75;
  }

  return 0.5; // neutral
}

/**
 * Calculates full composite recommendation score and transparent breakdown for a track.
 */
export function scoreTrack(params: {
  track: Track;
  preferences: UserTastePreferences;
  feedback: UserFeedbackState;
  tuning: RecommendationTuningWeights;
  userCentroid: AudioFeatures;
  artistRelationsMap: Record<string, string[]>;
  artistGenresMap: Record<string, string[]>;
}): { finalScore: number; matchPercentage: number; breakdown: ScoreBreakdown; isDisliked: boolean } {
  const { track, preferences, feedback, tuning, userCentroid, artistRelationsMap, artistGenresMap } = params;

  // 1. Check Dislike: Disliked tracks are penalized to near 0 or excluded
  const isDisliked = feedback.dislikes.includes(track.id);
  if (isDisliked) {
    return {
      finalScore: 0,
      matchPercentage: 0,
      breakdown: {
        genreScore: 0,
        artistScore: 0,
        moodScore: 0,
        featureScore: 0,
        feedbackModifier: -100,
        serendipityScore: 0,
        popularityScore: 0,
      },
      isDisliked: true,
    };
  }

  // 2. Audio Feature Similarity [0.0 - 1.0]
  const trackVector = extractAudioVector(track.features);
  const centroidVector = extractAudioVector(userCentroid);
  const featureCosine = calculateCosineSimilarity(trackVector, centroidVector);
  const featureEuclid = calculateFeatureDistanceSimilarity(trackVector, centroidVector);
  const featureScore = featureCosine * 0.6 + featureEuclid * 0.4;

  // 3. Genre Affinity [0.0 - 1.0]
  let genreScore = 0;
  if (preferences.selectedGenres.length > 0) {
    const overlap = calculateJaccardSimilarity(track.genres, preferences.selectedGenres);
    genreScore = overlap > 0 ? Math.min(1.0, 0.4 + overlap * 0.7) : 0.08;
  } else {
    genreScore = 0.5; // neutral
  }

  // 4. Artist Proximity [0.0 - 1.0]
  const artistScore = calculateArtistProximity(
    track.artistId,
    track.genres,
    preferences.favoriteArtistIds,
    artistRelationsMap,
    artistGenresMap
  );

  // 5. Mood Alignment [0.0 - 1.0]
  const moodScore = calculateMoodScore(track, preferences.activeListeningContext, preferences.selectedMoods);

  // 6. Popularity Bias calculation
  // tuning.popularityBias: -1 = favor indie/deep cuts, 0 = neutral, +1 = favor mainstream
  const normPop = track.popularity / 100;
  let popularityScore = 0.5;
  if (tuning.popularityBias > 0) {
    popularityScore = 0.5 + tuning.popularityBias * (normPop - 0.5);
  } else if (tuning.popularityBias < 0) {
    popularityScore = 0.5 + Math.abs(tuning.popularityBias) * ((1 - normPop) - 0.5);
  }

  // 7. Serendipity / Discovery Factor
  // High discovery encourages tracks that are high quality/vibe but from less direct genres or emergent tracks
  const discoveryFactor = tuning.discoveryFactor ?? 0.3;
  // Deep gem indicator: high acousticness or high valence or distinct decade with moderate popularity
  const serendipityScore = ((100 - track.popularity) / 100) * 0.5 + (track.features.danceability * 0.5);

  // 8. User Feedback Modifiers
  let feedbackModifier = 0;
  const isLiked = feedback.likes.includes(track.id);
  const isSaved = feedback.saves.includes(track.id);
  const skipCount = feedback.skips[track.id] || 0;
  const isHeard = feedback.heard.includes(track.id);

  if (isLiked) feedbackModifier += 18;
  if (isSaved) feedbackModifier += 12;
  if (skipCount > 0) {
    // Progressive skip penalty: -12 for 1st skip, -25 for 2+, etc.
    feedbackModifier -= Math.min(35, skipCount * 12);
  }
  if (isHeard && !isLiked && !isSaved) {
    // Novelty decay for already heard tracks that haven't been liked
    feedbackModifier -= 8;
  }

  // 9. Weighted Composite Score
  // Base weights with user tuners
  const gw = tuning.genreWeight ?? 0.3;
  const aw = tuning.artistWeight ?? 0.25;
  const fw = tuning.audioFeatureWeight ?? 0.25;
  const mw = tuning.moodWeight ?? 0.2;
  const totalWeight = gw + aw + fw + mw || 1;

  const coreWeighted = (genreScore * gw + artistScore * aw + featureScore * fw + moodScore * mw) / totalWeight;

  // Blend with discovery and popularity
  const blendedScore = coreWeighted * (1 - discoveryFactor * 0.4) + serendipityScore * (discoveryFactor * 0.4);
  const scoreWithPopularity = blendedScore * 0.85 + popularityScore * 0.15;

  // Scale to 0-100 and apply feedback modifier
  let finalScore = scoreWithPopularity * 100 + feedbackModifier;
  finalScore = Math.max(1, Math.min(100, Math.round(finalScore * 10) / 10));

  // Match percentage (clean 45% - 99% presentation)
  const matchPercentage = Math.min(99, Math.max(48, Math.round(finalScore)));

  return {
    finalScore,
    matchPercentage,
    breakdown: {
      genreScore: Math.round(genreScore * 100),
      artistScore: Math.round(artistScore * 100),
      moodScore: Math.round(moodScore * 100),
      featureScore: Math.round(featureScore * 100),
      feedbackModifier,
      serendipityScore: Math.round(serendipityScore * 100),
      popularityScore: Math.round(popularityScore * 100),
    },
    isDisliked: false,
  };
}
