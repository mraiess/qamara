import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/app.css';

// Les fixtures et les simulations ne doivent jamais entrer dans le bundle production.
// Le mode fixtures sert uniquement à la revue locale et aux tests navigateur.
const App = lazy(() => import.meta.env.MODE === 'fixtures'
  ? import('./app/App.jsx')
  : import('./app/FrontendApp.jsx'));

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense fallback={<p role="status">Chargement de QAMARA…</p>}>
      <App />
    </Suspense>
  </StrictMode>,
);
