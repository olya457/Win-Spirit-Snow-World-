import React, { useState } from 'react';
import { Alert, Image, Text, View, useWindowDimensions } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Button, Chips, Empty, InfoRow, Screen } from '../components/ui';
import { findItem } from '../data/catalog';
import { Props } from '../navigation/types';
import { styles as s } from '../theme';
import { useApp, Ticket } from '../store/AppStore';
export function TicketsScreen({ navigation }: Props<'Tickets'>) {
  const { state } = useApp();
  const [tab, setTab] = useState('Upcoming');
  const tickets = state.tickets.filter(ticket => ticket.status === tab);
  return (
    <Screen
      title="My Tickets"
      subtitle="Your snow adventures, all in one place."
      onBack={() => navigation.goBack()}
    >
      <Chips
        values={['Upcoming', 'Used', 'Cancelled']}
        value={tab}
        onChange={setTab}
      />
      {tickets.length === 0 ? (
        <Empty
          title={`No ${tab.toLowerCase()} tickets`}
          text="Your own bookings will appear here."
        />
      ) : (
        tickets.map(ticket => {
          const item = findItem(ticket.itemId);
          return (
            <View key={ticket.id} style={[s.card, s.row]}>
              <Image
                source={item.image}
                style={{ width: 85, height: 115, borderRadius: 14 }}
              />
              <View style={{ flex: 1, gap: 8 }}>
                <Text style={s.label}>{ticket.status}</Text>
                <Text style={s.text}>{item.name}</Text>
                <Text style={s.muted}>
                  {ticket.date} · {ticket.time} · {ticket.guests} guests
                </Text>
                <Button
                  secondary
                  title="View QR Code"
                  onPress={() =>
                    navigation.navigate('Ticket', { id: ticket.id })
                  }
                />
              </View>
            </View>
          );
        })
      )}
    </Screen>
  );
}
export function TicketScreen({ route, navigation }: Props<'Ticket'>) {
  const { state, update } = useApp();
  const ticket = state.tickets.find(value => value.id === route.params.id);
  const { width } = useWindowDimensions();
  if (!ticket) {
    return (
      <Screen title="Ticket" onBack={() => navigation.goBack()}>
        <Empty
          title="Ticket not found"
          text="Return to your tickets to choose a saved booking."
        />
      </Screen>
    );
  }
  const item = findItem(ticket.itemId);
  const change = (status: Ticket['status']) =>
    Alert.alert(
      status === 'Used' ? 'Mark as used?' : 'Cancel this booking?',
      status === 'Used'
        ? 'Move this ticket into your used history.'
        : 'This changes the booking saved on your device.',
      [
        { text: 'Keep ticket', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            update(value => ({
              ...value,
              tickets: value.tickets.map(t =>
                t.id === ticket.id ? { ...t, status } : t,
              ),
            })).catch(() => {});
          },
        },
      ],
    );
  return (
    <Screen
      title="Your ticket is ready"
      subtitle="Saved on this device"
      onBack={() => navigation.goBack()}
    >
      <Text style={[s.heading, { textAlign: 'center', marginTop: 10 }]}>
        See you on the snow!
      </Text>
      <Text style={[s.muted, { textAlign: 'center' }]}>{item.location}</Text>
      <View
        style={{
          backgroundColor: '#eaf0ff',
          borderRadius: 26,
          padding: 22,
          gap: 20,
          alignItems: 'center',
        }}
      >
        <Text style={{ color: '#1a284c', fontWeight: '800', letterSpacing: 2 }}>
          ✦ SnowSpirit Adventure
        </Text>
        <Text style={{ color: '#256e84', fontWeight: '700' }}>
          {ticket.status}
        </Text>
        <View
          style={{ padding: 16, backgroundColor: 'white', borderRadius: 15 }}
        >
          <QRCode
            value={JSON.stringify({ type: 'snow-world-ticket', ...ticket })}
            size={Math.min(200, width - 116)}
            color="#10142e"
            backgroundColor="#ffffff"
          />
        </View>
        <Text style={{ color: '#11182d', fontSize: 20, textAlign: 'center' }}>
          {item.name}
        </Text>
        <Text style={{ color: '#394663', textAlign: 'center' }}>
          {ticket.date} · {ticket.time} · {ticket.guests} guests
        </Text>
        <Text
          selectable
          style={{ color: '#182341', fontSize: 12, fontWeight: '700' }}
        >
          {ticket.id}
        </Text>
      </View>
      <View style={s.card}>
        <InfoRow label="Total" value={`${ticket.total} CU`} />
        <Text style={s.muted}>
          Local booking reference. Arrange admission with the park.
        </Text>
      </View>
      <Button
        title="View My Tickets"
        onPress={() => navigation.popTo('Tickets')}
      />
      <Button secondary title="Done" onPress={() => navigation.popToTop()} />
      {ticket.status === 'Upcoming' && (
        <>
          <Button
            secondary
            title="Mark as used"
            onPress={() => change('Used')}
          />
          <Button
            secondary
            title="Cancel booking"
            onPress={() => change('Cancelled')}
          />
        </>
      )}
    </Screen>
  );
}
