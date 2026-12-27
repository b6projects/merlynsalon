import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import App from './App.jsx';

const root = document.getElementById('root');
hydrateRoot(root, <StrictMode><App page={root.dataset.page} /></StrictMode>);
