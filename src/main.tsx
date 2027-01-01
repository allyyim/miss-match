import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import '@fontsource-variable/fraunces';
import './style.css';
import './experience.css';
import './studio.css';
import './brand.css';
import './wardrobeDesign.css';
import './design-system.css';
import './editorial-theme.css';
import './interactions.css';
import './mobile-ui.css';
import './desktop-ui.css';

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
if ('serviceWorker' in navigator && import.meta.env.PROD) window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(error => console.error('Offline support could not be registered', error)); });
