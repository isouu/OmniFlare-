import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { initSentry, Sentry } from './lib/sentry.js';

initSentry();

function RootErrorFallback({ resetError }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#090C12] px-4 text-[#F8FAFC]">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111827] p-6 text-center shadow-xl">
        <h1 className="text-lg font-bold text-[#38BDF8]">Something went wrong</h1>
        <p className="mt-2 text-sm text-[#94A3B8]">
          An unexpected error occurred. Please reload the page to continue.
        </p>
        <button
          type="button"
          onClick={() => {
            resetError();
            window.location.reload();
          }}
          className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#38BDF8] px-5 text-sm font-semibold text-[#090C12] hover:opacity-90 cursor-pointer"
        >
          Reload Page
        </button>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Sentry.ErrorBoundary fallback={RootErrorFallback}>
      <App />
    </Sentry.ErrorBoundary>
  </StrictMode>,
);
