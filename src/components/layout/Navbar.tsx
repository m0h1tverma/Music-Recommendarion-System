import React from 'react';
import { useTaste } from '../../store';
import {
  Sparkles,
  SlidersHorizontal,
  User,
  Radio,
} from 'lucide-react';

interface NavbarProps {
  activeView: 'discovery' | 'library' | 'artists' | 'playlists';
  setActiveView: (view: 'discovery' | 'library' | 'artists' | 'playlists') => void;
  onOpenTuner: () => void;
  onOpenProfile: () => void;
  onOpenOnboarding: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  onOpenTuner,
  onOpenProfile,
  onOpenOnboarding,
}) => {
  const { preferences } = useTaste();
  const activeMood = preferences.activeListeningContext;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#090a0f]/90 backdrop-blur-xl border-b border-surface-border/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4 py-3">
        {/* Brand Logo & Name */}
        <div
          onClick={() => setActiveView('discovery')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-400 p-0.5 shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-[#090a0f] rounded-[14px] flex items-center justify-center">
              <Radio className="w-5 h-5 text-emerald-400 group-hover:rotate-12 transition-transform" />
            </div>
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-1.5 font-display">
              SonarPulse
              <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                v1.0
              </span>
            </h1>
            <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
              Intelligent Music Discovery & Recommendation
            </p>
          </div>
        </div>

        {/* Center: Navigation Pills */}
        <nav className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-surface-card border border-surface-border">
          <button
            onClick={() => setActiveView('discovery')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeView === 'discovery'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Discovery Feed
          </button>
          <button
            onClick={() => setActiveView('playlists')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeView === 'playlists'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Curated Playlists
          </button>
          <button
            onClick={() => setActiveView('artists')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeView === 'artists'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Artist Graph
          </button>
          <button
            onClick={() => setActiveView('library')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeView === 'library'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Saved Library
          </button>
        </nav>

        {/* Right Action Tools */}
        <div className="flex items-center gap-2">
          {/* Active Mood Pill */}
          {activeMood && (
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-950/60 border border-purple-800/50 text-purple-300 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
              <span>Mood: {activeMood}</span>
            </div>
          )}

          {/* Recommendation Tuner Button */}
          <button
            onClick={onOpenTuner}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-card hover:bg-surface-panel border border-surface-border text-slate-200 text-xs font-semibold transition-all shadow-sm"
            title="Tweak recommendation algorithm weights"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Engine Tuner</span>
          </button>

          {/* Taste Persona Profile */}
          <button
            onClick={onOpenProfile}
            className="flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 rounded-xl bg-surface-card hover:bg-surface-panel border border-surface-border text-slate-200 text-xs font-semibold transition-all shadow-sm"
            title="Inspect taste memory and feedback history"
          >
            <User className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Taste Profile</span>
          </button>

          {/* Recalibrate Taste button */}
          <button
            onClick={onOpenOnboarding}
            className="p-2 sm:px-3 sm:py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-950/30 flex items-center gap-1.5"
            title="Setup or re-calibrate your taste profile"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Setup Taste</span>
          </button>
        </div>
      </div>

      {/* Mobile Sub-Navigation Bar */}
      <div className="flex md:hidden overflow-x-auto px-4 py-2 border-t border-surface-border/50 gap-2 scrollbar-none">
        <button
          onClick={() => setActiveView('discovery')}
          className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap ${
            activeView === 'discovery'
              ? 'bg-emerald-500 text-black'
              : 'bg-surface-card text-slate-400'
          }`}
        >
          Discovery Feed
        </button>
        <button
          onClick={() => setActiveView('playlists')}
          className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap ${
            activeView === 'playlists'
              ? 'bg-emerald-500 text-black'
              : 'bg-surface-card text-slate-400'
          }`}
        >
          Playlists
        </button>
        <button
          onClick={() => setActiveView('artists')}
          className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap ${
            activeView === 'artists'
              ? 'bg-emerald-500 text-black'
              : 'bg-surface-card text-slate-400'
          }`}
        >
          Artists
        </button>
        <button
          onClick={() => setActiveView('library')}
          className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap ${
            activeView === 'library'
              ? 'bg-emerald-500 text-black'
              : 'bg-surface-card text-slate-400'
          }`}
        >
          Library
        </button>
      </div>
    </header>
  );
};
