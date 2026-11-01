import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { UserLocationState } from '../types/location';
import { CmsCity } from '../types/cms';

export interface LocationCity {
  cityId: string;
  name: string;
  slug: string;
  pincode: string;
  state: string;
  displayOrder?: number;
}

export interface LocationContextType extends UserLocationState {
  isModalOpen: boolean;
  openLocationModal: () => void;
  closeLocationModal: () => void;
  updateLocation: (city: string, pincode: string, state: string, slug?: string) => void;
  detectLocation: () => Promise<void>;
  isDetecting: boolean;
  cities: CmsCity[];
  selectedCity: {
    cityId?: string;
    name: string;
    slug: string;
    pincode: string;
    state: string;
  };
  selectCity: (city: CmsCity | { name: string; slug: string; state: string; pincode?: string }) => void;
  isLoadingCities: boolean;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

const DEFAULT_CITIES: CmsCity[] = [
  { cityId: '1', name: 'Bengaluru', slug: 'bengaluru', pincode: '560038', state: 'Karnataka', displayOrder: 1 },
  { cityId: '2', name: 'Mumbai', slug: 'mumbai', pincode: '400001', state: 'Maharashtra', displayOrder: 2 },
  { cityId: '3', name: 'Delhi NCR', slug: 'delhi-ncr', pincode: '110001', state: 'Delhi', displayOrder: 3 },
  { cityId: '4', name: 'Hyderabad', slug: 'hyderabad', pincode: '500001', state: 'Telangana', displayOrder: 4 },
  { cityId: '5', name: 'Pune', slug: 'pune', pincode: '411001', state: 'Maharashtra', displayOrder: 5 },
  { cityId: '6', name: 'Chennai', slug: 'chennai', pincode: '600001', state: 'Tamil Nadu', displayOrder: 6 }
];

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [city, setCity] = useState<string>(() => localStorage.getItem('rentora_city') || 'Bengaluru');
  const [slug, setSlug] = useState<string>(() => localStorage.getItem('rentora_city_slug') || 'bengaluru');
  const [pincode, setPincode] = useState<string>(() => localStorage.getItem('rentora_pincode') || '560038');
  const [state, setState] = useState<string>(() => localStorage.getItem('rentora_state') || 'Karnataka');
  const [isServiceable, setIsServiceable] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [cities, setCities] = useState<CmsCity[]>(DEFAULT_CITIES);
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  useEffect(() => {
    localStorage.setItem('rentora_city', city);
    localStorage.setItem('rentora_city_slug', slug);
    localStorage.setItem('rentora_pincode', pincode);
    localStorage.setItem('rentora_state', state);
  }, [city, slug, pincode, state]);

  useEffect(() => {
    const fetchCities = async () => {
      setIsLoadingCities(true);
      try {
        const res = await api.getCities();
        if (res && res.length > 0) {
          setCities(res);
        }
      } catch (e) {
        console.warn('Failed to load dynamic cities, using defaults:', e);
      } finally {
        setIsLoadingCities(false);
      }
    };
    fetchCities();
  }, []);

  const updateLocation = (newCity: string, newPincode: string, newState: string, newSlug?: string) => {
    setCity(newCity);
    setPincode(newPincode);
    setState(newState);
    setSlug(newSlug || newCity.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    setIsServiceable(true);
    setIsModalOpen(false);
  };

  const selectCity = (c: CmsCity | { name: string; slug: string; state: string; pincode?: string }) => {
    updateLocation(c.name, c.pincode || '560001', c.state, c.slug);
  };

  const detectLocation = async () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    setIsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await api.resolveLocation(undefined, pos.coords.latitude, pos.coords.longitude);
          updateLocation(res.city, res.pincode, res.state, res.slug);
        } catch (e) {
          console.error("Location detection failed:", e);
        } finally {
          setIsDetecting(false);
        }
      },
      (err) => {
        console.warn("Geolocation denied:", err.message);
        setIsDetecting(false);
      }
    );
  };

  return (
    <LocationContext.Provider
      value={{
        city,
        slug,
        pincode,
        state,
        isServiceable,
        isModalOpen,
        openLocationModal: () => setIsModalOpen(true),
        closeLocationModal: () => setIsModalOpen(false),
        updateLocation,
        detectLocation,
        isDetecting,
        cities,
        selectedCity: { name: city, slug, pincode, state },
        selectCity,
        isLoadingCities
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = (): LocationContextType => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};

export const useLocationContext = (): LocationContextType => {
  return useLocation();
};
