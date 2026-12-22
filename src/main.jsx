/**
 * THE FORTRESS - ENTRY POINT: main.jsx
 * Logic: DOM Mounting & Global Style Injection.
 * Role: The bridge between React and the Index.html.
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx';
import './index.css';

// Initializing the application root at the 'root' DOM node.
// Note: StrictMode is omitted here for production-specific 
// Soroban reconciliations to prevent double-firing effects 
// during Mainnet transactions.
ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
