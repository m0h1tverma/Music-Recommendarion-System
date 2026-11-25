import React, { createContext, useContext, useState } from 'react';
import { FilterState, MoodType } from '../types/music';

const INITIAL_FILTERS: FilterState = {
  searchQuery: '',
  selectedGenres: [],
  selectedMoods: [],
  decade: 'all',
  energyRange: [0.0, 1.0],
  minPopularity: 0,
  hideAlreadyHeard: false,
  sortBy: 'recommended',
};

interface FilterContextType {
  filters: FilterState;
  setSearchQuery: (query: string) => void;
  toggleFilterGenre: (genre: string) => void;
  toggleFilterMood: (mood: MoodType) => void;
  setDecade: (decade: string) => void;
  setEnergyRange: (range: [number, number]) => void;
  setMinPopularity: (minPop: number) => void;
  toggleHideAlreadyHeard: () => void;
  setSortBy: (sort: FilterState['sortBy']) => void;
  resetFilters: () => void;
  hasActiveFilters: boolean;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);

  const setSearchQuery = (query: string) => {
    setFilters((prev) => ({ ...prev, searchQuery: query }));
  };

  const toggleFilterGenre = (genre: string) => {
    setFilters((prev) => {
      const exists = prev.selectedGenres.includes(genre);
      const updated = exists
        ? prev.selectedGenres.filter((g) => g !== genre)
        : [...prev.selectedGenres, genre];
      return { ...prev, selectedGenres: updated };
    });
  };

  const toggleFilterMood = (mood: MoodType) => {
    setFilters((prev) => {
      const exists = prev.selectedMoods.includes(mood);
      const updated = exists
        ? prev.selectedMoods.filter((m) => m !== mood)
        : [...prev.selectedMoods, mood];
      return { ...prev, selectedMoods: updated };
    });
  };

  const setDecade = (decade: string) => {
    setFilters((prev) => ({ ...prev, decade }));
  };

  const setEnergyRange = (range: [number, number]) => {
    setFilters((prev) => ({ ...prev, energyRange: range }));
  };

  const setMinPopularity = (minPop: number) => {
    setFilters((prev) => ({ ...prev, minPopularity: minPop }));
  };

  const toggleHideAlreadyHeard = () => {
    setFilters((prev) => ({ ...prev, hideAlreadyHeard: !prev.hideAlreadyHeard }));
  };

  const setSortBy = (sort: FilterState['sortBy']) => {
    setFilters((prev) => ({ ...prev, sortBy: sort }));
  };

  const resetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const hasActiveFilters =
    filters.searchQuery.trim() !== '' ||
    filters.selectedGenres.length > 0 ||
    filters.selectedMoods.length > 0 ||
    filters.decade !== 'all' ||
    filters.energyRange[0] > 0 ||
    filters.energyRange[1] < 1 ||
    filters.minPopularity > 0 ||
    filters.hideAlreadyHeard ||
    filters.sortBy !== 'recommended';

  return (
    <FilterContext.Provider
      value={{
        filters,
        setSearchQuery,
        toggleFilterGenre,
        toggleFilterMood,
        setDecade,
        setEnergyRange,
        setMinPopularity,
        toggleHideAlreadyHeard,
        setSortBy,
        resetFilters,
        hasActiveFilters,
      }}
    >
      {children}
    </FilterContext.Provider>
  );
};

export const useFilters = () => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return context;
};
