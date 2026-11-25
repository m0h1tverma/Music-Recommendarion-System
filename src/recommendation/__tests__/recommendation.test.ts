import { describe, it, expect } from 'vitest';
import {
  calculateCosineSimilarity,
  calculateJaccardSimilarity,
  calculateFeatureDistanceSimilarity,
} from '../similarity';
import { getRecommendations, applyFilters } from '../engine';
import { Track, Artist, UserTastePreferences, RecommendationTuningWeights } from '../../types/music';

const mockTrackA: Track = {
  id: 'track-1',
  title: 'Neon Skyline',
  artistId: 'artist-1',
  artistName: 'Synthwave Prodigy',
  albumId: 'album-1',
  albumTitle: 'Cyber Drive',
  coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad',
  duration: 210,
  releaseYear: 2022,
  genres: ['Synthwave', 'Electronic'],
  moods: ['late-night', 'focus'],
  popularity: 78,
  features: {
    energy: 0.8,
    valence: 0.6,
    danceability: 0.7,
    acousticness: 0.1,
    tempo: 125,
    instrumentalness: 0.5,
    speechiness: 0.05,
    key: 'A Minor',
  },
};

const mockTrackB: Track = {
  id: 'track-2',
  title: 'Acoustic Raindrops',
  artistId: 'artist-2',
  artistName: 'Folk Dreamer',
  albumId: 'album-2',
  albumTitle: 'Woodland Tales',
  coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4',
  duration: 185,
  releaseYear: 2020,
  genres: ['Folk', 'Acoustic'],
  moods: ['chill', 'melancholic'],
  popularity: 65,
  features: {
    energy: 0.25,
    valence: 0.35,
    danceability: 0.4,
    acousticness: 0.88,
    tempo: 78,
    instrumentalness: 0.2,
    speechiness: 0.04,
    key: 'G Major',
  },
};

const mockArtists: Artist[] = [
  {
    id: 'artist-1',
    name: 'Synthwave Prodigy',
    genres: ['Synthwave', 'Electronic'],
    imageUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad',
    bio: 'Pioneer of retro-futuristic soundscapes.',
    monthlyListeners: 850000,
    relatedArtistIds: ['artist-3'],
  },
  {
    id: 'artist-2',
    name: 'Folk Dreamer',
    genres: ['Folk', 'Acoustic'],
    imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4',
    bio: 'Intimate storytelling with warm fingerpicked guitars.',
    monthlyListeners: 420000,
    relatedArtistIds: [],
  },
];

const defaultTuning: RecommendationTuningWeights = {
  discoveryFactor: 0.2,
  genreWeight: 0.35,
  artistWeight: 0.25,
  audioFeatureWeight: 0.25,
  moodWeight: 0.15,
  popularityBias: 0.0,
  filterAlreadyHeard: false,
};

describe('Similarity calculations', () => {
  it('computes cosine similarity accurately', () => {
    const vec1 = [1, 0, 1, 0];
    const vec2 = [1, 0, 1, 0];
    expect(calculateCosineSimilarity(vec1, vec2)).toBeCloseTo(1.0);

    const vecOrthogonal = [0, 1, 0, 1];
    expect(calculateCosineSimilarity(vec1, vecOrthogonal)).toBeCloseTo(0.0);
  });

  it('computes Jaccard similarity for genre arrays', () => {
    const sim = calculateJaccardSimilarity(['Synthwave', 'Electronic'], ['Electronic', 'House']);
    expect(sim).toBeCloseTo(1 / 3);
  });

  it('computes feature distance correctly', () => {
    const identical = calculateFeatureDistanceSimilarity([0.5, 0.5], [0.5, 0.5]);
    expect(identical).toBeCloseTo(1.0);
  });
});

describe('Recommendation Scoring & Cold Start', () => {
  it('correctly boosts tracks matching user selected genres and artists', () => {
    const preferences: UserTastePreferences = {
      selectedGenres: ['Synthwave'],
      selectedMoods: ['late-night'],
      favoriteArtistIds: ['artist-1'],
      seedTrackIds: [],
      preferredDecades: [],
    };

    const feedback = {
      likes: [],
      dislikes: [],
      saves: [],
      skips: {},
      heard: [],
    };

    const recs = getRecommendations({
      catalog: [mockTrackA, mockTrackB],
      artists: mockArtists,
      preferences,
      feedback,
      tuning: defaultTuning,
    });

    expect(recs.length).toBe(2);
    expect(recs[0].track.id).toBe('track-1');
    expect(recs[0].score).toBeGreaterThan(recs[1].score);
    expect(recs[0].primaryReason).toContain('favorite artists');
  });

  it('filters out disliked tracks completely', () => {
    const preferences: UserTastePreferences = {
      selectedGenres: ['Synthwave'],
      selectedMoods: [],
      favoriteArtistIds: [],
      seedTrackIds: [],
      preferredDecades: [],
    };

    const feedback = {
      likes: [],
      dislikes: ['track-1'],
      saves: [],
      skips: {},
      heard: [],
    };

    const recs = getRecommendations({
      catalog: [mockTrackA, mockTrackB],
      artists: mockArtists,
      preferences,
      feedback,
      tuning: defaultTuning,
    });

    expect(recs.find((r) => r.track.id === 'track-1')).toBeUndefined();
    expect(recs.length).toBe(1);
    expect(recs[0].track.id).toBe('track-2');
  });

  it('penalizes tracks that have been skipped multiple times', () => {
    const preferences: UserTastePreferences = {
      selectedGenres: ['Synthwave', 'Folk'],
      selectedMoods: [],
      favoriteArtistIds: [],
      seedTrackIds: [],
      preferredDecades: [],
    };

    const feedbackFresh = {
      likes: [],
      dislikes: [],
      saves: [],
      skips: {},
      heard: [],
    };

    const recsInitial = getRecommendations({
      catalog: [mockTrackA],
      artists: mockArtists,
      preferences,
      feedback: feedbackFresh,
      tuning: defaultTuning,
    });

    const feedbackSkipped = {
      likes: [],
      dislikes: [],
      saves: [],
      skips: { 'track-1': 3 },
      heard: ['track-1'],
    };

    const recsSkipped = getRecommendations({
      catalog: [mockTrackA],
      artists: mockArtists,
      preferences,
      feedback: feedbackSkipped,
      tuning: defaultTuning,
    });

    expect(recsSkipped[0].score).toBeLessThan(recsInitial[0].score);
  });

  it('handles cold start when no taste preferences exist', () => {
    const emptyPreferences: UserTastePreferences = {
      selectedGenres: [],
      selectedMoods: [],
      favoriteArtistIds: [],
      seedTrackIds: [],
      preferredDecades: [],
    };

    const emptyFeedback = {
      likes: [],
      dislikes: [],
      saves: [],
      skips: {},
      heard: [],
    };

    const recs = getRecommendations({
      catalog: [mockTrackA, mockTrackB],
      artists: mockArtists,
      preferences: emptyPreferences,
      feedback: emptyFeedback,
      tuning: defaultTuning,
    });

    expect(recs.length).toBe(2);
    expect(recs[0].primaryReason).toContain('starter');
  });
});

describe('Filters', () => {
  it('filters by energy range correctly', () => {
    const filteredHigh = applyFilters([mockTrackA, mockTrackB], { energyRange: [0.7, 1.0] });
    expect(filteredHigh.length).toBe(1);
    expect(filteredHigh[0].id).toBe('track-1');

    const filteredLow = applyFilters([mockTrackA, mockTrackB], { energyRange: [0.0, 0.4] });
    expect(filteredLow.length).toBe(1);
    expect(filteredLow[0].id).toBe('track-2');
  });

  it('filters by search query', () => {
    const searchMatch = applyFilters([mockTrackA, mockTrackB], { searchQuery: 'Raindrops' });
    expect(searchMatch.length).toBe(1);
    expect(searchMatch[0].id).toBe('track-2');
  });
});
