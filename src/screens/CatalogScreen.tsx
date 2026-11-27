import React, { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Heart, ShoppingBag, Ticket, Shuffle } from 'lucide-react-native';
import {
  Button,
  Chips,
  Empty,
  Hero,
  IconButton,
  Screen,
  SearchBox,
} from '../components/ui';
import { catalog, Kind } from '../data/catalog';
import { colors, styles as s } from '../theme';
import { Navigation } from '../navigation/types';
import { MotionView } from '../components/Motion';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { useApp } from '../store/AppStore';
const copy = {
  rides: [
    'Explore Snow Rides',
    'Discover exciting winter attractions.',
    'Ride under the aurora',
    'Neon trails, fresh snow and unforgettable views.',
    'Discover night rides',
    'Choose your adventure',
  ],
  food: [
    'Polar Food Court',
    'Warm up with delicious winter meals.',
    'Warm flavors, frosty views',
    'Fresh comfort food prepared in our glowing alpine café.',
    'Explore menu',
    'Made to warm you up',
  ],
  activities: [
    'Explore Winter Activities',
    'Discover more ways to enjoy the snow.',
    'Walk beneath the aurora',
    'Explore peaceful trails, ice art and hidden views.',
    'Featured trail',
    'Discover winter moments',
  ],
  games: [
    'Snow Games Playground',
    'Choose a game and enjoy winter fun.',
    'Make the snow your playground',
    'Play together. Pick a challenge and go.',
    'Surprise me',
    'Find your next challenge',
  ],
};
export function CatalogScreen({ kind }: { kind: Kind }) {
  const navigation = useNavigation<Navigation>();
  const { state, update } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('Any difficulty');
  const [duration, setDuration] = useState('Any duration');
  const [players, setPlayers] = useState('Any group');
  const [favorites, setFavorites] = useState(false);
  const layout = useResponsiveLayout();
  const entries = catalog[kind];
  const texts = copy[kind];
  const columns =
    kind === 'food' || kind === 'games'
      ? layout.gridColumns
      : layout.expanded
      ? 2
      : 1;
  const cardWidth = (layout.contentWidth - (columns - 1) * 12) / columns;
  const grid = (kind === 'food' || kind === 'games') && columns > 1;
  const filtered = entries.filter(
    item =>
      (category === 'All' || item.category === category) &&
      `${item.name} ${item.short}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (!favorites || state.favorites.includes(item.id)) &&
      (difficulty === 'Any difficulty' || item.difficulty === difficulty) &&
      (duration === 'Any duration' ||
        Math.max(...(item.duration?.match(/\d+/g) || ['0']).map(Number)) <=
          30) &&
      (players === 'Any group' ||
        Number(item.capacity?.match(/\d+/)?.[0] || 1) <= 2),
  );
  const open = (id: string) => navigation.navigate('Detail', { kind, id });
  const toggle = (id: string) => {
    update(value => ({
      ...value,
      favorites: value.favorites.includes(id)
        ? value.favorites.filter(v => v !== id)
        : [...value.favorites, id],
    })).catch(() => {});
  };
  const surprise = () => {
    const choices = filtered.length ? filtered : entries;
    open(choices[Math.floor(Math.random() * choices.length)].id);
  };
  return (
    <Screen
      tabs
      wide
      title={texts[0]}
      subtitle={texts[1]}
      right={
        kind === 'rides' ? (
          <IconButton
            label="My Tickets"
            onPress={() => navigation.navigate('Tickets')}
          >
            <Ticket size={22} color={colors.blue} />
          </IconButton>
        ) : kind === 'food' ? (
          <IconButton
            label={`Cart, ${state.cart.length} items`}
            onPress={() => navigation.navigate('Cart')}
          >
            <ShoppingBag size={22} color={colors.blue} />
            {state.cart.length > 0 && (
              <Text
                style={{
                  position: 'absolute',
                  top: -4,
                  right: -3,
                  color: colors.text,
                  backgroundColor: '#8059ed',
                  borderRadius: 9,
                  paddingHorizontal: 4,
                  fontSize: 10,
                }}
              >
                {state.cart.length}
              </Text>
            )}
          </IconButton>
        ) : kind === 'games' ? (
          <IconButton label="Choose a random game" onPress={surprise}>
            <Shuffle size={21} color={colors.blue} />
          </IconButton>
        ) : undefined
      }
    >
      <Hero
        title={texts[2]}
        subtitle={texts[3]}
        eyebrow={
          kind === 'food' ? 'Chef’s winter special' : 'North Pole · Snow World'
        }
        action={texts[4]}
        onPress={
          kind === 'games'
            ? surprise
            : () => open(entries[kind === 'rides' ? 7 : 0].id)
        }
      />
      {kind === 'food' && (
        <Button
          secondary
          title="My Orders"
          onPress={() => navigation.navigate('Orders')}
        />
      )}
      <SearchBox
        value={search}
        onChange={setSearch}
        placeholder={`Search ${kind}…`}
      />
      <Chips
        values={['All', ...new Set(entries.map(item => item.category))]}
        value={category}
        onChange={setCategory}
      />
      {(kind === 'activities' || kind === 'games') && (
        <>
          <Chips
            values={['Any difficulty', 'Easy', 'Intermediate']}
            value={difficulty}
            onChange={setDifficulty}
          />
          <View style={s.row}>
            <Pressable
              onPress={() =>
                setDuration(
                  duration === 'Any duration'
                    ? '30 min or less'
                    : 'Any duration',
                )
              }
            >
              <Text style={s.muted}>{duration}⌄</Text>
            </Pressable>
            {kind === 'games' && (
              <>
                <Pressable
                  onPress={() =>
                    setPlayers(
                      players === 'Any group'
                        ? '2 players possible'
                        : 'Any group',
                    )
                  }
                >
                  <Text style={s.muted}>{players}⌄</Text>
                </Pressable>
                <IconButton
                  label="Show favorites"
                  active={favorites}
                  onPress={() => setFavorites(!favorites)}
                >
                  <Heart
                    size={18}
                    color={favorites ? colors.pink : colors.muted}
                  />
                </IconButton>
              </>
            )}
          </View>
        </>
      )}
      <View style={{ gap: 7, marginTop: 8 }}>
        <Text style={s.label}>
          {filtered.length} {kind === 'food' ? 'dishes' : 'experiences'}
        </Text>
        <Text style={s.heading}>{texts[5]}</Text>
      </View>
      {filtered.length === 0 && (
        <Empty
          title="Nothing found"
          text="Try a different search or filter."
          action="Reset filters"
          onPress={() => {
            setSearch('');
            setCategory('All');
            setDifficulty('Any difficulty');
            setDuration('Any duration');
            setFavorites(false);
            setPlayers('Any group');
          }}
        />
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {filtered.map((item, index) => (
          <MotionView
            key={item.id}
            delay={Math.min(index, 5) * 45}
            style={{ width: cardWidth }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`View ${item.name}`}
              onPress={() => open(item.id)}
              key={item.id}
              style={[
                s.card,
                {
                  padding: 8,
                  width: '100%',
                  flex: 1,
                  overflow: 'hidden',
                  flexDirection: kind === 'activities' ? 'row' : 'column',
                },
              ]}
            >
              <Image
                source={item.image}
                style={{
                  width: kind === 'activities' ? '38%' : '100%',
                  height: kind === 'activities' ? undefined : grid ? 150 : 210,
                  minHeight: kind === 'activities' ? 220 : undefined,
                  alignSelf: 'stretch',
                  borderRadius: 16,
                }}
              />
              {kind === 'games' && (
                <View style={{ position: 'absolute', top: 14, right: 14 }}>
                  <IconButton
                    label={`Favorite ${item.name}`}
                    onPress={() => toggle(item.id)}
                  >
                    <Heart
                      size={20}
                      color={
                        state.favorites.includes(item.id)
                          ? colors.pink
                          : colors.text
                      }
                      fill={
                        state.favorites.includes(item.id)
                          ? colors.pink
                          : 'transparent'
                      }
                    />
                  </IconButton>
                </View>
              )}
              <View
                style={{
                  padding: 6,
                  gap: 11,
                  flex: kind === 'activities' ? 1 : undefined,
                }}
              >
                <Text style={[s.label, { fontSize: 8 }]}>{item.category}</Text>
                <Text
                  style={[
                    s.text,
                    {
                      fontWeight: '500',
                      fontSize: grid ? 14 : 17,
                      minHeight: grid ? 44 : undefined,
                    },
                  ]}
                >
                  {item.name}
                </Text>
                {kind !== 'games' && (
                  <Text style={[s.muted, { fontSize: 12 }]}>{item.short}</Text>
                )}
                {item.price !== undefined ? (
                  <View style={s.between}>
                    <Text style={[s.text, { fontWeight: '700' }]}>
                      {item.price} CU
                    </Text>
                    <Text style={[s.muted, { fontSize: 10 }]}>{item.size}</Text>
                  </View>
                ) : (
                  <Text style={[s.muted, { fontSize: 11 }]}>
                    {item.duration} ·{' '}
                    {kind === 'games' ? item.capacity : item.difficulty}
                  </Text>
                )}
                {kind === 'rides' && (
                  <Text style={s.muted}>
                    {item.duration} · {item.difficulty} · {item.capacity}
                  </Text>
                )}
                <Text style={[s.text, { color: colors.blue, fontSize: 12 }]}>
                  {kind === 'games'
                    ? 'View Rules'
                    : kind === 'food'
                    ? 'Customize & add'
                    : 'View Details'}
                  　→
                </Text>
              </View>
            </Pressable>
          </MotionView>
        ))}
      </View>
    </Screen>
  );
}
export const RidesScreen = () => <CatalogScreen kind="rides" />;
export const FoodScreen = () => <CatalogScreen kind="food" />;
export const ActivitiesScreen = () => <CatalogScreen kind="activities" />;
export const GamesScreen = () => <CatalogScreen kind="games" />;
