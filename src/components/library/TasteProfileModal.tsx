import React, { useState } from 'react';
import { useTaste } from '../../store';
import { TRACKS } from '../../data/tracks';
import { ARTISTS } from '../../data/artists';
import {
  X,
  User,
  Heart,
  ThumbsDown,
  Clock,
  RotateCcw,
  Download,
  Upload,
  Check,
  Trash2,
} from 'lucide-react';

interface TasteProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenOnboarding: () => void;
}

export const TasteProfileModal: React.FC<TasteProfileModalProps> = ({
  isOpen,
  onClose,
  onOpenOnboarding,
}) => {
  const {
    preferences,
    feedback,
    resetTasteSettings,
    exportTasteProfile,
    importTasteProfile,
    toggleDislike,
    toggleLike,
  } = useTaste();

  const [activeTab, setActiveTab] = useState<'profile' | 'feedback' | 'data'>('profile');
  const [copied, setCopied] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  if (!isOpen) return null;

  const tracksMap = new Map(TRACKS.map((t) => [t.id, t]));
  const artistsMap = new Map(ARTISTS.map((a) => [a.id, a]));

  const likedTracks = feedback.likes.map((id) => tracksMap.get(id)).filter(Boolean);
  const dislikedTracks = feedback.dislikes.map((id) => tracksMap.get(id)).filter(Boolean);
  const favoriteArtists = preferences.favoriteArtistIds.map((id) => artistsMap.get(id)).filter(Boolean);

  const handleCopyExport = () => {
    const json = exportTasteProfile();
    navigator.clipboard.writeText(json);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleImportSubmit = () => {
    setImportError(null);
    const success = importTasteProfile(importJson);
    if (success) {
      alert('Taste profile successfully restored!');
      onClose();
    } else {
      setImportError('Invalid JSON format. Please ensure correct schema.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-surface-card border border-surface-border rounded-3xl p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white hover:bg-surface-panel transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-surface-border">
          <div className="w-12 h-12 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-md">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">Your Taste Persona</h3>
            <p className="text-xs text-slate-400">
              Archetype: <span className="text-emerald-400 font-semibold">{preferences.archetype || 'Custom Listener'}</span>
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-6 border-b border-surface-border/60 pb-3">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'profile'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-surface-panel'
            }`}
          >
            Taste Profile
          </button>
          <button
            onClick={() => setActiveTab('feedback')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'feedback'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-surface-panel'
            }`}
          >
            Feedback Memory ({feedback.likes.length} Likes, {feedback.dislikes.length} Dislikes)
          </button>
          <button
            onClick={() => setActiveTab('data')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'data'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-surface-panel'
            }`}
          >
            Data Portability & Reset
          </button>
        </div>

        {/* TAB 1: Profile */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            {/* Preferred Genres */}
            <div className="p-4 rounded-2xl bg-surface-panel/70 border border-surface-border">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Selected Genres
              </h4>
              <div className="flex flex-wrap gap-2">
                {preferences.selectedGenres.map((g) => (
                  <span
                    key={g}
                    className="px-3 py-1 rounded-lg bg-surface-card border border-surface-border text-xs font-medium text-slate-200"
                  >
                    {g}
                  </span>
                ))}
              </div>
            </div>

            {/* Favorite Artists */}
            <div className="p-4 rounded-2xl bg-surface-panel/70 border border-surface-border">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Favorite Artists ({favoriteArtists.length})
              </h4>
              <div className="flex flex-wrap gap-3">
                {favoriteArtists.map((artist) => (
                  <div
                    key={artist!.id}
                    className="flex items-center gap-2 p-1.5 pr-3 rounded-xl bg-surface-card border border-surface-border"
                  >
                    <img
                      src={artist!.imageUrl}
                      alt={artist!.name}
                      className="w-7 h-7 rounded-lg object-cover"
                    />
                    <span className="text-xs font-semibold text-white">{artist!.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Preferred Moods */}
            <div className="p-4 rounded-2xl bg-surface-panel/70 border border-surface-border">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Listening Mood Sessions
              </h4>
              <div className="flex flex-wrap gap-2">
                {preferences.selectedMoods.map((m) => (
                  <span
                    key={m}
                    className="px-3 py-1 rounded-lg bg-purple-950/40 border border-purple-800/40 text-purple-300 text-xs font-medium"
                  >
                    #{m}
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                onClose();
                onOpenOnboarding();
              }}
              className="w-full py-3 rounded-xl bg-surface-panel hover:bg-surface-border border border-surface-border text-emerald-400 text-xs font-bold transition-all text-center"
            >
              Re-run Taste Calibration Setup
            </button>
          </div>
        )}

        {/* TAB 2: Feedback Memory */}
        {activeTab === 'feedback' && (
          <div className="space-y-6">
            {/* Liked Tracks */}
            <div className="p-4 rounded-2xl bg-surface-panel/70 border border-surface-border">
              <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 fill-current" />
                Liked Tracks ({likedTracks.length})
              </h4>
              {likedTracks.length === 0 ? (
                <p className="text-xs text-slate-500">No liked tracks yet.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {likedTracks.map((t) => (
                    <div
                      key={t!.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-surface-card border border-surface-border"
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <img
                          src={t!.coverUrl}
                          alt={t!.title}
                          className="w-8 h-8 rounded-lg object-cover"
                        />
                        <div className="truncate">
                          <p className="text-xs font-semibold text-white truncate">{t!.title}</p>
                          <p className="text-[10px] text-slate-400 truncate">{t!.artistName}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleLike(t!.id)}
                        className="text-xs text-slate-400 hover:text-rose-400 px-2 py-1"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Disliked Tracks */}
            <div className="p-4 rounded-2xl bg-surface-panel/70 border border-surface-border">
              <h4 className="text-xs font-semibold text-rose-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <ThumbsDown className="w-3.5 h-3.5 fill-current" />
                Disliked Tracks (Filtered Out) ({dislikedTracks.length})
              </h4>
              {dislikedTracks.length === 0 ? (
                <p className="text-xs text-slate-500">No disliked tracks.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {dislikedTracks.map((t) => (
                    <div
                      key={t!.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-surface-card border border-surface-border"
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <img
                          src={t!.coverUrl}
                          alt={t!.title}
                          className="w-8 h-8 rounded-lg object-cover"
                        />
                        <div className="truncate">
                          <p className="text-xs font-semibold text-white truncate">{t!.title}</p>
                          <p className="text-[10px] text-slate-400 truncate">{t!.artistName}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleDislike(t!.id)}
                        className="text-xs text-emerald-400 hover:underline px-2 py-1"
                      >
                        Undislike
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Heard history counter */}
            <div className="p-3 rounded-xl bg-surface-panel border border-surface-border flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                Total tracks listened/previewed:
              </span>
              <strong className="text-white">{feedback.heard.length} tracks</strong>
            </div>
          </div>
        )}

        {/* TAB 3: Data & Reset */}
        {activeTab === 'data' && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-surface-panel/70 border border-surface-border">
              <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                <Download className="w-4 h-4 text-emerald-400" />
                Export Taste Profile
              </h4>
              <p className="text-xs text-slate-400 mb-3">
                Backup your personalized preferences, feedback weights, and tuning settings as a JSON file or copy to clipboard.
              </p>
              <button
                onClick={handleCopyExport}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all"
              >
                {copied ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                {copied ? 'Copied to Clipboard!' : 'Copy Taste Profile JSON'}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-surface-panel/70 border border-surface-border">
              <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                <Upload className="w-4 h-4 text-cyan-400" />
                Import Taste Profile
              </h4>
              <p className="text-xs text-slate-400 mb-2">
                Paste an exported taste profile JSON string to restore preferences.
              </p>
              <textarea
                value={importJson}
                onChange={(e) => setImportJson(e.target.value)}
                placeholder='Paste JSON here, e.g. {"preferences": {...}}'
                className="w-full h-20 p-2.5 rounded-xl bg-surface-card border border-surface-border text-xs text-slate-200 font-mono mb-2 focus:outline-none focus:border-cyan-500"
              />
              {importError && <p className="text-xs text-rose-400 mb-2">{importError}</p>}
              <button
                onClick={handleImportSubmit}
                disabled={!importJson.trim()}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-semibold transition-all"
              >
                Import Profile
              </button>
            </div>

            {/* Danger Zone: Reset */}
            <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-900/40">
              <h4 className="text-sm font-semibold text-rose-300 mb-1 flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-rose-400" />
                Reset Taste Settings & History
              </h4>
              <p className="text-xs text-rose-200/70 mb-3">
                Wipes all stored likes, dislikes, skips, listening history, and preference weights from your browser LocalStorage.
              </p>
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to reset all taste preferences and feedback history?')) {
                    resetTasteSettings();
                    onClose();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Confirm Complete Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
