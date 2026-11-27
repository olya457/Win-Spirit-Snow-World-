import data from './catalogContent.json';
import { ImageSourcePropType } from 'react-native';

export type Kind = 'rides' | 'food' | 'activities' | 'games';
export type Item = {
  id: string;
  name: string;
  category: string;
  short: string;
  description: string;
  image: ImageSourcePropType;
  duration?: string;
  difficulty?: string;
  capacity?: string;
  price?: number;
  size?: string;
  ingredients?: string;
  options?: string[];
  steps?: string[];
  equipment?: string;
  tip?: string;
  scoring?: string;
  location?: string;
};
export const artwork = {
  splash: require('../assets/snowspirit-adventure-splash.png'),
  logo: require('../assets/snow-world-logo.png'),
  entrance: require('../assets/snow-world-entrance.png'),
  indoor: require('../assets/snow-world-atrium.png'),
  outdoor: require('../assets/snow-world-plaza.png'),
  park: require('../assets/snow-world-park-map.png'),
};
const images: Record<Kind, ImageSourcePropType[]> = {
  rides: [
    require('../assets/arctic-tubing.png'),
    require('../assets/polar-family-slide.png'),
    require('../assets/frost-speed-track.png'),
    require('../assets/snow-sled-trail.png'),
    require('../assets/northern-snowmobile-tour.png'),
    require('../assets/little-snow-explorers.png'),
    require('../assets/ice-snake-run.png'),
    require('../assets/midnight-snow-tracks.png'),
  ],
  food: [
    require('../assets/arctic-beef-burger.png'),
    require('../assets/snow-chicken-burger.png'),
    require('../assets/northern-chicken-plate.png'),
    require('../assets/frosty-mushroom-pasta.png'),
    require('../assets/polar-mushroom-soup.png'),
    require('../assets/arctic-chicken-soup.png'),
    require('../assets/frosty-cheese-fries.png'),
    require('../assets/snow-chicken-bites.png'),
    require('../assets/north-pole-hot-chocolate.png'),
    require('../assets/winter-cinnamon-tea.png'),
    artwork.indoor,
    artwork.indoor,
  ],
  activities: [
    artwork.outdoor,
    require('../assets/ice-sculpture-gallery.png'),
    require('../assets/ice-sculpture-gallery.png'),
    require('../assets/snowman-village.png'),
    artwork.outdoor,
    artwork.park,
    require('../assets/snow-sled-trail.png'),
    artwork.entrance,
  ],
  games: [
    require('../assets/snow-fortress.png'),
    require('../assets/snow-bowling.png'),
    require('../assets/snowman-village.png'),
    require('../assets/snowball-target.png'),
    require('../assets/snow-treasure-hunt.png'),
    require('../assets/arctic-obstacle-course.png'),
    require('../assets/ice-sculpture-gallery.png'),
    require('../assets/polar-relay-race.png'),
  ],
};
export const catalog = Object.fromEntries(
  Object.entries(data).map(([kind, items]) => [
    kind,
    items.map((item, i) => ({ ...item, image: images[kind as Kind][i] })),
  ]),
) as Record<Kind, Item[]>;
export const findItem = (id: string) =>
  Object.values(catalog)
    .flat()
    .find(item => item.id === id)!;
