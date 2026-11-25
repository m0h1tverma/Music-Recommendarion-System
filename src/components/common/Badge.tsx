import React from 'react';
import { RecommendationBadgeType } from '../../types/music';
import { Sparkles, Heart, Zap, Flame, Compass, Disc3, Radio } from 'lucide-react';

interface BadgeProps {
  type: RecommendationBadgeType;
  label?: string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ type, label, className = '' }) => {
  const configs: Record<
    RecommendationBadgeType,
    { bg: string; text: string; border: string; icon: React.ReactNode; defaultText: string }
  > = {
    mood: {
      bg: 'bg-purple-950/50',
      text: 'text-purple-300',
      border: 'border-purple-700/40',
      icon: <Sparkles className="w-3 h-3 text-purple-400" />,
      defaultText: 'Mood Match',
    },
    artist: {
      bg: 'bg-emerald-950/50',
      text: 'text-emerald-300',
      border: 'border-emerald-700/40',
      icon: <Heart className="w-3 h-3 text-emerald-400" />,
      defaultText: 'Artist Affinity',
    },
    genre: {
      bg: 'bg-cyan-950/50',
      text: 'text-cyan-300',
      border: 'border-cyan-700/40',
      icon: <Radio className="w-3 h-3 text-cyan-400" />,
      defaultText: 'Genre Favorite',
    },
    emerging: {
      bg: 'bg-amber-950/50',
      text: 'text-amber-300',
      border: 'border-amber-700/40',
      icon: <Compass className="w-3 h-3 text-amber-400" />,
      defaultText: 'Hidden Gem',
    },
    trending: {
      bg: 'bg-rose-950/50',
      text: 'text-rose-300',
      border: 'border-rose-700/40',
      icon: <Flame className="w-3 h-3 text-rose-400" />,
      defaultText: 'Trending',
    },
    'audio-fit': {
      bg: 'bg-indigo-950/50',
      text: 'text-indigo-300',
      border: 'border-indigo-700/40',
      icon: <Zap className="w-3 h-3 text-indigo-400" />,
      defaultText: 'Acoustic Match',
    },
    hybrid: {
      bg: 'bg-emerald-950/40',
      text: 'text-emerald-300',
      border: 'border-emerald-700/30',
      icon: <Disc3 className="w-3 h-3 text-emerald-400" />,
      defaultText: 'Personalized Pick',
    },
  };

  const c = configs[type] || configs.hybrid;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border backdrop-blur-sm ${c.bg} ${c.text} ${c.border} ${className}`}
    >
      {c.icon}
      <span>{label || c.defaultText}</span>
    </span>
  );
};
