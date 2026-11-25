# 🎵 SonarPulse • Intelligent Music Recommendation & Discovery System

SonarPulse is an interactive, transparent, full-stack hybrid music recommendation and discovery application built from scratch with **React 18**, **TypeScript**, **Tailwind CSS**, and **Vite**.

It replaces black-box recommendation algorithms with an explainable, multi-dimensional scoring engine that adapts in real-time as users explore, like, dislike, skip, save tracks, and switch listening contexts.

---

## 🌟 Key Features

### 1. Transparent Hybrid Recommendation Engine (`src/recommendation/`)
- **Multi-Factor Cosine Similarity**: Computes continuous vector similarity across normalized acoustic dimensions (energy, valence/musical positivity, danceability, acousticness, tempo BPM, and instrumentalness).
- **Genre Affinity Overlap**: Jaccard similarity weighting with user-selected favorite genres.
- **Artist Proximity Graph**: Scores direct artist affinity and 1st-degree relational proximity (e.g. related artist graphs).
- **Listening Context & Mood Sensitivity**: Dynamic target alignment for active sessions (*Deep Focus, Kinetic Workout, Chill & Relax, Late Night Vibes, Party & Celebration, Ambient Stillness, Melancholic Reflection, Upbeat*).
- **User Feedback Loop**:
  - **Likes**: +18 point boost & pushes artist/genres deeper into taste centroid.
  - **Dislikes**: Immediate exclusion and zeroing of score.
  - **Skips**: Progressive skip penalties (-12 to -35 points) when tracks are skipped before 15 seconds.
  - **Saves**: +12 point library reinforcement.
  - **Heard Decay**: Reduces repetitive novelty for neutral tracks already heard.
- **Serendipity & Discovery Tuning**: User-tunable exploration slider that breaks filter bubbles by surfacing high-quality emerging tracks in adjacent genres.
- **Cold-Start Handling**: Fully transparent cold-start fallbacks with explicit *"Curated starter highlight"* tags.

### 2. Explainable AI & Algorithm Transparency
- Every recommendation card displays a color-coded reason badge (*Mood Match, Artist Affinity, Genre Favorite, Acoustic Match, Hidden Gem, Trending*).
- Interactive **"Why?" Inspector Modal** that breaks down exact sub-scores (Genre Score %, Artist Score %, Acoustic Profile Fit %, Mood Alignment %, and Feedback Modifiers) along with full acoustic telemetry (Energy, Valence, Danceability, Acousticness, Tempo BPM, Musical Key).

### 3. Procedural Web Audio Synthesis Engine (`src/audio/`)
- Built using the native browser **HTML5 Web Audio API** (`AudioContext`, `OscillatorNode`, `BiquadFilterNode`, `AnalyserNode`).
- Generates high-fidelity, genre-tailored melodic preview loops based on each track's BPM, key, energy, and acoustic profile.
- Real-time frequency spectrum analysis powers the **live dancing equalizer waveform** in the player bar.
- Works 100% offline out-of-the-box without external API keys or broken 30-second CDN audio links.

### 4. Interactive Taste Calibration & Tuning Deck
- **5-Step Taste Onboarding Wizard**: Choose listener archetypes (*Eclectic Night Owl, Kinetic Adrenaline Runner, Deep Focus Architect, Coffeehouse Vinyl Purist*), select favorite genres, artists, and seed tracks.
- **Recommendation Tuner**: Live sliders for Discovery vs. Familiarity, Popularity Bias (Indie Deep Cuts vs. Mainstream Hits), and dimension weights.
- **Taste Persona Profile**: Inspect feedback memory, export/import profile as JSON, or perform a complete reset.
- **Multi-Criteria Search & Filtering**: Instant search across titles, artists, albums, and genres, with decade filters (70s-2020s), energy range sliders, and already-heard exclusion.

---

## 🏗️ Architecture & Project Structure

```
musicRecommenderSystem/
├── src/
│   ├── types/
│   │   └── music.ts                  # Type definitions (Track, Artist, Album, Feedback, Tuning, Breakdown)
│   ├── data/
│   │   ├── genres.ts                 # 12 detailed musical genres with BPM ranges & mood mappings
│   │   ├── moods.ts                  # Listening session profiles & ideal audio feature targets
│   │   ├── artists.ts                # 22+ realistic artists with bios and relational graphs
│   │   ├── albums.ts                 # Curated albums with cover artwork
│   │   ├── tracks.ts                 # 32+ rich tracks with full acoustic telemetry
│   │   └── playlists.ts              # Curated editorial discovery playlists
│   ├── recommendation/
│   │   ├── similarity.ts             # Cosine, Euclidean, and Jaccard similarity algorithms
│   │   ├── scoring.ts                # Composite hybrid scoring engine & taste centroid calculation
│   │   ├── explanations.ts           # Dynamic reason generation & badge classification
│   │   ├── coldStart.ts              # Cold start bootstrap strategies
│   │   ├── engine.ts                 # Main recommendation coordinator & candidate filters
│   │   └── __tests__/                # Vitest unit test suite (9 test suites)
│   ├── audio/
│   │   └── soundEngine.ts            # Procedural Web Audio API synth & FFT analyzer
│   ├── store/
│   │   ├── tasteContext.tsx          # Taste state, feedback memory & LocalStorage persistence
│   │   ├── playerContext.tsx         # Audio playback controller & visualizer state
│   │   └── filterContext.tsx         # Search and multi-criteria filter state
│   ├── components/
│   │   ├── common/                   # Reusable badges, empty states, visualizers
│   │   ├── discovery/                # TrackCard, TrackDetailModal, HeroBanner, ContextBar
│   │   ├── onboarding/               # 5-step TasteOnboardingModal
│   │   ├── tuning/                   # RecommendationTunerModal
│   │   ├── search/                   # SearchAndFilterBar with expandable tray
│   │   ├── library/                  # SavedTracksView & TasteProfileModal
│   │   └── layout/                   # Navbar & persistent bottom PlayerBar
│   ├── App.tsx                       # Main application view coordinator
│   └── main.tsx                      # Root entry point with context providers
```

---

## 🚀 Running the Project

### Prerequisites
- **Node.js** (v18.0.0 or higher recommended, tested on v24.17.0)
- **npm** (v9.0.0 or higher)

### Setup & Installation
```bash
# Clone or navigate to the project directory
cd musicRecommenderSystem

# Install dependencies
npm install

# Start the development server
npm run dev
```

The application will be live at `http://localhost:3000`.

### Building for Production
```bash
npm run build
```
Generates an optimized production bundle in the `dist/` directory.

### Running Unit Tests
```bash
npm test
```
Executes all 9 unit test suites with Vitest, verifying similarity calculations, feedback penalties, cold-start handling, and filter pipelines.

---

## 🔒 Integrations & Data Sources

- **Demo Catalog**: The project includes a high-fidelity catalog of tracks, artists, and playlists across genres from Synthwave to Acoustic Folk, Lo-Fi, and Techno.
- **Persistence**: Taste preferences and user feedback (likes, dislikes, skips, and saves) persist locally in browser `localStorage`. Profiles can be exported or imported as JSON anytime.
- **External APIs**: To connect Spotify or Last.fm APIs in production, configure `.env` using `.env.example`.
