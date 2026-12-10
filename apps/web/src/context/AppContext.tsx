import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { Trip, Notification, Place, TravelStyle } from '../types';
import { withTripCosts } from '../utils/tripBudget';

interface AppContextType {
  favorites: string[];          // place/hotel IDs
  discoveredPlaces: Place[];
  rememberPlaces: (places: Place[]) => void;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  savedTrips: Trip[];
  addTrip: (trip: Trip) => void;
  deleteTrip: (id: string) => void;
  updateTrip: (trip: Trip) => void;
  travelStyles: TravelStyle[];
  toggleTravelStyle: (style: TravelStyle) => void;
  notifications: Notification[];
  addNotification: (msg: string, type?: Notification['type']) => void;
  markAllRead: () => void;
  unreadCount: number;
}

const AppContext = createContext<AppContextType | null>(null);

const FAV_KEY = 'tripmind_favorites';
const TRIPS_KEY = 'tripmind_trips';
const STYLES_KEY = 'tripmind_travel_styles';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>(() => load(FAV_KEY, []));
  const [discoveredPlaces, setDiscoveredPlaces] = useState<Place[]>(() => load('tripmind_discovered_places', []));
  const rememberPlaces = useCallback((places: Place[]) => {
    setDiscoveredPlaces(previous => {
      const merged = [...new Map([...previous, ...places].map(place => [place.id, place])).values()];
      save('tripmind_discovered_places', merged);
      return merged;
    });
  }, []);
  const [savedTrips, setSavedTrips] = useState<Trip[]>(() => load(TRIPS_KEY, []));
  const [travelStyles, setTravelStyles] = useState<TravelStyle[]>(() => load(STYLES_KEY, ['chill', 'food']));
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const toggleTravelStyle = useCallback((style: TravelStyle) => {
    setTravelStyles(previous => {
      const next = previous.includes(style) ? previous.filter(item => item !== style) : [...previous, style];
      save(STYLES_KEY, next);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      save(FAV_KEY, next);
      return next;
    });
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const addTrip = useCallback((trip: Trip) => {
    setSavedTrips((prev) => {
      const next = [withTripCosts(trip), ...prev.filter((t) => t.id !== trip.id)];
      save(TRIPS_KEY, next);
      return next;
    });
    setNotifications((prev) => [
      {
        id: crypto.randomUUID(),
        message: `Đã lưu lịch trình cho chuyến đi ${trip.destination}!`,
        type: 'success',
        read: false,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  }, []);

  const deleteTrip = useCallback((id: string) => {
    setSavedTrips((prev) => {
      const next = prev.filter((t) => t.id !== id);
      save(TRIPS_KEY, next);
      return next;
    });
  }, []);

  const updateTrip = useCallback((trip: Trip) => {
    setSavedTrips((prev) => {
      const next = prev.map((t) => (t.id === trip.id ? withTripCosts(trip) : t));
      save(TRIPS_KEY, next);
      return next;
    });
  }, []);

  const addNotification = useCallback((msg: string, type: Notification['type'] = 'info') => {
    setNotifications((prev) => [
      {
        id: crypto.randomUUID(),
        message: msg,
        type,
        read: false,
        createdAt: new Date().toISOString(),
      },
      ...prev.slice(0, 19),
    ]);
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        favorites, toggleFavorite, isFavorite, discoveredPlaces, rememberPlaces,
        savedTrips, addTrip, deleteTrip, updateTrip,
        travelStyles, toggleTravelStyle,
        notifications, addNotification, markAllRead, unreadCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
