import React, { useRef, useState } from 'react';
import { Alert, Image, Text, View, useWindowDimensions } from 'react-native';
import { X } from 'lucide-react-native';
import QRCode from 'react-native-qrcode-svg';
import {
  Button,
  Counter,
  Empty,
  IconButton,
  InfoRow,
  Screen,
} from '../components/ui';
import { findItem } from '../data/catalog';
import { Props } from '../navigation/types';
import { colors, styles as s } from '../theme';
import { CartLine, useApp } from '../store/AppStore';
import { cartPrice, reference } from '../utils/booking';
const lineTotal = (line: CartLine) =>
  cartPrice(findItem(line.itemId).price!, line.options, line.quantity);
export function CartScreen({ navigation }: Props<'Cart'>) {
  const { state, update } = useApp();
  const [busy, setBusy] = useState(false);
  const orderId = useRef(reference('PF'));
  const total = state.cart.reduce((sum, line) => sum + lineTotal(line), 0);
  const change = (id: string, quantity: number) => {
    update(value => ({
      ...value,
      cart: value.cart.map(line =>
        line.id === id ? { ...line, quantity } : line,
      ),
    })).catch(() => {});
  };
  const submit = async () => {
    if (busy || !state.cart.length) {
      return;
    }
    setBusy(true);
    const id = orderId.current;
    try {
      await update(value => ({
        ...value,
        orders: [
          {
            id,
            lines: value.cart,
            total,
            createdAt: new Date().toISOString(),
            status: 'Saved',
          },
          ...value.orders.filter(order => order.id !== id),
        ],
        cart: [],
      }));
      navigation.replace('Order', { id });
    } catch {
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen
      title="Your Cart"
      subtitle={`${state.cart.reduce(
        (sum, line) => sum + line.quantity,
        0,
      )} items · Polar Food Court`}
      onBack={() => navigation.goBack()}
      footer={
        <Button
          title={`Save Order · ${total} CU`}
          disabled={!state.cart.length || busy}
          onPress={submit}
        />
      }
    >
      {state.cart.length === 0 ? (
        <Empty
          title="Your cart is cozy, but empty"
          text="Add something delicious from the Polar Kitchen."
          action="Browse Menu"
          onPress={() => navigation.popTo('Main', { screen: 'Food' })}
        />
      ) : (
        <>
          {state.cart.map(line => {
            const item = findItem(line.itemId);
            return (
              <View key={line.id} style={s.card}>
                <View style={s.row}>
                  <Image
                    source={item.image}
                    style={{ width: 76, height: 96, borderRadius: 12 }}
                  />
                  <View style={{ flex: 1, gap: 8 }}>
                    <Text style={s.text}>{item.name}</Text>
                    <Text style={[s.muted, { fontSize: 11 }]}>
                      {line.options.join(' · ') || 'Standard recipe'}
                    </Text>
                    <Text style={[s.text, { fontWeight: '700' }]}>
                      {lineTotal(line)} CU
                    </Text>
                  </View>
                </View>
                <View style={s.between}>
                  <Counter
                    value={line.quantity}
                    onChange={quantity => change(line.id, quantity)}
                  />
                  <IconButton
                    label={`Remove ${item.name}`}
                    onPress={() => {
                      update(value => ({
                        ...value,
                        cart: value.cart.filter(v => v.id !== line.id),
                      })).catch(() => {});
                    }}
                  >
                    <X size={16} color={colors.muted} />
                  </IconButton>
                </View>
              </View>
            );
          })}
          <Text style={s.heading}>Pickup location</Text>
          <View style={s.card}>
            <Text style={s.text}>⌖　Polar Food Court</Text>
            <Text style={s.muted}>Main lodge · Counter 2</Text>
          </View>
          <View style={s.card}>
            <InfoRow label="Subtotal" value={`${total} CU`} />
            <InfoRow label="Service charge" value="0 CU" />
            <InfoRow label="Total" value={`${total} CU`} />
          </View>
          <Text style={[s.muted, { textAlign: 'center' }]}>
            Save your order and present it at the café. Orders are not sent to
            the kitchen; pay at pickup.
          </Text>
        </>
      )}
    </Screen>
  );
}
export function OrdersScreen({ navigation }: Props<'Orders'>) {
  const { state } = useApp();
  return (
    <Screen
      title="My Orders"
      subtitle="Your saved café orders."
      onBack={() => navigation.goBack()}
    >
      {state.orders.length === 0 ? (
        <Empty
          title="No orders yet"
          text="Choose your favorites from the Polar Kitchen."
        />
      ) : (
        state.orders.map(order => (
          <View style={s.card} key={order.id}>
            <Text style={s.label}>
              {order.status} · {new Date(order.createdAt).toLocaleDateString()}
            </Text>
            <Text style={s.heading}>
              {order.lines.reduce((sum, line) => sum + line.quantity, 0)} items
              · {order.total} CU
            </Text>
            <Text style={s.muted}>
              {order.lines.map(line => findItem(line.itemId).name).join(', ')}
            </Text>
            <Button
              secondary
              title="View QR Code"
              onPress={() => navigation.navigate('Order', { id: order.id })}
            />
          </View>
        ))
      )}
    </Screen>
  );
}
export function OrderScreen({ route, navigation }: Props<'Order'>) {
  const { state, update } = useApp();
  const { width } = useWindowDimensions();
  const order = state.orders.find(o => o.id === route.params.id);
  if (!order) {
    return (
      <Screen title="Order" onBack={() => navigation.goBack()}>
        <Empty
          title="Order not found"
          text="Choose a saved order from My Orders."
        />
      </Screen>
    );
  }
  const change = (status: 'Collected' | 'Cancelled') =>
    Alert.alert(
      status === 'Collected' ? 'Mark order collected?' : 'Cancel saved order?',
      'Update this order on your device.',
      [
        { text: 'Back', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            update(value => ({
              ...value,
              orders: value.orders.map(o =>
                o.id === order.id ? { ...o, status } : o,
              ),
            })).catch(() => {});
          },
        },
      ],
    );
  return (
    <Screen
      title="Order Saved"
      subtitle="Present your order at the café"
      onBack={() => navigation.goBack()}
    >
      <Text style={[s.heading, { textAlign: 'center', marginTop: 10 }]}>
        Time to warm up
      </Text>
      <View
        style={{
          backgroundColor: '#eaf0ff',
          padding: 22,
          borderRadius: 26,
          gap: 20,
          alignItems: 'center',
        }}
      >
        <Text style={{ color: '#6e4ea4', fontWeight: '700' }}>
          {order.status.toUpperCase()}
        </Text>
        <View
          style={{ backgroundColor: 'white', padding: 16, borderRadius: 15 }}
        >
          <QRCode
            value={JSON.stringify({
              type: 'snow-world-order',
              id: order.id,
              total: order.total,
              createdAt: order.createdAt,
            })}
            size={Math.min(200, width - 116)}
            color="#10142e"
          />
        </View>
        <Text style={{ color: '#11182d', fontSize: 10, letterSpacing: 2 }}>
          ORDER REFERENCE
        </Text>
        <Text
          selectable
          style={{ color: '#11182d', fontWeight: '700', fontSize: 12 }}
        >
          {order.id}
        </Text>
        {order.lines.map(line => (
          <View key={line.id} style={{ width: '100%', gap: 5 }}>
            <Text style={{ color: '#11182d' }}>
              {line.quantity} × {findItem(line.itemId).name} · {lineTotal(line)}{' '}
              CU
            </Text>
            <Text style={{ color: '#64708b', fontSize: 11 }}>
              {line.options.join(' · ')}
            </Text>
          </View>
        ))}
        <Text style={{ color: '#11182d', fontWeight: '700' }}>
          COUNTER 2　 ·　 {order.total} CU
        </Text>
      </View>
      <Button
        title="View My Orders"
        onPress={() => navigation.popTo('Orders')}
      />
      <Button
        secondary
        title="Back to Menu"
        onPress={() => navigation.popTo('Main', { screen: 'Food' })}
      />
      {order.status === 'Saved' && (
        <>
          <Button
            secondary
            title="Mark collected"
            onPress={() => change('Collected')}
          />
          <Button
            secondary
            title="Cancel saved order"
            onPress={() => change('Cancelled')}
          />
        </>
      )}
    </Screen>
  );
}
