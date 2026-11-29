import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import '../css/app.css';

const container = document.getElementById('app');

if (!container) {
    throw new Error('The Laravel app mount element was not found.');
}

createRoot(container).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);