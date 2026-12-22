import {StrictMode, lazy, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import { OutageLog } from './pages/OutageLog';
import './index.css';

const Demo = lazy(() => import('./App.tsx'));
const demo = new URLSearchParams(location.search).has('demo');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {demo ? <Suspense fallback={<p>Loading demo...</p>}><Demo /></Suspense> : <OutageLog />}
  </StrictMode>,
);
