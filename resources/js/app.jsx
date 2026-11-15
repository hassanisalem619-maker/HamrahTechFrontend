import React from 'react';
import { createRoot } from 'react-dom/client';

function App() {
    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center">
            <div className="bg-white p-10 rounded-2xl shadow-lg text-center">
                <h1 className="text-3xl font-bold text-blue-600">
                    Laravel 13 + React 19
                </h1>

                <p className="mt-4 text-gray-600">
                    React is successfully connected to Laravel!
                </p>
            </div>
        </div>
    );
}

const container = document.getElementById('app');

if (container) {
    createRoot(container).render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    );
}