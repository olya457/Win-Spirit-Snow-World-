import React, { useState } from 'react';
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  ArrowLeft,
  Check,
  Heart,
  Clock,
  Users,
  Diamond,
} from 'lucide-react-native';
import { Button, Counter, IconButton, InfoRow, Screen } from '../components/ui';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { MotionView } from '../components/Motion';
import { findItem } from '../data/catalog';
import { Props } from '../navigation/types';
import { colors, styles as s } from '../theme';
import { useApp } from '../store/AppStore';
import { cartPrice, optionPrice, reference } from '../utils/booking';
export function DetailScreen({ route, navigation }: Props<'Detail'>) {
  const { kind, id } = route.params;
  const layout = useResponsiveLayout();
  const item = findItem(id);
  const { state, update } = useApp();
  const [quantity, setQuantity] = useState(1);
  const [options, setOptions] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const add = async () => {
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      await update(value => {
        const existing = value.cart.find(
          line =>
            line.itemId === id &&
            [...line.options].sort().join('|') ===
              [...options].sort().join('|'),
        );
        return {
          ...value,
          cart: existing
            ? value.cart.map(line =>
                line.id === existing.id
                  ? {
                      ...line,
                      quantity: Math.min(20, line.quantity + quantity),
                    }
                  : line,
              )
            : [
                ...value.cart,
                { id: reference('C'), itemId: id, options, quantity },
              ],
        };
      });
      navigation.navigate('Cart');
    } catch {
    } finally {
      setBusy(false);
    }
  };
  const toggleOption = (option: string) =>
    setOptions(value =>
      value.includes(option)
        ? value.filter(v => v !== option)
        : [
            ...value.filter(
              v =>
                !(
                  option.startsWith('No ') &&
                  v.startsWith('Extra') &&
                  v.toLowerCase().includes(option.slice(3).toLowerCase())
                ) &&
                !(
                  option.startsWith('Extra ') &&
                  v.startsWith('No ') &&
                  option.toLowerCase().includes(v.slice(3).toLowerCase())
                ),
            ),
            option,
          ],
    );
  return (
    <Screen
      wide
      footer={
        kind === 'rides' ? (
          <View style={s.row}>
            <View>
              <Text style={s.label}>From</Text>
              <Text style={s.heading}>{item.price} CU</Text>
            </View>
            <Button
              style={{ flex: 1 }}
              title="Book Now　→"
              onPress={() => navigation.navigate('Booking', { id })}
            />
          </View>
        ) : kind === 'food' ? (
          <View style={s.row}>
            <View>
              <Text style={s.label}>Total</Text>
              <Text style={s.heading}>
                {cartPrice(item.price!, options, quantity)} CU
              </Text>
            </View>
            <Button
              style={{ flex: 1 }}
              title="Add to Cart"
              onPress={add}
              disabled={busy}
            />
          </View>
        ) : kind === 'games' ? (
          <Button
            title="Start Game　→"
            onPress={() => navigation.navigate('Timer', { id })}
          />
        ) : undefined
      }
    >
      <View
        style={{
          flexDirection: layout.expanded ? 'row' : 'column',
          gap: layout.expanded ? 24 : 16,
        }}
      >
        <View style={{ width: layout.expanded ? '46%' : '100%', gap: 16 }}>
          <ImageBackground
            source={item.image}
            style={{
              height: layout.expanded ? 420 : layout.compact ? 330 : 390,
              borderRadius: 24,
              overflow: 'hidden',
            }}
          >
            <LinearGradient
              colors={['#080b1d11', 'transparent', colors.bg]}
              style={StyleSheet.absoluteFill}
            />
            <View style={[s.between, { padding: 18 }]}>
              <IconButton label="Go back" onPress={() => navigation.goBack()}>
                <ArrowLeft color={colors.text} size={20} />
              </IconButton>
              {kind === 'games' && (
                <IconButton
                  label="Toggle favorite"
                  onPress={() => {
                    update(value => ({
                      ...value,
                      favorites: value.favorites.includes(id)
                        ? value.favorites.filter(v => v !== id)
                        : [...value.favorites, id],
                    })).catch(() => {});
                  }}
                >
                  <Heart
                    color={
                      state.favorites.includes(id) ? colors.pink : colors.text
                    }
                    fill={
                      state.favorites.includes(id) ? colors.pink : 'transparent'
                    }
                    size={21}
                  />
                </IconButton>
              )}
            </View>
            <View style={{ marginTop: 'auto', padding: 20, gap: 12 }}>
              <Text style={s.label}>{item.category}</Text>
              <Text style={[s.title, { fontSize: 32 }]}>{item.name}</Text>
              <Text style={s.text}>{item.short}</Text>
            </View>
          </ImageBackground>
          {kind === 'food' ? (
            <View style={[s.between, { flexWrap: 'wrap' }]}>
              <View>
                <Text style={s.muted}>{item.size}</Text>
                <Text style={[s.heading, { fontWeight: '700' }]}>
                  {item.price} CU
                </Text>
              </View>
              <Counter value={quantity} onChange={setQuantity} />
            </View>
          ) : (
            <View style={s.row}>
              {[
                { icon: Clock, label: 'Duration', value: item.duration },
                { icon: Diamond, label: 'Difficulty', value: item.difficulty },
                {
                  icon: Users,
                  label:
                    kind === 'games'
                      ? 'Players'
                      : kind === 'rides'
                      ? 'Capacity'
                      : 'Age',
                  value: item.capacity,
                },
              ].map(stat => (
                <View
                  key={stat.label}
                  style={[
                    s.card,
                    {
                      flex: 1,
                      alignItems: 'center',
                      padding: 10,
                      borderRadius: 18,
                    },
                  ]}
                >
                  <stat.icon size={20} color={colors.blue} />
                  <Text style={[s.label, { fontSize: 8, letterSpacing: 0.8 }]}>
                    {stat.label}
                  </Text>
                  <Text style={[s.text, { fontSize: 12, textAlign: 'center' }]}>
                    {stat.value}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
        <MotionView delay={100} style={{ flex: 1, gap: 16 }}>
          <Text style={[s.heading, { marginTop: 12 }]}>
            {kind === 'food'
              ? 'Crafted for winter days'
              : kind === 'rides'
              ? 'About this attraction'
              : kind === 'games'
              ? 'The challenge'
              : 'About this activity'}
          </Text>
          <Text style={s.muted}>{item.description}</Text>
          {kind === 'food' ? (
            <>
              <Text style={s.heading}>Customize</Text>
              {item.options?.map(option => (
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: options.includes(option) }}
                  key={option}
                  onPress={() => toggleOption(option)}
                  style={[
                    s.between,
                    {
                      paddingVertical: 14,
                      borderBottomWidth: 1,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={s.text}>{option}</Text>
                    <Text style={s.muted}>
                      {optionPrice(option)
                        ? `+${optionPrice(option)} CU`
                        : 'No additional charge'}
                    </Text>
                  </View>
                  <View
                    style={{
                      width: 24,
                      height: 24,
                      borderWidth: 1,
                      borderColor: colors.border,
                      borderRadius: 6,
                      backgroundColor: options.includes(option)
                        ? '#288eff'
                        : 'transparent',
                    }}
                  >
                    {options.includes(option) && (
                      <Check size={21} color="white" />
                    )}
                  </View>
                </Pressable>
              ))}
              <View style={[s.card, { backgroundColor: '#181129' }]}>
                <Text style={s.heading}>Ingredients & allergens</Text>
                <Text style={s.muted}>{item.ingredients}</Text>
                <Text style={s.muted}>
                  Ask the café team about allergens before ordering.
                </Text>
              </View>
            </>
          ) : (
            <>
              {item.location && (
                <View style={s.card}>
                  <InfoRow label="Location" value={item.location} />
                  {kind === 'rides' && (
                    <InfoRow
                      label="Price per guest"
                      value={`${item.price} CU`}
                    />
                  )}
                </View>
              )}
              {item.equipment && (
                <>
                  <Text style={s.heading}>Equipment needed</Text>
                  <Text style={s.muted}>{item.equipment}</Text>
                </>
              )}
              <Text style={s.heading}>
                {kind === 'rides'
                  ? 'Safety before the thrill'
                  : kind === 'games'
                  ? 'How to play'
                  : 'What to expect'}
              </Text>
              {item.steps?.map((step, i) => (
                <View key={step} style={[s.row, { alignItems: 'flex-start' }]}>
                  <View
                    style={{
                      backgroundColor: '#11213b',
                      borderRadius: 12,
                      padding: 10,
                    }}
                  >
                    <Text style={s.label}>
                      {String(i + 1).padStart(2, '0')}
                    </Text>
                  </View>
                  <Text style={[s.muted, { flex: 1 }]}>{step}</Text>
                </View>
              ))}
              {item.scoring && (
                <>
                  <Text style={s.heading}>Scoring rules</Text>
                  <Text style={s.muted}>{item.scoring}</Text>
                </>
              )}
              {item.tip && (
                <View style={[s.card, { backgroundColor: '#181129' }]}>
                  <Text style={s.heading}>
                    {kind === 'games' ? 'Safety first' : 'Visitor tip'}
                  </Text>
                  <Text style={s.muted}>{item.tip}</Text>
                </View>
              )}
              {kind === 'activities' && (
                <Button
                  secondary
                  title="Find on Park Map"
                  onPress={() =>
                    navigation.navigate('Park', { location: item.location })
                  }
                />
              )}
              {kind === 'games' && (
                <View style={s.row}>
                  <Button
                    style={{ flex: 1 }}
                    secondary
                    title="Timer"
                    onPress={() => navigation.navigate('Timer', { id })}
                  />
                  <Button
                    style={{ flex: 1 }}
                    secondary
                    title="Score Counter"
                    onPress={() => navigation.navigate('Scores', { id })}
                  />
                </View>
              )}
            </>
          )}
        </MotionView>
      </View>
    </Screen>
  );
}
