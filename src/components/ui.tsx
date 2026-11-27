import React from 'react';
import {
  Animated,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ArrowLeft, Search, Snowflake, Minus, Plus } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, styles as s } from '../theme';
import { artwork } from '../data/catalog';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import {
  MotionView,
  WinterAtmosphere,
  AnimatedNumber,
  usePressMotion,
} from './Motion';

export function Button({
  title,
  onPress,
  secondary = false,
  disabled = false,
  style,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const motion = usePressMotion();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled}
      onPress={onPress}
      onPressIn={motion.onPressIn}
      onPressOut={motion.onPressOut}
      style={({ pressed }) => [
        { opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
        style,
      ]}
    >
      <Animated.View style={{ transform: [{ scale: motion.scale }] }}>
        {secondary ? (
          <View style={u.secondary}>
            <Text style={u.buttonText}>{title}</Text>
          </View>
        ) : (
          <View style={u.button}>
            <LinearGradient
              colors={['#125ca8', '#167dab', '#258bad']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              pointerEvents="none"
              style={StyleSheet.absoluteFill}
            />
            <Text style={u.buttonText}>{title}</Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}
export function IconButton({
  children,
  onPress,
  label,
  active = false,
}: {
  children: React.ReactNode;
  onPress: () => void;
  label: string;
  active?: boolean;
}) {
  const motion = usePressMotion();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      onPressIn={motion.onPressIn}
      onPressOut={motion.onPressOut}
      style={[
        u.icon,
        active && { borderColor: colors.blue, backgroundColor: '#203058' },
      ]}
    >
      <Animated.View style={{ transform: [{ scale: motion.scale }] }}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
export function Header({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={u.header}>
      {onBack && (
        <IconButton label="Go back" onPress={onBack}>
          <ArrowLeft color={colors.text} size={20} />
        </IconButton>
      )}
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.title}>{title}</Text>
        {subtitle && <Text style={s.muted}>{subtitle}</Text>}
      </View>
      {right}
    </View>
  );
}
export function Screen({
  children,
  title,
  subtitle,
  onBack,
  right,
  footer,
  tabs = false,
  scroll = true,
  wide = false,
  animationKey = 0,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  footer?: React.ReactNode;
  tabs?: boolean;
  scroll?: boolean;
  wide?: boolean;
  animationKey?: string | number;
}) {
  const layout = useResponsiveLayout();
  const frameWidth = wide ? layout.frameWidth : layout.readingWidth;
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={s.screen}>
      <WinterAtmosphere />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {title && (
          <View
            style={{ width: '100%', maxWidth: frameWidth, alignSelf: 'center' }}
          >
            <Header
              title={title}
              subtitle={subtitle}
              onBack={onBack}
              right={right}
            />
          </View>
        )}
        <MotionView replayKey={animationKey} style={{ flex: 1 }}>
          {scroll ? (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[
                s.content,
                {
                  padding: layout.gutter,
                  width: '100%',
                  maxWidth: frameWidth,
                  alignSelf: 'center',
                },
                tabs && { paddingBottom: layout.sideNavigation ? 36 : 120 },
              ]}
            >
              {children}
            </ScrollView>
          ) : (
            <View
              style={{
                flex: 1,
                width: '100%',
                maxWidth: frameWidth,
                alignSelf: 'center',
              }}
            >
              {children}
            </View>
          )}
        </MotionView>
        {footer && (
          <SafeAreaView edges={['bottom']} style={u.footer}>
            <View style={{ width: '100%', maxWidth: 680, alignSelf: 'center' }}>
              {footer}
            </View>
          </SafeAreaView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <View style={[s.input, s.row]}>
      <Search size={18} color={colors.muted} />
      <TextInput
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChange}
        style={{ flex: 1, color: colors.text, padding: 0 }}
        clearButtonMode="while-editing"
      />
    </View>
  );
}
export function Chips({
  values,
  value,
  onChange,
}: {
  values: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
    >
      {values.map(v => (
        <Pressable
          key={v}
          accessibilityRole="button"
          accessibilityState={{ selected: v === value }}
          onPress={() => onChange(v)}
          style={[
            u.chip,
            v === value && {
              backgroundColor: '#263361',
              borderColor: '#5588d4',
            },
          ]}
        >
          <Text
            style={{
              color: v === value ? colors.text : colors.muted,
              fontSize: 12,
            }}
          >
            {v}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
export function Hero({
  title,
  subtitle,
  eyebrow,
  action,
  onPress,
}: {
  title: string;
  subtitle: string;
  eyebrow: string;
  action: string;
  onPress: () => void;
}) {
  const layout = useResponsiveLayout();
  return (
    <ImageBackground
      source={artwork.park}
      imageStyle={{ borderRadius: 24 }}
      style={[
        u.hero,
        { height: layout.compact ? 240 : layout.expanded ? 320 : 270 },
      ]}
    >
      <View style={u.heroShade}>
        <LinearGradient
          colors={['transparent', '#082c5822', '#082c58ef']}
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
        />
        <Text style={s.label}>{eyebrow}</Text>
        <Text style={[s.title, { fontSize: 25 }]}>{title}</Text>
        <Text style={s.text}>{subtitle}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          style={{ alignSelf: 'center', padding: 12 }}
        >
          <Text style={[s.text, { fontWeight: '700' }]}>
            {action}　<Text style={{ color: colors.blue }}>→</Text>
          </Text>
        </Pressable>
      </View>
    </ImageBackground>
  );
}
export function Empty({
  title,
  text,
  action,
  onPress,
}: {
  title: string;
  text: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={u.empty}>
      <Snowflake size={42} color={colors.blue} />
      <Text style={s.heading}>{title}</Text>
      <Text style={[s.muted, { textAlign: 'center' }]}>{text}</Text>
      {action && onPress && <Button title={action} onPress={onPress} />}
    </View>
  );
}
export function Counter({
  value,
  onChange,
  min = 1,
  max = 20,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <View style={s.row}>
      <IconButton
        label="Decrease"
        onPress={() => onChange(Math.max(min, value - 1))}
      >
        <Minus size={18} color={value === min ? colors.muted : colors.text} />
      </IconButton>
      <AnimatedNumber value={value} />
      <IconButton
        label="Increase"
        onPress={() => onChange(Math.min(max, value + 1))}
      >
        <Plus size={18} color={value === max ? colors.muted : colors.text} />
      </IconButton>
    </View>
  );
}
export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={[
        s.between,
        {
          paddingVertical: 12,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <Text style={s.muted}>{label}</Text>
      <Text
        style={[s.text, { flex: 1, textAlign: 'right', fontWeight: '600' }]}
      >
        {value}
      </Text>
    </View>
  );
}
const u = StyleSheet.create({
  button: {
    overflow: 'hidden',
    borderRadius: 16,
    minHeight: 50,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondary: {
    borderRadius: 14,
    minHeight: 46,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  buttonText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#1b2035',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  footer: {
    padding: 16,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  hero: {
    height: 270,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroShade: { flex: 1, justifyContent: 'flex-end', padding: 20, gap: 8 },
  empty: {
    paddingHorizontal: 12,
    paddingVertical: 70,
    alignItems: 'center',
    gap: 20,
  },
});
