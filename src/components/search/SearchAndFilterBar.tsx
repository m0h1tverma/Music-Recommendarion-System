import React, { useState } from 'react';
import { useFilters } from '../../store';
import { GENRES, MOODS } from '../../data/genres';
import { FilterState } from '../../types/music';
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  ChevronDown,
  Zap,
} from 'lucide-react';

const DECADES = [
  { id: 'all', label: 'All Decades' },
  { id: '2020s', label: '2020s' },
  { id: '2010s', label: '2010s' },
  { id: '2000s', label: '2000s' },
  { id: '1990s', label: '1990s' },
  { id: '1980s', label: '1980s' },
  { id: '1970s', label: '1970s' },
];

export const SearchAndFilterBar: React.FC = () => {
  const {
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
  } = useFilters();

  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  return (
    <div className="w-full mb-8">
      {/* Search Input Bar + Quick Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by track, artist, album, or genre..."
            className="w-full pl-10 pr-10 py-3 rounded-2xl bg-surface-card border border-surface-border text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all shadow-md"
          />
          {filters.searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort Dropdown */}
        <div className="relative shrink-0">
          <select
            value={filters.sortBy}
            onChange={(e) => setSortBy(e.target.value as FilterState['sortBy'])}
            className="w-full sm:w-auto appearance-none pl-4 pr-10 py-3 rounded-2xl bg-surface-card border border-surface-border text-xs font-semibold text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer shadow-md"
          >
            <option value="recommended">Sort: Best Match</option>
            <option value="popularity">Sort: Most Popular</option>
            <option value="energy">Sort: Highest Energy</option>
            <option value="newest">Sort: Newest First</option>
            <option value="title">Sort: Track Title (A-Z)</option>
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Filter Toggle Button */}
        <button
          onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
          className={`flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border text-xs font-semibold transition-all shadow-md ${
            isAdvancedOpen || hasActiveFilters
              ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-400'
              : 'bg-surface-card border-surface-border text-slate-300 hover:border-surface-borderHover hover:text-white'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters</span>
          {hasActiveFilters && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          )}
        </button>

        {/* Clear Filters (if active) */}
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="flex items-center justify-center gap-1.5 px-3 py-3 rounded-2xl bg-surface-card border border-surface-border hover:bg-surface-panel text-slate-400 hover:text-rose-400 text-xs font-semibold transition-colors"
            title="Reset all filters"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        )}
      </div>

      {/* Expandable Advanced Filters Tray */}
      {isAdvancedOpen && (
        <div className="mt-4 p-5 rounded-3xl bg-surface-card/95 border border-surface-border shadow-2xl backdrop-blur-md animate-in slide-in-from-top-3 duration-200 space-y-6">
          {/* 1. Genre Pills */}
          <div>
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2.5">
              Filter by Genres
            </span>
            <div className="flex flex-wrap gap-1.5">
              {GENRES.map((g) => {
                const isSelected = filters.selectedGenres.includes(g.name);
                return (
                  <button
                    key={g.id}
                    onClick={() => toggleFilterGenre(g.name)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all border ${
                      isSelected
                        ? 'bg-emerald-500 text-black border-emerald-400 font-semibold shadow-md'
                        : 'bg-surface-panel border-surface-border text-slate-400 hover:text-white hover:border-slate-600'
                    }`}
                  >
                    {g.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Mood Pills */}
          <div>
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2.5">
              Filter by Mood
            </span>
            <div className="flex flex-wrap gap-1.5">
              {MOODS.map((m) => {
                const isSelected = filters.selectedMoods.includes(m.id);
                return (
                  <button
                    key={m.id}
                    onClick={() => toggleFilterMood(m.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all border ${
                      isSelected
                        ? 'bg-purple-600 text-white border-purple-400 font-semibold shadow-md'
                        : 'bg-surface-panel border-surface-border text-slate-400 hover:text-white hover:border-slate-600'
                    }`}
                  >
                    <span>{m.emoji}</span>
                    <span>{m.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Decades */}
          <div>
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2.5">
              Release Era
            </span>
            <div className="flex flex-wrap gap-1.5">
              {DECADES.map((d) => {
                const isSelected = filters.decade === d.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => setDecade(d.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all border ${
                      isSelected
                        ? 'bg-cyan-500 text-black border-cyan-400 font-semibold shadow-md'
                        : 'bg-surface-panel border-surface-border text-slate-400 hover:text-white hover:border-slate-600'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Energy Range & Popularity Range */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-surface-border/60">
            {/* Energy Slider */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-2">
                <span className="flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  Max Energy Limit: {Math.round(filters.energyRange[1] * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={filters.energyRange[1]}
                onChange={(e) =>
                  setEnergyRange([filters.energyRange[0], parseFloat(e.target.value)])
                }
                className="w-full accent-amber-500 cursor-pointer h-1.5 bg-surface-panel rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>0% (Ambient)</span>
                <span>100% (High Energy)</span>
              </div>
            </div>

            {/* Popularity Threshold */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-2">
                <span>Minimum Popularity: {filters.minPopularity}/100</span>
              </div>
              <input
                type="range"
                min="0"
                max="90"
                step="5"
                value={filters.minPopularity}
                onChange={(e) => setMinPopularity(parseInt(e.target.value, 10))}
                className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-surface-panel rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>Deep Cuts (0+)</span>
                <span>Chart Hits (70+)</span>
              </div>
            </div>
          </div>

          {/* 5. Hide Already Heard Checkbox */}
          <div className="pt-2 border-t border-surface-border/60 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300">
              Hide tracks I've already heard or previewed
            </span>
            <button
              onClick={toggleHideAlreadyHeard}
              className={`w-11 h-6 rounded-full transition-colors relative ${
                filters.hideAlreadyHeard ? 'bg-emerald-500' : 'bg-surface-border'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                  filters.hideAlreadyHeard ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
