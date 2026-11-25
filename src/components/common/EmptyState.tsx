import React from 'react';
import { Music2, RotateCcw } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionText,
  onAction,
  icon,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl bg-surface-card/60 border border-surface-border">
      <div className="w-16 h-16 rounded-2xl bg-surface-panel flex items-center justify-center text-slate-400 mb-4 border border-surface-border/80 shadow-inner">
        {icon || <Music2 className="w-8 h-8 text-emerald-400/80" />}
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-slate-400 max-w-md mb-6 leading-relaxed">{description}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition-all shadow-lg shadow-emerald-900/30 active:scale-95"
        >
          <RotateCcw className="w-4 h-4" />
          {actionText}
        </button>
      )}
    </div>
  );
};
