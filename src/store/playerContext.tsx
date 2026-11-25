import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Track } from '../types/music';
import { soundEngine } from '../audio/soundEngine';
import { useTaste } from './tasteContext';

interface PlayerContextType {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  queue: Track[];
  playTrack: (track: Track, newQueue?: Track[]) => void;
  togglePlay: () => void;
  pause: () => void;
  resume: () => void;
  seek: (seconds: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  addToQueue: (track: Track) => void;
  visualizerData: Uint8Array;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { markAsHeard, recordSkip } = useTaste();

  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(30);
  const [volume, setVolumeState] = useState<number>(0.7);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [queue, setQueue] = useState<Track[]>([]);
  const [visualizerData, setVisualizerData] = useState<Uint8Array>(new Uint8Array(32));

  const visualizerRafRef = useRef<number | null>(null);
  const previousVolumeRef = useRef<number>(0.7);

  // Subscribe to sound engine updates
  useEffect(() => {
    const unsubTime = soundEngine.onTimeUpdate((time, dur) => {
      setCurrentTime(time);
      setDuration(dur);
    });

    const unsubEnd = soundEngine.onEnd(() => {
      setIsPlaying(false);
      // Auto-advance to next track in queue if available
      nextTrack();
    });

    return () => {
      unsubTime();
      unsubEnd();
      if (visualizerRafRef.current) cancelAnimationFrame(visualizerRafRef.current);
    };
  }, [queue, currentTrack]);

  // Visualizer loop when playing
  useEffect(() => {
    const updateVisualizer = () => {
      if (isPlaying) {
        setVisualizerData(soundEngine.getVisualizerData());
        visualizerRafRef.current = requestAnimationFrame(updateVisualizer);
      } else {
        setVisualizerData(new Uint8Array(32));
      }
    };

    if (isPlaying) {
      visualizerRafRef.current = requestAnimationFrame(updateVisualizer);
    } else {
      if (visualizerRafRef.current) cancelAnimationFrame(visualizerRafRef.current);
    }

    return () => {
      if (visualizerRafRef.current) cancelAnimationFrame(visualizerRafRef.current);
    };
  }, [isPlaying]);

  const playTrack = (track: Track, newQueue?: Track[]) => {
    setCurrentTrack(track);
    setIsPlaying(true);
    setCurrentTime(0);

    if (newQueue) {
      setQueue(newQueue);
    }

    soundEngine.playTrack(track, 0);
    markAsHeard(track.id);
  };

  const togglePlay = () => {
    if (!currentTrack) return;
    if (isPlaying) {
      soundEngine.pause();
      setIsPlaying(false);
    } else {
      soundEngine.resume();
      setIsPlaying(true);
    }
  };

  const pause = () => {
    soundEngine.pause();
    setIsPlaying(false);
  };

  const resume = () => {
    soundEngine.resume();
    setIsPlaying(true);
  };

  const seek = (seconds: number) => {
    soundEngine.seek(seconds);
    setCurrentTime(seconds);
  };

  const setVolume = (vol: number) => {
    setVolumeState(vol);
    setIsMuted(vol === 0);
    soundEngine.setVolume(vol);
  };

  const toggleMute = () => {
    if (isMuted) {
      const restored = previousVolumeRef.current || 0.7;
      setVolumeState(restored);
      setIsMuted(false);
      soundEngine.setVolume(restored);
    } else {
      previousVolumeRef.current = volume;
      setVolumeState(0);
      setIsMuted(true);
      soundEngine.setVolume(0);
    }
  };

  const nextTrack = () => {
    if (currentTrack) {
      // If skipped early (before 15 seconds), record as skip
      if (currentTime < 15 && isPlaying) {
        recordSkip(currentTrack.id);
      }
    }

    if (queue.length === 0) return;
    const currentIndex = queue.findIndex((t) => t.id === currentTrack?.id);
    if (currentIndex !== -1 && currentIndex + 1 < queue.length) {
      playTrack(queue[currentIndex + 1]);
    } else if (queue.length > 0) {
      playTrack(queue[0]); // loop back to first
    }
  };

  const prevTrack = () => {
    if (currentTime > 3) {
      // If played for more than 3 seconds, replay current track from start
      seek(0);
      return;
    }

    if (queue.length === 0) return;
    const currentIndex = queue.findIndex((t) => t.id === currentTrack?.id);
    if (currentIndex > 0) {
      playTrack(queue[currentIndex - 1]);
    } else {
      seek(0);
    }
  };

  const addToQueue = (track: Track) => {
    setQueue((prev) => [...prev, track]);
  };

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        queue,
        playTrack,
        togglePlay,
        pause,
        resume,
        seek,
        setVolume,
        toggleMute,
        nextTrack,
        prevTrack,
        addToQueue,
        visualizerData,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
};
