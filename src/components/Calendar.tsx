import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { IconButton } from './ui';
import { colors, styles as s } from '../theme';
import { availableSlots, localDate } from '../utils/booking';
export function Calendar({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const today = localDate(new Date());
  const limit = new Date();
  limit.setDate(limit.getDate() + 90);
  const end = localDate(limit);
  const start = (month.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const move = (direction: number) => {
    const next = new Date(month.getFullYear(), month.getMonth() + direction, 1);
    if (
      next.getFullYear() * 12 + next.getMonth() <
        new Date().getFullYear() * 12 + new Date().getMonth() ||
      localDate(next) > end
    ) {
      return;
    }
    setMonth(next);
  };
  return (
    <View style={s.card}>
      <View style={s.between}>
        <IconButton label="Previous month" onPress={() => move(-1)}>
          <ChevronLeft color={colors.text} size={18} />
        </IconButton>
        <Text style={s.text}>
          {month.toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric',
          })}
        </Text>
        <IconButton label="Next month" onPress={() => move(1)}>
          <ChevronRight color={colors.text} size={18} />
        </IconButton>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
          <Text
            key={i}
            style={{
              width: '14.2857%',
              textAlign: 'center',
              paddingVertical: 12,
              color: colors.muted,
              fontSize: 11,
            }}
          >
            {day}
          </Text>
        ))}
        {Array.from({ length: start }, (_, i) => (
          <View key={`empty-${i}`} style={{ width: '14.2857%' }} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = localDate(
            new Date(month.getFullYear(), month.getMonth(), i + 1),
          );
          const disabled =
            date < today || date > end || !availableSlots(date).length;
          return (
            <Pressable
              key={date}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityLabel={date}
              accessibilityState={{ selected: date === value, disabled }}
              onPress={() => onChange(date)}
              style={{
                width: '14.2857%',
                height: 44,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: date === value ? '#7758f5' : 'transparent',
                }}
              >
                <Text
                  style={{
                    color: disabled ? '#414963' : colors.text,
                    fontSize: 12,
                  }}
                >
                  {i + 1}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
