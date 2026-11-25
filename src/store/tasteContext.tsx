import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserTastePreferences,
  RecommendationTuningWeights,
  MoodType,
} from '../types/music';
import { UserFeedbackState } from '../recommendation/scoring';

const STORAGE_KEY = 'sonarpulse_taste_v1';

const DEFAULT_PREFERENCES: UserTastePreferences = {
  selectedGenres: ['Synthwave', 'Indie Rock', 'Lo-Fi Hip Hop'],
  selectedMoods: ['late-night', 'focus'],
  favoriteArtistIds: ['art-kavinsky-style', 'art-tycho-style'],
  seedTrackIds: ['trk-1', 'trk-5'],
  archetype: 'Eclectic Night Owl',
  preferredDecades: ['2020s', '1980s'],
  activeListeningContext: undefined,
};

const DEFAULT_FEEDBACK: UserFeedbackState = {
  likes: ['trk-1', 'trk-5'],
  dislikes: [],
  saves: ['trk-1'],
  skips: {},
  heard: ['trk-1', 'trk-5', 'trk-13'],
};

const DEFAULT_TUNING: RecommendationTuningWeights = {
  discoveryFactor: 0.25,
  genreWeight: 0.35,
  artistWeight: 0.25,
  audioFeatureWeight: 0.25,
  moodWeight: 0.2,
  popularityBias: 0.0,
  filterAlreadyHeard: false,
};

interface TasteContextType {
  preferences: UserTastePreferences;
  feedback: UserFeedbackState;
  tuning: RecommendationTuningWeights;
  isOnboardingCompleted: boolean;
  toggleLike: (trackId: string) => void;
  toggleDislike: (trackId: string) => void;
  toggleSave: (trackId: string) => void;
  recordSkip: (trackId: string) => void;
  markAsHeard: (trackId: string) => void;
  setActiveListeningContext: (mood?: MoodType) => void;
  updatePreferences: (partial: Partial<UserTastePreferences>) => void;
  updateTuning: (partial: Partial<RecommendationTuningWeights>) => void;
  completeOnboarding: (prefs: UserTastePreferences) => void;
  resetTasteSettings: () => void;
  exportTasteProfile: () => string;
  importTasteProfile: (jsonStr: string) => boolean;
}

const TasteContext = createContext<TasteContextType | undefined>(undefined);

export const TasteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preferences, setPreferences] = useState<UserTastePreferences>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.preferences) return parsed.preferences;
      }
    } catch {
      // ignore
    }
    return DEFAULT_PREFERENCES;
  });

  const [feedback, setFeedback] = useState<UserFeedbackState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.feedback) return parsed.feedback;
      }
    } catch {
      // ignore
    }
    return DEFAULT_FEEDBACK;
  });

  const [tuning, setTuning] = useState<RecommendationTuningWeights>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.tuning) return parsed.tuning;
      }
    } catch {
      // ignore
    }
    return DEFAULT_TUNING;
  });

  const [isOnboardingCompleted, setIsOnboardingCompleted] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.isOnboardingCompleted === 'boolean') {
          return parsed.isOnboardingCompleted;
        }
      }
    } catch {
      // ignore
    }
    return true; // Default to true with pre-seeded demo taste so user lands on full active experience
  });

  // Sync to local storage
  useEffect(() => {
    try {
      const payload = {
        preferences,
        feedback,
        tuning,
        isOnboardingCompleted,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [preferences, feedback, tuning, isOnboardingCompleted]);

  const toggleLike = (trackId: string) => {
    setFeedback((prev) => {
      const isAlreadyLiked = prev.likes.includes(trackId);
      const newLikes = isAlreadyLiked
        ? prev.likes.filter((id) => id !== trackId)
        : [...prev.likes, trackId];

      // Remove from dislikes if liked
      const newDislikes = prev.dislikes.filter((id) => id !== trackId);

      // Add to heard
      const newHeard = prev.heard.includes(trackId) ? prev.heard : [...prev.heard, trackId];

      return {
        ...prev,
        likes: newLikes,
        dislikes: newDislikes,
        heard: newHeard,
      };
    });
  };

  const toggleDislike = (trackId: string) => {
    setFeedback((prev) => {
      const isAlreadyDisliked = prev.dislikes.includes(trackId);
      const newDislikes = isAlreadyDisliked
        ? prev.dislikes.filter((id) => id !== trackId)
        : [...prev.dislikes, trackId];

      // Remove from likes and saves if disliked
      const newLikes = prev.likes.filter((id) => id !== trackId);
      const newSaves = prev.saves.filter((id) => id !== trackId);
      const newHeard = prev.heard.includes(trackId) ? prev.heard : [...prev.heard, trackId];

      return {
        ...prev,
        dislikes: newDislikes,
        likes: newLikes,
        saves: newSaves,
        heard: newHeard,
      };
    });
  };

  const toggleSave = (trackId: string) => {
    setFeedback((prev) => {
      const isSaved = prev.saves.includes(trackId);
      const newSaves = isSaved
        ? prev.saves.filter((id) => id !== trackId)
        : [...prev.saves, trackId];

      const newHeard = prev.heard.includes(trackId) ? prev.heard : [...prev.heard, trackId];

      return {
        ...prev,
        saves: newSaves,
        heard: newHeard,
      };
    });
  };

  const recordSkip = (trackId: string) => {
    setFeedback((prev) => {
      const currentCount = prev.skips[trackId] || 0;
      const newHeard = prev.heard.includes(trackId) ? prev.heard : [...prev.heard, trackId];

      return {
        ...prev,
        skips: {
          ...prev.skips,
          [trackId]: currentCount + 1,
        },
        heard: newHeard,
      };
    });
  };

  const markAsHeard = (trackId: string) => {
    setFeedback((prev) => {
      if (prev.heard.includes(trackId)) return prev;
      return {
        ...prev,
        heard: [...prev.heard, trackId],
      };
    });
  };

  const setActiveListeningContext = (mood?: MoodType) => {
    setPreferences((prev) => ({
      ...prev,
      activeListeningContext: mood,
    }));
  };

  const updatePreferences = (partial: Partial<UserTastePreferences>) => {
    setPreferences((prev) => ({
      ...prev,
      ...partial,
    }));
  };

  const updateTuning = (partial: Partial<RecommendationTuningWeights>) => {
    setTuning((prev) => ({
      ...prev,
      ...partial,
    }));
  };

  const completeOnboarding = (newPrefs: UserTastePreferences) => {
    setPreferences(newPrefs);
    setIsOnboardingCompleted(true);
  };

  const resetTasteSettings = () => {
    setPreferences({
      selectedGenres: [],
      selectedMoods: [],
      favoriteArtistIds: [],
      seedTrackIds: [],
      preferredDecades: [],
      activeListeningContext: undefined,
    });
    setFeedback({
      likes: [],
      dislikes: [],
      saves: [],
      skips: {},
      heard: [],
    });
    setTuning(DEFAULT_TUNING);
    setIsOnboardingCompleted(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const exportTasteProfile = () => {
    return JSON.stringify(
      {
        preferences,
        feedback,
        tuning,
        exportedAt: new Date().toISOString(),
      },
      null,
      2
    );
  };

  const importTasteProfile = (jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed.preferences) setPreferences(parsed.preferences);
      if (parsed.feedback) setFeedback(parsed.feedback);
      if (parsed.tuning) setTuning(parsed.tuning);
      setIsOnboardingCompleted(true);
      return true;
    } catch {
      return false;
    }
  };

  return (
    <TasteContext.Provider
      value={{
        preferences,
        feedback,
        tuning,
        isOnboardingCompleted,
        toggleLike,
        toggleDislike,
        toggleSave,
        recordSkip,
        markAsHeard,
        setActiveListeningContext,
        updatePreferences,
        updateTuning,
        completeOnboarding,
        resetTasteSettings,
        exportTasteProfile,
        importTasteProfile,
      }}
    >
      {children}
    </TasteContext.Provider>
  );
};

export const useTaste = () => {
  const context = useContext(TasteContext);
  if (!context) {
    throw new Error('useTaste must be used within a TasteProvider');
  }
  return context;
};
