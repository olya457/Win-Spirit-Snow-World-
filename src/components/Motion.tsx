import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  AccessibilityInfo,
  Animated,
  AppState,
  Easing,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  useWindowDimensions,
} from 'react-native';
import { NavigationContext } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { winterGradient } from '../theme';

const MotionContext = createContext({ reduced: true, active: true });
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [reduced, setReduced] = useState(true);
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduced)
      .catch(() => setReduced(true));
    const reduce = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduced,
    );
    const app = AppState.addEventListener('change', state =>
      setActive(state === 'active'),
    );
    return () => {
      reduce.remove();
      app.remove();
    };
  }, []);
  return (
    <MotionContext.Provider value={{ reduced, active }}>
      {children}
    </MotionContext.Provider>
  );
}
function useVisibleMotion() {
  const preferences = useContext(MotionContext);
  const navigation = useContext(NavigationContext);
  const [focused, setFocused] = useState(() => navigation?.isFocused() ?? true);
  useEffect(() => {
    if (!navigation) {
      return;
    }
    const focus = navigation.addListener('focus', () => setFocused(true));
    const blur = navigation.addListener('blur', () => setFocused(false));
    return () => {
      focus();
      blur();
    };
  }, [navigation]);
  return {
    enabled: !preferences.reduced && preferences.active && focused,
    focused,
    reduced: preferences.reduced,
  };
}
export function MotionView({
  children,
  style,
  delay = 0,
  replayKey = 0,
  lift = 16,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  delay?: number;
  replayKey?: string | number;
  lift?: number;
}) {
  const progress = useRef(new Animated.Value(1)).current;
  const { enabled, focused } = useVisibleMotion();
  useEffect(() => {
    if (!enabled) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 440,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
      isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [delay, enabled, focused, progress, replayKey]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [lift, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
export function usePressMotion() {
  const scale = useRef(new Animated.Value(1)).current;
  const { reduced } = useContext(MotionContext);
  useEffect(() => () => scale.stopAnimation(), [scale]);
  const animate = (value: number) => {
    if (reduced) {
      return;
    }
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: true,
      speed: 28,
      bounciness: 7,
    }).start();
  };
  return {
    scale,
    onPressIn: () => animate(0.965),
    onPressOut: () => animate(1),
  };
}
function SnowParticle({ index, height }: { index: number; height: number }) {
  const phase = useRef(new Animated.Value(0)).current;
  const { enabled } = useVisibleMotion();
  useEffect(() => {
    if (!enabled) {
      phase.setValue(0);
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(index * 750),
        Animated.timing(phase, {
          toValue: 1,
          duration: 11000 + index * 1400,
          easing: Easing.linear,
          useNativeDriver: true,
          isInteraction: false,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [enabled, index, phase]);
  if (!enabled) {
    return null;
  }
  return (
    <Animated.Text
      style={[
        m.snow,
        {
          left: `${12 + index * 19}%`,
          fontSize: index % 2 ? 11 : 15,
          opacity: phase.interpolate({
            inputRange: [0, 0.12, 0.85, 1],
            outputRange: [0, 0.24, 0.15, 0],
          }),
          transform: [
            {
              translateY: phase.interpolate({
                inputRange: [0, 1],
                outputRange: [-28, height + 30],
              }),
            },
            {
              translateX: phase.interpolate({
                inputRange: [0, 1],
                outputRange: [0, index % 2 ? 30 : -25],
              }),
            },
            {
              rotate: phase.interpolate({
                inputRange: [0, 1],
                outputRange: ['0deg', '120deg'],
              }),
            },
          ],
        },
      ]}
    >
      {index % 2 ? '✧' : '❄'}
    </Animated.Text>
  );
}
export function WinterAtmosphere() {
  const { height } = useWindowDimensions();
  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      <LinearGradient
        colors={winterGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {Array.from({ length: 5 }, (_, i) => (
        <SnowParticle key={i} index={i} height={height} />
      ))}
    </View>
  );
}
export function PulseHalo({ active }: { active: boolean }) {
  const phase = useRef(new Animated.Value(0)).current;
  const { enabled } = useVisibleMotion();
  useEffect(() => {
    if (!enabled || !active) {
      phase.setValue(0);
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(phase, {
          toValue: 1,
          duration: 1600,
          useNativeDriver: true,
          isInteraction: false,
        }),
        Animated.timing(phase, {
          toValue: 0,
          duration: 1600,
          useNativeDriver: true,
          isInteraction: false,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [active, enabled, phase]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        m.halo,
        {
          opacity: phase.interpolate({
            inputRange: [0, 1],
            outputRange: [0.2, 0.65],
          }),
          transform: [
            {
              scale: phase.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.06],
              }),
            },
          ],
        },
      ]}
    />
  );
}
export function ProgressGlow({ value }: { value: number }) {
  const progress = useRef(new Animated.Value(value)).current;
  const { reduced } = useContext(MotionContext);
  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: value,
      duration: reduced ? 0 : 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, reduced, value]);
  return (
    <View style={m.track}>
      <Animated.View
        style={{
          height: 3,
          width: progress.interpolate({
            inputRange: [0, 1],
            outputRange: ['0%', '100%'],
          }),
        }}
      >
        <LinearGradient
          colors={['#1676cf', '#58c9ee']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={m.progress}
        />
      </Animated.View>
    </View>
  );
}
export function AnimatedNumber({ value }: { value: number }) {
  return (
    <MotionView replayKey={value} lift={5}>
      <Text accessibilityLiveRegion="polite" style={m.number}>
        {value}
      </Text>
    </MotionView>
  );
}
const m = StyleSheet.create({
  snow: { position: 'absolute', top: 0, color: '#c7e8ff' },
  halo: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 200,
    borderWidth: 2,
    borderColor: '#7fbfff',
  },
  track: {
    height: 3,
    backgroundColor: '#242a47',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progress: { flex: 1 },
  number: {
    fontSize: 21,
    color: '#f4f5ff',
    minWidth: 25,
    textAlign: 'center',
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
