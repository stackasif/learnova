import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { runSafeMigration } from './utils/migration';
import './index.css';
import App from './App.jsx';

// Run idempotent v1 -> v2 localStorage migration before Providers initialize
runSafeMigration();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
