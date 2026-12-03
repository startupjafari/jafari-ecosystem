import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Button } from '@jafari/design-system';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="p-10">
      <Button>JAFARI design system</Button>
    </main>
  </StrictMode>,
);
