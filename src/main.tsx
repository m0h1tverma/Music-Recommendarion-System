import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { TasteProvider } from './store/tasteContext';
import { PlayerProvider } from './store/playerContext';
import { FilterProvider } from './store/filterContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <TasteProvider>
      <PlayerProvider>
        <FilterProvider>
          <App />
        </FilterProvider>
      </PlayerProvider>
    </TasteProvider>
  </React.StrictMode>
);
