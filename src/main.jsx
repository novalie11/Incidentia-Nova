// Self-hosted fonts (no Google Fonts request)
import './fonts.css';
import '@fontsource/libre-baskerville/latin-400-italic.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
