import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppRoutes from './routes/AppRoutes';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AppRoutes />
    <Toaster position="bottom-right" toastOptions={{ duration: 3500 }} />
  </BrowserRouter>
);
