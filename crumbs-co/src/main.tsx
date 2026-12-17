import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@/store/themeStore'; // applies the saved light/dark theme before first paint
import { startAuthSync } from '@/services/authSync';
import { startCatalogSync } from '@/services/catalogSync';
import App from './App';
import './index.css';

startAuthSync();
startCatalogSync();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
