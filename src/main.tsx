import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import '@fontsource/fredoka/latin-600.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/lilita-one/latin-400.css';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import './styles.css';

// Visual-direction checkpoint: ?theme=candy|storybook|bold (default candy).
const THEMES = ['candy', 'storybook', 'bold'];
const requested = new URLSearchParams(window.location.search).get('theme');
document.documentElement.dataset.theme = requested && THEMES.includes(requested) ? requested : 'candy';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
