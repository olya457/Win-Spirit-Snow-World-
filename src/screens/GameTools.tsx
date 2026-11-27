import React, { useEffect, useState } from 'react';
import {
  Alert,
  AppState,
  Text,
  TextInput,
  View,
  Vibration,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Trash2 } from 'lucide-react-native';
import { Button, Counter, Empty, IconButton, Screen } from '../components/ui';
import { PulseHalo, MotionView } from '../components/Motion';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { findItem } from '../data/catalog';
import { Props } from '../navigation/types';
import { colors, styles as s } from '../theme';
import { useApp } from '../store/AppStore';
import { reference } from '../utils/booking';
export function TimerScreen({ route, navigation }: Props<'Timer'>) {
  const { id } = route.params;
  const layout = useResponsiveLayout();
  const item = findItem(id);
  const { state, update } = useApp();
  const duration = parseInt(item.duration!, 10) * 60;
  const timer = state.timers[id] || { remaining: duration, deadline: null };
  const [now, setNow] = useState(Date.now());
  const remaining = timer.deadline
    ? Math.max(0, Math.ceil((timer.deadline - now) / 1000))
    : timer.remaining;
  const running = timer.deadline !== null;
  const focused = useIsFocused();
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    const refresh = () => setNow(Date.now());
    const sync = (status: string) => {
      if (interval) {
        clearInterval(interval);
      }
      refresh();
      if (status === 'active' && running && focused) {
        interval = setInterval(refresh, 1000);
      }
    };
    sync(AppState.currentState);
    const listener = AppState.addEventListener('change', sync);
    return () => {
      if (interval) {
        clearInterval(interval);
      }
      listener.remove();
    };
  }, [running, focused]);
  useEffect(() => {
    if (timer.deadline && remaining === 0) {
      Vibration.vibrate(350);
      update(value => ({
        ...value,
        timers: { ...value.timers, [id]: { remaining: 0, deadline: null } },
      })).catch(() => {});
    }
  }, [id, remaining, timer.deadline, update]);
  const save = (seconds: number, deadline: number | null) => {
    update(value => ({
      ...value,
      timers: { ...value.timers, [id]: { remaining: seconds, deadline } },
    })).catch(() => {});
  };
  return (
    <Screen
      title="Game Timer"
      subtitle={item.name}
      onBack={() => navigation.goBack()}
    >
      <View style={{ alignItems: 'center', paddingVertical: 35 }}>
        <View
          style={{
            width: Math.min(
              layout.readingWidth - 2 * layout.gutter,
              layout.expanded ? 330 : 260,
            ),
            height: Math.min(
              layout.readingWidth - 2 * layout.gutter,
              layout.expanded ? 330 : 260,
            ),
            maxWidth: '100%',
            borderRadius: 150,
            borderWidth: 7,
            borderColor: running ? '#283962' : '#101831',
            backgroundColor: '#0c1128',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
          }}
        >
          <PulseHalo active={running} />
          <Text
            accessibilityLiveRegion="polite"
            style={{
              color: colors.blue,
              fontSize: 56,
              fontWeight: '700',
              fontVariant: ['tabular-nums'],
            }}
          >
            {String(Math.floor(remaining / 60)).padStart(2, '0')}:
            {String(remaining % 60).padStart(2, '0')}
          </Text>
          <Text style={s.label}>
            {remaining === 0
              ? 'Time is up'
              : running
              ? 'Game in progress'
              : 'Ready'}
          </Text>
        </View>
      </View>
      <Button
        title={
          running ? 'Pause' : remaining === 0 ? 'Play Again' : 'Start Timer'
        }
        onPress={() => {
          const seconds = remaining || duration;
          setNow(Date.now());
          save(
            running ? remaining : seconds,
            running ? null : Date.now() + seconds * 1000,
          );
        }}
      />
      <Button secondary title="Reset" onPress={() => save(duration, null)} />
      <Button
        secondary
        title="Open score counter　→"
        onPress={() => navigation.navigate('Scores', { id })}
      />
    </Screen>
  );
}
export function ScoresScreen({ route, navigation }: Props<'Scores'>) {
  const { id } = route.params;
  const { state, update } = useApp();
  const players = state.players[id] || [];
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const savePlayers = (fn: (value: typeof players) => typeof players) => {
    update(value => ({
      ...value,
      players: { ...value.players, [id]: fn(value.players[id] || []) },
    })).catch(() => {});
  };
  const add = () => {
    if (!name.trim()) {
      setMessage('Enter a player or team name.');
      return;
    }
    if (
      players.some(
        player => player.name.toLowerCase() === name.trim().toLowerCase(),
      )
    ) {
      setMessage('This name is already on the scoreboard.');
      return;
    }
    savePlayers(value => [
      ...value,
      { id: reference('P'), name: name.trim(), score: 0 },
    ]);
    setName('');
    setMessage('');
  };
  return (
    <Screen
      title="Score Counter"
      subtitle="Your players, your points. Saved locally."
      onBack={() => navigation.goBack()}
    >
      {players.length === 0 && (
        <Empty
          title="Add your players"
          text="Enter a player or team name to start keeping score."
        />
      )}
      {players.map((player, i) => (
        <MotionView
          key={player.id}
          delay={Math.min(i, 4) * 40}
          style={[s.card, { gap: 14 }]}
        >
          <View style={s.between}>
            <Text style={[s.text, { flex: 1, fontWeight: '700' }]}>
              {i + 1}. {player.name}
            </Text>
            <IconButton
              label={`Remove ${player.name}`}
              onPress={() =>
                Alert.alert('Remove player?', player.name, [
                  { text: 'Keep', style: 'cancel' },
                  {
                    text: 'Remove',
                    style: 'destructive',
                    onPress: () =>
                      savePlayers(value =>
                        value.filter(p => p.id !== player.id),
                      ),
                  },
                ])
              }
            >
              <Trash2 size={18} color={colors.muted} />
            </IconButton>
          </View>
          <View style={s.between}>
            <Text style={s.muted}>Total points</Text>
            <Counter
              min={0}
              max={9999}
              value={player.score}
              onChange={score =>
                savePlayers(value =>
                  value.map(p => (p.id === player.id ? { ...p, score } : p)),
                )
              }
            />
          </View>
        </MotionView>
      ))}
      <TextInput
        style={s.input}
        accessibilityLabel="Player or team name"
        placeholder="Player or team name"
        placeholderTextColor={colors.muted}
        value={name}
        onChangeText={setName}
        maxLength={32}
        returnKeyType="done"
        onSubmitEditing={add}
      />
      {message !== '' && <Text style={{ color: colors.pink }}>{message}</Text>}
      <Button
        secondary
        title="+ Add Player"
        disabled={players.length >= 20}
        onPress={add}
      />
      <Button title="Done" onPress={() => navigation.goBack()} />
      {players.length > 0 && (
        <Button
          secondary
          title="Reset all scores"
          onPress={() =>
            Alert.alert(
              'Reset scores?',
              'All players will return to zero points.',
              [
                { text: 'Keep scores', style: 'cancel' },
                {
                  text: 'Reset',
                  onPress: () =>
                    savePlayers(value => value.map(p => ({ ...p, score: 0 }))),
                },
              ],
            )
          }
        />
      )}
    </Screen>
  );
}
