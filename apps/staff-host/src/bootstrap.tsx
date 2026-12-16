import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from 'react-oidc-context';
import { App } from './App';
import { oidcConfig } from './auth/oidc';
import { clearLeftoverOidcParams } from './auth/url';

// FusionAuth sends the browser back to staff-host after sign-out, sometimes with
// ?state=... in the URL. Clean it up before React starts.
clearLeftoverOidcParams();

const container = document.getElementById('root');
if (!container) throw new Error('#root element not found');

createRoot(container).render(
    <StrictMode>
        <AuthProvider {...oidcConfig}>
            <App />
        </AuthProvider>
    </StrictMode>,
);
