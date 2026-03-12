import React, { createContext, useContext, useState, ReactNode } from 'react';

export type City = 'Delhi' | 'Mumbai' | 'Bangalore' | 'Kolkata' | 'Jaipur' | 'Varanasi' | 'Hyderabad' | 'Chennai' | 'Ahmedabad' | 'Pune';

export const CITIES: Record<City, { name: string, image: string, stats: { open: number; resolved: number; score: number } }> = {
  Delhi: { name: 'Delhi', image: 'https://images.unsplash.com/photo-1766405531538-69653203c947?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxJbmRpYSUyMEdhdGUlMjBEZWxoaSUyMGxhbmRzY2FwZXxlbnwxfHx8fDE3NzMyMDk4NzZ8MA&ixlib=rb-4.1.0&q=80&w=1080', stats: { open: 1284, resolved: 4102, score: 72 } },
  Mumbai: { name: 'Mumbai', image: 'https://images.unsplash.com/photo-1666843527155-14ec5f016802?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxNYXJpbmUlMjBEcml2ZSUyME11bWJhaSUyMHNreWxpbmV8ZW58MXx8fHwxNzczMjA5ODc2fDA&ixlib=rb-4.1.0&q=80&w=1080', stats: { open: 2841, resolved: 8920, score: 68 } },
  Bangalore: { name: 'Bangalore', image: 'https://images.unsplash.com/photo-1580906185642-01432790adec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCYW5nYWxvcmUlMjBza3lsaW5lfGVufDF8fHx8MTc3MzIwOTg3Nnww&ixlib=rb-4.1.0&q=80&w=1080', stats: { open: 940, resolved: 3210, score: 81 } },
  Kolkata: { name: 'Kolkata', image: 'https://images.unsplash.com/photo-1677307816181-1446ab18913e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxIb3dyYWglMjBCcmlkZ2UlMjBLb2xrYXRhfGVufDF8fHx8MTc3MzIwOTg3Nnww&ixlib=rb-4.1.0&q=80&w=1080', stats: { open: 1560, resolved: 4800, score: 65 } },
  Jaipur: { name: 'Jaipur', image: 'https://images.unsplash.com/photo-1706961121783-4ae6c933983a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxIYXdhJTIwTWFoYWwlMjBKYWlwdXJ8ZW58MXx8fHwxNzczMjA5ODc2fDA&ixlib=rb-4.1.0&q=80&w=1080', stats: { open: 620, resolved: 2100, score: 77 } },
  Varanasi: { name: 'Varanasi', image: 'https://images.unsplash.com/photo-1679284409993-ab65b7ec4421?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxWYXJhbmFzaSUyMGdoYXRzJTIwcml2ZXJ8ZW58MXx8fHwxNzczMjA5ODc2fDA&ixlib=rb-4.1.0&q=80&w=1080', stats: { open: 480, resolved: 1240, score: 59 } },
  Hyderabad: { name: 'Hyderabad', image: 'https://images.unsplash.com/photo-1696941515998-d83f24967aca?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxDaGFybWluYXIlMjBIeWRlcmFiYWR8ZW58MXx8fHwxNzczMjA5ODc2fDA&ixlib=rb-4.1.0&q=80&w=1080', stats: { open: 820, resolved: 2980, score: 75 } },
  Chennai: { name: 'Chennai', image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080', stats: { open: 1100, resolved: 3600, score: 70 } },
  Ahmedabad: { name: 'Ahmedabad', image: 'https://images.unsplash.com/photo-1599030695474-3eaaff469a10?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080', stats: { open: 730, resolved: 2400, score: 74 } },
  Pune: { name: 'Pune', image: 'https://images.unsplash.com/photo-1610480203978-5b69acea0b5d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080', stats: { open: 890, resolved: 2900, score: 78 } },
};

interface CityContextType {
  city: City;
  setCity: (city: City) => void;
}

const CityContext = createContext<CityContextType | undefined>(undefined);

export function CityProvider({ children }: { children: ReactNode }) {
  const [city, setCity] = useState<City>('Delhi');
  return <CityContext.Provider value={{ city, setCity }}>{children}</CityContext.Provider>;
}

export function useCity() {
  const context = useContext(CityContext);
  if (!context) throw new Error('useCity must be used within a CityProvider');
  return context;
}
