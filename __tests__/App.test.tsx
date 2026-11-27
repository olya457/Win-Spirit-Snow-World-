import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppProvider, useApp } from '../src/store/AppStore';
import { availableSlots, cartPrice, localDate } from '../src/utils/booking';
import { catalog } from '../src/data/catalog';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn().mockResolvedValue(null),
    setItem: jest.fn().mockResolvedValue(undefined),
  },
}));
let store: ReturnType<typeof useApp>;
function Consumer() {
  store = useApp();
  return null;
}
let renderer: ReactTestRenderer;
beforeEach(() => jest.clearAllMocks());
afterEach(async () => {
  if (renderer) {
    await act(async () => renderer.unmount());
  }
});
async function mount() {
  await act(async () => {
    renderer = create(
      <AppProvider>
        <Consumer />
      </AppProvider>,
    );
  });
}

test('new installations contain no user bookings, orders or players', async () => {
  await mount();
  expect(store.ready).toBe(true);
  expect(store.state.tickets).toEqual([]);
  expect(store.state.orders).toEqual([]);
  expect(store.state.players).toEqual({});
});
test('concurrent updates are persisted in order and survive a remount', async () => {
  await mount();
  await act(async () => {
    await Promise.all([
      store.update(v => ({ ...v, favorites: [...v.favorites, 'games-1'] })),
      store.update(v => ({ ...v, favorites: [...v.favorites, 'games-2'] })),
    ]);
  });
  expect(store.state.favorites).toEqual(['games-1', 'games-2']);
  const calls = jest.mocked(AsyncStorage.setItem).mock.calls;
  const saved = calls[calls.length - 1][1];
  await act(async () => renderer.unmount());
  jest.mocked(AsyncStorage.getItem).mockResolvedValueOnce(saved);
  await mount();
  expect(store.state.favorites).toEqual(['games-1', 'games-2']);
});
test('a failed write does not clear the cart or create an unsaved order', async () => {
  await mount();
  await act(async () => {
    await store.update(v => ({
      ...v,
      cart: [
        {
          id: 'cart',
          itemId: 'food-1',
          options: ['Extra Cheese'],
          quantity: 2,
        },
      ],
    }));
  });
  jest
    .mocked(AsyncStorage.setItem)
    .mockRejectedValueOnce(new Error('Disk full'));
  await act(async () => {
    await expect(store.update(v => ({ ...v, cart: [] }))).rejects.toThrow(
      'Disk full',
    );
  });
  expect(store.state.cart).toHaveLength(1);
  expect(store.error).toContain('Could not save');
});
test('booking slots exclude passed times and the arrival buffer', () => {
  const now = new Date(2026, 10, 27, 14, 0).getTime();
  expect(availableSlots('2026-11-27', now)).toEqual([
    '15:30',
    '17:00',
    '18:30',
    '20:00',
  ]);
  expect(availableSlots('2026-11-26', now)).toEqual([]);
  expect(localDate(new Date(2026, 0, 2))).toBe('2026-01-02');
});
test('cart totals include selected extras for every serving', () => {
  expect(cartPrice(14, ['Extra Cheese', 'Extra Sauce', 'No Pickles'], 2)).toBe(
    34,
  );
  expect(cartPrice(8, [], 3)).toBe(24);
});
test('all supplied catalog descriptions and rules have local artwork', () => {
  expect(Object.values(catalog).map(items => items.length)).toEqual([
    8, 8, 12, 8,
  ]);
  for (const [kind, items] of Object.entries(catalog)) {
    for (const item of items) {
      expect(item.image).toBeDefined();
      expect(item.description.length).toBeGreaterThan(80);
      if (kind !== 'food') {
        expect(item.steps!.length).toBeGreaterThan(2);
      }
    }
  }
});
