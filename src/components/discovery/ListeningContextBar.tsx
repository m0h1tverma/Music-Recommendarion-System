import React from 'react';
import { MOODS } from '../../data/genres';
import { useTaste } from '../../store';
import { Sparkles } from 'lucide-react';

export const ListeningContextBar: React.FC = () => {
  const { preferences, setActiveListeningContext } = useTaste();
  const activeMood = preferences.activeListeningContext;

  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          Listening Context & Mood Switcher
        </h3>
        {activeMood && (
          <button
            onClick={() => setActiveListeningContext(undefined)}
            className="text-xs text-slate-400 hover:text-emerald-400 transition-colors font-medium"
          >
            Clear Context
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {/* All / Neutral pill */}
        <button
          onClick={() => setActiveListeningContext(undefined)}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
            !activeMood
              ? 'bg-emerald-500 text-black border-emerald-400 shadow-md shadow-emerald-500/20'
              : 'bg-surface-card border-surface-border text-slate-300 hover:border-surface-borderHover hover:bg-surface-panel'
          }`}
        >
          <span>✨</span>
          <span>All Vibrations</span>
        </button>

        {MOODS.map((mood) => {
          const isActive = activeMood === mood.id;
          return (
            <button
              key={mood.id}
              onClick={() => setActiveListeningContext(isActive ? undefined : mood.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                isActive
                  ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-600/30 ring-1 ring-purple-400/40'
                  : 'bg-surface-card border-surface-border text-slate-300 hover:border-surface-borderHover hover:bg-surface-panel'
              }`}
            >
              <span>{mood.emoji}</span>
              <span>{mood.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
