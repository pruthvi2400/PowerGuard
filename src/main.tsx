import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { OutageLog } from './pages/OutageLog';
import './index.css';

const url = new URL(location.href);
if (url.searchParams.has('demo')) {
  url.searchParams.delete('demo');
  history.replaceState(null, '', url);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <OutageLog />
  </StrictMode>,
);
