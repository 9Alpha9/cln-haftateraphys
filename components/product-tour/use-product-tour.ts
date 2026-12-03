'use client';

import { createContext, useContext } from 'react';
import type { ProductTourApi } from './product-tour.types';

export const ProductTourContext = createContext<ProductTourApi | null>(null);

export function useProductTour(): ProductTourApi {
  const context = useContext(ProductTourContext);
  if (!context) {
    throw new Error('useProductTour harus dipakai di dalam ProductTourProvider.');
  }
  return context;
}
