import React from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';
import { CityProvider } from './context/CityContext';

export default function App() {
  return (
    <CityProvider>
      <RouterProvider router={router} />
    </CityProvider>
  );
}
