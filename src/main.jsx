import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { PendingScoreProvider } from './context/PendingScoreContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <PendingScoreProvider>
          <App />
        </PendingScoreProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
