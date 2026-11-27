import React, { useRef, useState } from 'react';
import {
  ImageBackground,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { LocateFixed, MapPin, Minus, Plus, X } from 'lucide-react-native';
import { Button, Chips, IconButton, Screen, SearchBox } from '../components/ui';
import { MotionView } from '../components/Motion';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { artwork, catalog } from '../data/catalog';
import { Navigation, RootStack } from '../navigation/types';
import { colors, styles as s } from '../theme';
type Place = {
  id: string;
  name: string;
  category: string;
  x: number;
  y: number;
  itemId?: string;
  description?: string;
};
const places: Place[] = [
  {
    id: 'entry',
    name: 'Main Entrance',
    category: 'Services',
    x: 49,
    y: 86,
    description: 'Start your visit here and check the park information boards.',
  },
  ...catalog.rides.map((item, i) => ({
    id: item.id,
    name: item.location!,
    category: 'Rides',
    x: [24, 65, 42, 81, 17, 60, 36, 51][i],
    y: [36, 29, 20, 44, 57, 62, 42, 48][i],
    itemId: item.id,
  })),
  {
    id: 'food',
    name: 'Polar Food Court',
    category: 'Food',
    x: 39,
    y: 67,
    itemId: 'food-1',
  },
  {
    id: 'games',
    name: 'Snow Games Field',
    category: 'Games',
    x: 83,
    y: 73,
    itemId: 'games-1',
  },
  ...catalog.activities.map((item, i) => ({
    id: item.id,
    name: item.location!,
    category: 'Activities',
    x: [14, 78, 70, 62, 20, 80, 12, 32][i],
    y: [15, 15, 38, 53, 26, 86, 76, 53][i],
    itemId: item.id,
  })),
  {
    id: 'equipment',
    name: 'Equipment Station',
    category: 'Services',
    x: 17,
    y: 72,
    description:
      'Ask the park team about suitable equipment and rental availability.',
  },
  {
    id: 'rest',
    name: 'Rest Area',
    category: 'Services',
    x: 57,
    y: 55,
    description: 'A quiet place to pause during your visit.',
  },
  {
    id: 'aid',
    name: 'First Aid Station',
    category: 'Services',
    x: 64,
    y: 78,
    description: 'Visit the staffed station for assistance.',
  },
  {
    id: 'wc',
    name: 'Restrooms',
    category: 'Services',
    x: 29,
    y: 81,
    description: 'Visitor restroom facilities.',
  },
];
export function MapScreen() {
  const navigation = useNavigation<Navigation>();
  const route = useRoute<RouteProp<RootStack, 'Park'>>();
  const initial = route.params?.location;
  const [selected, setSelected] = useState<Place | undefined>(() =>
    places.find(place => place.name === initial),
  );
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [zoom, setZoom] = useState(1);
  const layout = useResponsiveLayout();
  const width = layout.frameWidth;
  const horizontal = useRef<ScrollView>(null);
  const vertical = useRef<ScrollView>(null);
  const standalone = route.name === 'Park';
  const visible = places.filter(
    place =>
      (category === 'All' || place.category === category) &&
      place.name.toLowerCase().includes(search.toLowerCase()),
  );
  const open = () => {
    if (!selected?.itemId) {
      return;
    }
    navigation.navigate('Detail', {
      id: selected.itemId,
      kind:
        selected.category === 'Rides'
          ? 'rides'
          : selected.category === 'Food'
          ? 'food'
          : selected.category === 'Games'
          ? 'games'
          : 'activities',
    });
  };
  return (
    <Screen
      wide
      title="Explore Snow Park"
      subtitle="Find your next winter adventure."
      onBack={standalone ? () => navigation.goBack() : undefined}
      scroll={false}
    >
      <View style={{ paddingHorizontal: 16, paddingBottom: 10, gap: 10 }}>
        <SearchBox
          value={search}
          onChange={value => {
            setSearch(value);
            setSelected(undefined);
          }}
          placeholder="Search locations…"
        />
        <Chips
          values={['All', 'Rides', 'Food', 'Games', 'Activities', 'Services']}
          value={category}
          onChange={value => {
            setCategory(value);
            setSelected(undefined);
          }}
        />
      </View>
      <View style={{ flex: 1 }}>
        <ScrollView
          ref={vertical}
          contentContainerStyle={{
            paddingBottom: standalone || layout.sideNavigation ? 20 : 110,
          }}
        >
          <ScrollView ref={horizontal} horizontal>
            <ImageBackground
              source={artwork.park}
              style={{
                width: width * zoom,
                height: Math.max(560, width * 1.65) * zoom,
              }}
            >
              {visible.map((place, i) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={place.name}
                  onPress={() => setSelected(place)}
                  key={place.id}
                  style={{
                    position: 'absolute',
                    left: `${place.x}%`,
                    top: `${place.y}%`,
                    alignItems: 'center',
                    transform: [{ translateX: -28 }],
                    width: 64,
                  }}
                >
                  <View
                    style={{
                      width: 30,
                      height: 34,
                      borderRadius: 17,
                      borderWidth: 2,
                      borderColor: colors.blue,
                      backgroundColor:
                        selected?.id === place.id ? '#ec40c8' : '#143a72',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 11, color: 'white' }}>
                      {i + 1}
                    </Text>
                  </View>
                  <Text
                    numberOfLines={2}
                    style={{
                      color: 'white',
                      fontSize: 8,
                      backgroundColor: '#0b173be8',
                      borderRadius: 5,
                      padding: 3,
                      textAlign: 'center',
                    }}
                  >
                    {place.name}
                  </Text>
                </Pressable>
              ))}
            </ImageBackground>
          </ScrollView>
        </ScrollView>
        <View style={{ position: 'absolute', right: 14, top: 12, gap: 5 }}>
          <IconButton
            label="Zoom in"
            onPress={() => setZoom(value => Math.min(2.5, value + 0.25))}
          >
            <Plus size={18} color="white" />
          </IconButton>
          <IconButton
            label="Zoom out"
            onPress={() => setZoom(value => Math.max(1, value - 0.25))}
          >
            <Minus size={18} color="white" />
          </IconButton>
          <IconButton
            label="Reset map view"
            onPress={() => {
              setZoom(1);
              horizontal.current?.scrollTo({ x: 0 });
              vertical.current?.scrollTo({ y: 0 });
            }}
          >
            <LocateFixed size={18} color="white" />
          </IconButton>
        </View>
        {visible.length === 0 && (
          <View
            style={[
              s.card,
              { position: 'absolute', top: 20, left: 20, right: 70 },
            ]}
          >
            <Text style={s.text}>No matching locations</Text>
          </View>
        )}
        {selected && (
          <MotionView
            replayKey={selected.id}
            style={[
              s.card,
              {
                position: 'absolute',
                bottom: standalone || layout.sideNavigation ? 20 : 112,
                left: 12,
                right: layout.expanded ? undefined : 12,
                width: layout.expanded ? 320 : undefined,
                backgroundColor: '#10142eee',
              },
            ]}
          >
            <View style={s.between}>
              <Text style={s.label}>{selected.category}</Text>
              <IconButton
                label="Close location"
                onPress={() => setSelected(undefined)}
              >
                <X size={18} color={colors.text} />
              </IconButton>
            </View>
            <View style={s.row}>
              <MapPin color={colors.blue} size={22} />
              <Text style={[s.heading, { flex: 1 }]}>{selected.name}</Text>
            </View>
            <Text style={s.muted}>
              {selected.description ||
                'Explore this winter experience and view its details.'}
            </Text>
            {selected.itemId && (
              <Button
                title={
                  selected.category === 'Food'
                    ? 'View Menu Item　→'
                    : 'View Details　→'
                }
                onPress={open}
              />
            )}
          </MotionView>
        )}
      </View>
    </Screen>
  );
}
