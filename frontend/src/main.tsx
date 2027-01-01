import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initTheme } from './lib/theme';

import './styles/legacy/base.css';
import './styles/legacy/glass.css';
import './styles/legacy/glass-shell.css';
import './styles/legacy/command-palette.css';
import './styles/legacy/chat-widget.css';
import './styles/legacy/brand-theme.css';
import './styles/app.css';
import './styles/design-refresh.css';

import { App } from './App';

initTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
