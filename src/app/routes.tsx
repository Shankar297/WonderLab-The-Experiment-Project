import React from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { HomePage } from '../pages/HomePage';
import { ExperimentPage } from '../pages/ExperimentPage';
import { NotFoundPage } from '../pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/experiments/:id',
    element: <ExperimentPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
