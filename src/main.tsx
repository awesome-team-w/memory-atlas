import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { completeSignIn } from './symora';

// A member coming back from signing in to Symora carries a code to exchange
// before the atlas renders; a failed exchange leaves them a visitor.
completeSignIn()
  .catch(() => undefined)
  .finally(() => {
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  });
