import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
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
