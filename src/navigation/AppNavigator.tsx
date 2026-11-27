import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { Snowflake, Soup, Map, Sparkles, Gamepad2 } from 'lucide-react-native';
import { RootStack, TabRoutes } from './types';
import {
  RidesScreen,
  FoodScreen,
  ActivitiesScreen,
  GamesScreen,
} from '../screens/CatalogScreen';
import { DetailScreen } from '../screens/DetailScreen';
import { BookingScreen } from '../screens/BookingScreen';
import { TicketsScreen, TicketScreen } from '../screens/TicketsScreen';
import { CartScreen, OrderScreen, OrdersScreen } from '../screens/FoodScreens';
import { MapScreen } from '../screens/MapScreen';
import { ScoresScreen, TimerScreen } from '../screens/GameTools';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { MotionView } from '../components/Motion';
import { colors } from '../theme';
const Stack = createNativeStackNavigator<RootStack>();
const Tabs = createBottomTabNavigator<TabRoutes>();
const icons = [Snowflake, Soup, Map, Sparkles, Gamepad2];
function FloatingTabs({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const layout = useResponsiveLayout();
  const barWidth = Math.min(layout.availableWidth - 32, 480);
  return (
    <MotionView
      lift={24}
      style={{
        position: 'absolute',
        bottom: 20,
        left: (layout.width - barWidth) / 2,
        width: barWidth,
        padding: 8,
        flexDirection: 'row',
        borderRadius: 28,
        borderWidth: 1,
        borderColor: '#353c60',
        backgroundColor: '#10172cf5',
        shadowColor: '#000',
        shadowOpacity: 0.4,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 5 },
        elevation: 12,
        paddingBottom: Math.max(8, insets.bottom > 20 ? 12 : 8),
      }}
    >
      {state.routes.map((route, index) => {
        const active = state.index === index;
        const Icon = icons[index];
        const label = descriptors[route.key].options.title || route.name;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: active }}
            onPress={() => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!active && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            }}
            onLongPress={() =>
              navigation.emit({ type: 'tabLongPress', target: route.key })
            }
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 48,
            }}
          >
            {active ? (
              <View
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 20,
                  overflow: 'hidden',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LinearGradient
                  colors={['#247dca', '#6749c4']}
                  style={StyleSheet.absoluteFill}
                  pointerEvents="none"
                />
                <Icon size={24} color="#d8f2ff" strokeWidth={1.8} />
              </View>
            ) : (
              <Icon size={23} color="#7986a9" strokeWidth={1.6} />
            )}
          </Pressable>
        );
      })}
    </MotionView>
  );
}
function MainTabs() {
  return (
    <Tabs.Navigator
      tabBar={FloatingTabs}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen
        name="Rides"
        component={RidesScreen}
        options={{ title: 'Snow Rides' }}
      />
      <Tabs.Screen
        name="Food"
        component={FoodScreen}
        options={{ title: 'Polar Food' }}
      />
      <Tabs.Screen
        name="Map"
        component={MapScreen}
        options={{ title: 'Park Map' }}
      />
      <Tabs.Screen name="Activities" component={ActivitiesScreen} />
      <Tabs.Screen
        name="Games"
        component={GamesScreen}
        options={{ title: 'Snow Games' }}
      />
    </Tabs.Navigator>
  );
}
export function AppNavigator() {
  return (
    <NavigationContainer
      theme={{
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: colors.bg,
          card: colors.bg,
          primary: colors.blue,
          text: colors.text,
          border: colors.border,
        },
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'fade_from_bottom',
        }}
      >
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="Detail" component={DetailScreen} />
        <Stack.Screen name="Booking" component={BookingScreen} />
        <Stack.Screen name="Tickets" component={TicketsScreen} />
        <Stack.Screen name="Ticket" component={TicketScreen} />
        <Stack.Screen name="Cart" component={CartScreen} />
        <Stack.Screen name="Orders" component={OrdersScreen} />
        <Stack.Screen name="Order" component={OrderScreen} />
        <Stack.Screen name="Timer" component={TimerScreen} />
        <Stack.Screen name="Scores" component={ScoresScreen} />
        <Stack.Screen name="Park" component={MapScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
