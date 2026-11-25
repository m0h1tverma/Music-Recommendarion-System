import { AudioFeatures } from '../types/music';

/**
 * Normalizes audio features into a vector of numbers in [0, 1] for vector calculations.
 */
export function extractAudioVector(f: AudioFeatures): number[] {
  return [
    f.energy,
    f.valence,
    f.danceability,
    f.acousticness,
    Math.min(1, Math.max(0, (f.tempo - 60) / 120)), // normalized 60-180 BPM
    f.instrumentalness,
  ];
}

/**
 * Computes Cosine Similarity between two numerical vectors of equal length.
 * Returns a value between -1.0 and 1.0 (clamped to 0.0 to 1.0 for audio profiles).
 */
export function calculateCosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length || vecA.length === 0) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (denominator === 0) return 0;

  const sim = dotProduct / denominator;
  return Math.max(0, Math.min(1, sim));
}

/**
 * Computes Euclidean Distance between two feature vectors and converts to a similarity score [0, 1].
 */
export function calculateFeatureDistanceSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length || vecA.length === 0) return 0;

  let sumSquaredDiff = 0;
  for (let i = 0; i < vecA.length; i++) {
    const diff = vecA[i] - vecB[i];
    sumSquaredDiff += diff * diff;
  }
  const distance = Math.sqrt(sumSquaredDiff);
  const maxDistance = Math.sqrt(vecA.length); // Maximum distance when all are 0 vs 1

  return Math.max(0, 1 - distance / maxDistance);
}

/**
 * Computes Jaccard Similarity between two sets/arrays of string tags (genres, moods).
 */
export function calculateJaccardSimilarity(setA: string[], setB: string[]): number {
  if (setA.length === 0 && setB.length === 0) return 0;
  const a = new Set(setA.map((s) => s.toLowerCase()));
  const b = new Set(setB.map((s) => s.toLowerCase()));

  let intersectionCount = 0;
  a.forEach((val) => {
    if (b.has(val)) intersectionCount++;
  });

  const unionSize = new Set([...a, ...b]).size;
  if (unionSize === 0) return 0;
  return intersectionCount / unionSize;
}

/**
 * Calculates artist proximity score:
 * 1.0 = direct match to favorite artist
 * 0.7 = direct related artist to a favorite artist
 * 0.4 = artist shares genres with a favorite artist
 * 0.0 = completely unrelated
 */
export function calculateArtistProximity(
  targetArtistId: string,
  targetGenres: string[],
  favoriteArtistIds: string[],
  artistRelationsMap: Record<string, string[]>,
  artistGenresMap: Record<string, string[]>
): number {
  if (favoriteArtistIds.length === 0) return 0.2; // neutral when no favorite specified

  // Direct match
  if (favoriteArtistIds.includes(targetArtistId)) {
    return 1.0;
  }

  // Related artist match
  for (const favId of favoriteArtistIds) {
    const related = artistRelationsMap[favId] || [];
    if (related.includes(targetArtistId)) {
      return 0.75;
    }
  }

  // Genre overlap with favorite artists
  const favArtistGenres = new Set<string>();
  favoriteArtistIds.forEach((favId) => {
    (artistGenresMap[favId] || []).forEach((g) => favArtistGenres.add(g.toLowerCase()));
  });

  const targetHasOverlap = targetGenres.some((g) => favArtistGenres.has(g.toLowerCase()));
  if (targetHasOverlap) {
    return 0.45;
  }

  return 0.1;
}
