
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { SyncEngine } from './services/syncEngine';

// Start the background sync loop for offline reliability
SyncEngine.startAutoSync();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
