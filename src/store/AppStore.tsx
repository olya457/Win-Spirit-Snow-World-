import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Ticket = {
  id: string;
  itemId: string;
  date: string;
  time: string;
  guests: number;
  total: number;
  status: 'Upcoming' | 'Used' | 'Cancelled';
};
export type CartLine = {
  id: string;
  itemId: string;
  quantity: number;
  options: string[];
};
export type Order = {
  id: string;
  lines: CartLine[];
  total: number;
  createdAt: string;
  status: 'Saved' | 'Collected' | 'Cancelled';
};
export type Player = { id: string; name: string; score: number };
export type TimerState = { remaining: number; deadline: number | null };
export type State = {
  onboarded: boolean;
  tickets: Ticket[];
  cart: CartLine[];
  orders: Order[];
  favorites: string[];
  players: Record<string, Player[]>;
  timers: Record<string, TimerState>;
};
const initial: State = {
  onboarded: false,
  tickets: [],
  cart: [],
  orders: [],
  favorites: [],
  players: {},
  timers: {},
};
const key = '@snow-world/state-v1';
type Store = {
  state: State;
  ready: boolean;
  error: string | null;
  update: (fn: (value: State) => State) => Promise<void>;
  retry: () => Promise<void>;
};
const Context = createContext<Store | null>(null);
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const current = useRef(state);
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    AsyncStorage.getItem(key)
      .then(raw => {
        if (raw) {
          const saved = JSON.parse(raw);
          if (
            !Array.isArray(saved.tickets) ||
            !Array.isArray(saved.orders) ||
            !Array.isArray(saved.cart)
          ) {
            throw new Error('Invalid saved data');
          }
          current.current = { ...initial, ...saved };
          setState(current.current);
        }
        setReady(true);
      })
      .catch(() => {
        setError(
          'Unable to read your saved data. Restart the app to try again.',
        );
      });
  }, []);
  const update = useCallback((fn: (value: State) => State) => {
    const task = queue.current
      .catch(() => {})
      .then(async () => {
        const next = fn(current.current);
        await AsyncStorage.setItem(key, JSON.stringify(next));
        current.current = next;
        setState(next);
        setError(null);
      });
    queue.current = task;
    task.catch(() =>
      setError('Could not save. Please try the action again. Tap to dismiss.'),
    );
    return task;
  }, []);
  return (
    <Context.Provider
      value={{
        state,
        ready,
        error,
        update,
        retry: async () => {
          setError(null);
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useApp() {
  const value = useContext(Context);
  if (!value) {
    throw new Error('AppProvider is missing');
  }
  return value;
}
