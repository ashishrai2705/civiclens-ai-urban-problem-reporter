import React from 'react';
import { RouterProvider } from 'react-router';
import { Toaster } from 'sonner';
import { router } from './routes';
import { AuthProvider } from './context/AuthContext';
import { CityProvider } from './context/CityContext';

export default function App() {
  return (
    <AuthProvider>
      <CityProvider>
        <RouterProvider router={router} />
        <Toaster position="top-right" richColors />
      </CityProvider>
    </AuthProvider>
  );
}
