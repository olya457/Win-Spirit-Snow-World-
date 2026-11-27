import { NavigatorScreenParams } from '@react-navigation/native';
import {
  NativeStackScreenProps,
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import { Kind } from '../data/catalog';
export type TabRoutes = {
  Rides: undefined;
  Food: undefined;
  Map: undefined;
  Activities: undefined;
  Games: undefined;
};
export type RootStack = {
  Main: NavigatorScreenParams<TabRoutes> | undefined;
  Detail: { kind: Kind; id: string };
  Booking: { id: string };
  Tickets: undefined;
  Ticket: { id: string };
  Cart: undefined;
  Orders: undefined;
  Order: { id: string };
  Timer: { id: string };
  Scores: { id: string };
  Park: { location?: string } | undefined;
};
export type Props<T extends keyof RootStack> = NativeStackScreenProps<
  RootStack,
  T
>;
export type Navigation = NativeStackNavigationProp<RootStack>;
