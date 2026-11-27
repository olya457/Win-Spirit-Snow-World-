import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { AppProvider, useApp } from '../src/store/AppStore';
import { BookingScreen } from '../src/screens/BookingScreen';
import { CartScreen } from '../src/screens/FoodScreens';
import { Props } from '../src/navigation/types';
import { Button, Counter, Empty } from '../src/components/ui';
import { Calendar } from '../src/components/Calendar';

jest.setTimeout(30000);

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn().mockResolvedValue(null),
    setItem: jest.fn().mockResolvedValue(undefined),
  },
}));
jest.mock('../src/components/Motion', () => ({ ProgressGlow: 'ProgressGlow' }));
jest.mock('../src/hooks/useResponsiveLayout', () => ({
  useResponsiveLayout: () =>
    require('../src/utils/layout').getResponsiveLayout(375, 667),
}));
jest.mock('../src/components/ui', () => {
  const ReactModule = require('react');
  return Object.fromEntries(
    [
      'Button',
      'Counter',
      'Empty',
      'IconButton',
      'InfoRow',
      'Screen',
      'Chips',
    ].map(name => [
      name,
      (props: Record<string, unknown>) =>
        ReactModule.createElement(name, props, props.children, props.footer),
    ]),
  );
});
jest.mock('../src/components/Calendar', () => ({
  Calendar: (props: Record<string, unknown>) =>
    require('react').createElement('Calendar', props),
}));
jest.mock('react-native-linear-gradient', () => ({
  __esModule: true,
  default: 'Gradient',
}));
jest.mock('react-native-qrcode-svg', () => ({
  __esModule: true,
  default: 'QRCode',
}));
jest.mock('lucide-react-native', () => ({ X: 'Icon' }));
let renderer: ReactTestRenderer;
let store: ReturnType<typeof useApp>;
function Observer() {
  store = useApp();
  return null;
}
const navigation = {
  goBack: jest.fn(),
  navigate: jest.fn(),
  replace: jest.fn(),
  popTo: jest.fn(),
};
beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers({ now: new Date(2026, 10, 27, 9) });
});
afterEach(async () => {
  await act(async () => renderer.unmount());
  jest.useRealTimers();
});
function button(prefix: string) {
  return renderer.root
    .findAllByType(Button)
    .find(node => String(node.props.title).startsWith(prefix))!;
}

test('four booking steps save exactly the selected date, time, guests and total', async () => {
  await act(async () => {
    renderer = create(
      <AppProvider>
        <Observer />
        <BookingScreen
          route={{ key: 'booking', name: 'Booking', params: { id: 'rides-1' } }}
          navigation={navigation as unknown as Props<'Booking'>['navigation']}
        />
      </AppProvider>,
    );
  });
  expect(button('Continue').props.disabled).toBe(true);
  await act(async () =>
    renderer.root.findByType(Calendar).props.onChange('2026-11-28'),
  );
  await act(async () => button('Continue').props.onPress());
  const time = renderer.root.findAll(
    node =>
      node.props.accessibilityLabel === 'Time 10:00' && node.props.onPress,
  )[0];
  await act(async () => time.props.onPress());
  await act(async () => button('Continue').props.onPress());
  await act(async () => renderer.root.findByType(Counter).props.onChange(3));
  await act(async () => button('Continue').props.onPress());
  await act(async () => button('Confirm Booking').props.onPress());
  expect(store.state.tickets).toHaveLength(1);
  expect(store.state.tickets[0]).toMatchObject({
    itemId: 'rides-1',
    date: '2026-11-28',
    time: '10:00',
    guests: 3,
    total: 54,
    status: 'Upcoming',
  });
  expect(navigation.replace).toHaveBeenCalledWith('Ticket', {
    id: store.state.tickets[0].id,
  });
});

test('checkout transfers customized cart lines into a persistent order and clears the cart', async () => {
  await act(async () => {
    renderer = create(
      <AppProvider>
        <Observer />
        <CartScreen
          route={{ key: 'cart', name: 'Cart' }}
          navigation={navigation as unknown as Props<'Cart'>['navigation']}
        />
      </AppProvider>,
    );
  });
  expect(button('Save Order').props.disabled).toBe(true);
  await act(async () => renderer.root.findByType(Empty).props.onPress());
  expect(navigation.popTo).toHaveBeenCalledWith('Main', { screen: 'Food' });
  await act(async () =>
    store.update(value => ({
      ...value,
      cart: [
        {
          id: 'line-1',
          itemId: 'food-1',
          quantity: 2,
          options: ['Extra Cheese', 'Extra Sauce'],
        },
      ],
    })),
  );
  expect(button('Save Order').props.title).toBe('Save Order · 34 CU');
  await act(async () => button('Save Order').props.onPress());
  expect(store.state.cart).toEqual([]);
  expect(store.state.orders[0]).toMatchObject({
    total: 34,
    status: 'Saved',
    lines: [
      {
        id: 'line-1',
        itemId: 'food-1',
        quantity: 2,
        options: ['Extra Cheese', 'Extra Sauce'],
      },
    ],
  });
  expect(navigation.replace).toHaveBeenCalledWith('Order', {
    id: store.state.orders[0].id,
  });
});
