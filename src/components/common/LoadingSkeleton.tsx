import React from 'react';

export const LoadingSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-surface-card rounded-2xl p-4 border border-surface-border/60 flex flex-col gap-3"
        >
          <div className="aspect-square w-full rounded-xl bg-surface-panel/80"></div>
          <div className="h-4 bg-surface-panel rounded-md w-3/4"></div>
          <div className="h-3 bg-surface-panel rounded-md w-1/2"></div>
          <div className="h-6 bg-surface-panel/60 rounded-full w-2/3 mt-2"></div>
        </div>
      ))}
    </div>
  );
};
