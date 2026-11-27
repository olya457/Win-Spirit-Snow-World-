import React, { useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import { ProgressGlow } from '../components/Motion';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { Button, Counter, InfoRow, Screen } from '../components/ui';
import { Calendar } from '../components/Calendar';
import { findItem } from '../data/catalog';
import { Props } from '../navigation/types';
import { colors, styles as s } from '../theme';
import { useApp } from '../store/AppStore';
import { availableSlots, reference } from '../utils/booking';
export function BookingScreen({ route, navigation }: Props<'Booking'>) {
  const item = findItem(route.params.id);
  const layout = useResponsiveLayout();
  const { update } = useApp();
  const [step, setStep] = useState(1);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [guests, setGuests] = useState(1);
  const [busy, setBusy] = useState(false);
  const times = availableSlots(date).filter(
    slot => item.id !== 'rides-8' || slot >= '18:30',
  );
  const confirm = async () => {
    if (busy) {
      return;
    }
    if (
      !availableSlots(date).includes(time) ||
      (item.id === 'rides-8' && time < '18:30')
    ) {
      setStep(2);
      setTime('');
      Alert.alert(
        'Choose another time',
        'Select an available time within the next four months.',
      );
      return;
    }
    setBusy(true);
    const id = reference('NPS');
    try {
      await update(value => ({
        ...value,
        tickets: [
          {
            id,
            itemId: item.id,
            date,
            time,
            guests,
            total: guests * item.price!,
            status: 'Upcoming',
          },
          ...value.tickets,
        ],
      }));
      navigation.replace('Ticket', { id });
    } catch {
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen
      animationKey={step}
      title="Book your ride"
      subtitle={`Step ${step} of 4`}
      onBack={() => (step > 1 ? setStep(step - 1) : navigation.goBack())}
      footer={
        <Button
          disabled={busy || (step === 1 && !date) || (step === 2 && !time)}
          title={
            busy ? 'Saving…' : step === 4 ? 'Confirm Booking　→' : 'Continue　→'
          }
          onPress={() => (step === 4 ? confirm() : setStep(step + 1))}
        />
      }
    >
      <ProgressGlow value={step / 4} />
      <View style={[s.card, s.row]}>
        <Image
          source={item.image}
          style={{ width: 70, height: 70, borderRadius: 12 }}
        />
        <View style={{ flex: 1, gap: 5 }}>
          <Text style={s.label}>{item.category}</Text>
          <Text style={s.text}>{item.name}</Text>
          <Text style={s.muted}>
            {item.duration} · {item.difficulty}
          </Text>
        </View>
      </View>
      <Text style={[s.label, { marginTop: 12 }]}>Step {step}</Text>
      <Text style={s.title}>
        {
          [
            'Choose your date',
            'Choose a time',
            'How many adventurers?',
            'Ready for the snow',
          ][step - 1]
        }
      </Text>
      <Text style={s.muted}>
        {
          [
            'Book up to four months ahead. The schedule repeats daily.',
            'All times are local. Arrive 10 minutes early.',
            'Choose the number of guests. No names needed.',
            'Check your details before saving your ticket.',
          ][step - 1]
        }
      </Text>
      {step === 1 && (
        <Calendar
          value={date}
          onChange={value => {
            setDate(value);
            setTime('');
          }}
        />
      )}
      {step === 2 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {times.map(slot => (
            <Pressable
              key={slot}
              accessibilityRole="button"
              accessibilityLabel={`Time ${slot}`}
              accessibilityState={{ selected: time === slot }}
              onPress={() => setTime(slot)}
              style={[
                s.card,
                {
                  flexBasis: layout.expanded ? '30%' : '45%',
                  flexGrow: 1,
                  alignItems: 'center',
                  borderColor: time === slot ? '#308fff' : colors.border,
                  backgroundColor: time === slot ? '#142b4d' : colors.panel,
                },
              ]}
            >
              <Text style={s.text}>{slot}</Text>
              <Text style={[s.muted, { fontSize: 10 }]}>Select time</Text>
            </Pressable>
          ))}
        </View>
      )}
      {step === 3 && (
        <View style={{ alignItems: 'center', paddingVertical: 40, gap: 25 }}>
          <Counter value={guests} onChange={setGuests} />
          <Text style={s.label}>Guests</Text>
          <Text style={s.muted}>
            Only your booking details are stored on this device.
          </Text>
        </View>
      )}
      {step === 4 && (
        <>
          <View style={s.card}>
            <InfoRow label="Attraction" value={item.name} />
            <InfoRow label="Date" value={date} />
            <InfoRow label="Time" value={time} />
            <InfoRow label="Guests" value={String(guests)} />
            <InfoRow label="Duration" value={item.duration!} />
            <InfoRow label="Total" value={`${guests * item.price!} CU`} />
          </View>
          <Text style={[s.muted, { textAlign: 'center' }]}>
            Saved on this device. Confirm availability and payment with the
            park; this app is not connected to its booking system.
          </Text>
        </>
      )}
    </Screen>
  );
}
