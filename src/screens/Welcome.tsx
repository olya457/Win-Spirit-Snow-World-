import React, { useEffect, useState } from 'react';
import {
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { WebView } from 'react-native-webview';
import { artwork } from '../data/catalog';
import { Button } from '../components/ui';
import { colors, styles as s } from '../theme';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { MotionView, WinterAtmosphere } from '../components/Motion';
import { useApp } from '../store/AppStore';
const snowHtml = `<!doctype html><html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:transparent;overflow:hidden;height:100%}.snow{position:absolute;top:-20px;color:#d9efff;animation:fall 4s linear infinite;font-size:14px}@keyframes fall{to{transform:translate(35px,100vh);opacity:0}}.bar{position:absolute;bottom:5%;left:30%;width:40%;height:4px;background:#292c45;border-radius:4px;overflow:hidden}.fill{height:100%;background:linear-gradient(90deg,#258fff,#ba43ee);animation:load 4s linear forwards}@keyframes load{from{width:0}to{width:100%}}@media(prefers-reduced-motion:reduce){.snow{display:none}.fill{animation:none;width:100%}}</style><body><div class="bar"><div class="fill"></div></div><script>for(let i=0;i<32;i++){const el=document.createElement('span');el.className='snow';el.textContent='✦';el.style.left=(i*37%100)+'%';el.style.animationDelay=(-(i%8)/2)+'s';el.style.opacity='.5';document.body.appendChild(el)}setTimeout(()=>window.ReactNativeWebView.postMessage('finished'),4000)</script></body></html>`;
export function Splash({ onComplete }: { onComplete: () => void }) {
  const [failed, setFailed] = useState(false);
  const layout = useResponsiveLayout();
  const { width, height } = layout;
  const logoSize = Math.min(
    width - 32,
    height * 0.44,
    layout.expanded ? 320 : 380,
  );
  useEffect(() => {
    if (failed) {
      const id = setTimeout(onComplete, 4000);
      return () => clearTimeout(id);
    }
  }, [failed, onComplete]);
  return (
    <View style={s.screen}>
      <ImageBackground source={artwork.entrance} style={{ flex: 1 }}>
        <LinearGradient
          colors={['#080b1d44', '#080b1d44', colors.bg]}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={[
            w.splashContent,
            {
              flexDirection: layout.expanded ? 'row' : 'column',
              justifyContent: layout.expanded ? 'center' : 'flex-start',
              paddingTop: layout.expanded ? 0 : height * 0.18,
              gap: layout.expanded ? 40 : height * 0.08,
            },
          ]}
        >
          <MotionView>
            <Image
              source={artwork.logo}
              style={{ width: logoSize, height: logoSize, borderRadius: 35 }}
            />
          </MotionView>
          <MotionView
            delay={180}
            style={{ gap: 12, maxWidth: layout.expanded ? 260 : undefined }}
          >
            <Text
              style={[
                s.title,
                { textAlign: 'center', fontSize: layout.compact ? 28 : 32 },
              ]}
            >
              Win Spirit
            </Text>
            <Text style={[s.text, { textAlign: 'center', fontSize: 18 }]}>
              Snow World
            </Text>
          </MotionView>
        </View>
        <WebView
          originWhitelist={['*']}
          source={{ html: snowHtml }}
          style={{ backgroundColor: 'transparent' }}
          containerStyle={StyleSheet.absoluteFill}
          onMessage={event => {
            if (event.nativeEvent.data === 'finished') {
              onComplete();
            }
          }}
          onError={() => setFailed(true)}
          scrollEnabled={false}
          pointerEvents="none"
          javaScriptEnabled
        />
      </ImageBackground>
    </View>
  );
}
const slides = [
  {
    image: artwork.entrance,
    eyebrow: 'Welcome to North Pole',
    title: 'Your winter story starts here',
    text: 'Discover spectacular snow rides, magical attractions, and unforgettable outdoor experiences.',
  },
  {
    image: artwork.indoor,
    eyebrow: 'Book your snow adventures',
    title: 'Thrills are one tap away',
    text: 'Choose your attraction and time, then save your QR ticket—no personal information needed.',
  },
  {
    image: artwork.outdoor,
    eyebrow: 'Explore winter fun',
    title: 'The whole park in your pocket',
    text: 'Find activities, explore the park, play snow games, and plan something warm.',
  },
];
export function Onboarding() {
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const { update } = useApp();
  const layout = useResponsiveLayout();
  const slide = slides[index];
  const imageHeight = layout.expanded
    ? layout.height
    : Math.max(
        200,
        Math.min(480, layout.height * (layout.compact ? 0.42 : 0.52)),
      );
  const finish = async () => {
    setBusy(true);
    try {
      await update(value => ({ ...value, onboarded: true }));
    } catch {
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={s.screen}>
      <WinterAtmosphere />
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View
          style={{
            minHeight: layout.height,
            flexDirection: layout.expanded ? 'row' : 'column',
          }}
        >
          <MotionView
            replayKey={index}
            lift={0}
            style={{ width: layout.expanded ? '52%' : '100%' }}
          >
            <ImageBackground
              source={slide.image}
              style={{ height: imageHeight }}
            >
              <LinearGradient
                colors={['transparent', 'transparent', colors.bg]}
                style={StyleSheet.absoluteFill}
              />
              <SafeAreaView edges={['top', 'left', 'right']} style={w.top}>
                <Text style={w.brand}>✦ NORTH POLE</Text>
                <Button
                  title="Skip"
                  secondary
                  onPress={finish}
                  disabled={busy}
                />
              </SafeAreaView>
            </ImageBackground>
          </MotionView>
          <MotionView replayKey={index} delay={80} style={{ flex: 1 }}>
            <SafeAreaView
              edges={layout.expanded ? ['top', 'right', 'bottom'] : ['bottom']}
              style={{ flex: 1 }}
            >
              <View
                style={[
                  w.intro,
                  {
                    gap: layout.compact ? 12 : 18,
                    padding: layout.compact ? 20 : 28,
                  },
                ]}
              >
                <Text style={[s.label, { textAlign: 'center' }]}>
                  {slide.eyebrow}
                </Text>
                <Text
                  style={[
                    s.title,
                    { textAlign: 'center', fontSize: layout.compact ? 26 : 30 },
                  ]}
                >
                  {slide.title}
                </Text>
                <Text style={[s.muted, { textAlign: 'center', fontSize: 14 }]}>
                  {slide.text}
                </Text>
                <View
                  style={[
                    s.row,
                    { justifyContent: 'center', marginVertical: 4 },
                  ]}
                >
                  {slides.map((_, i) => (
                    <View
                      key={i}
                      style={{
                        height: 6,
                        width: i === index ? 25 : 6,
                        borderRadius: 8,
                        backgroundColor: i === index ? '#8763ff' : '#363e5c',
                      }}
                    />
                  ))}
                </View>
                <Button
                  title={index === 2 ? 'Get Started　→' : 'Continue　→'}
                  disabled={busy}
                  onPress={() => (index < 2 ? setIndex(index + 1) : finish())}
                />
                <Text style={w.credit}>Organized by Win Spirit Snow World</Text>
              </View>
            </SafeAreaView>
          </MotionView>
        </View>
      </ScrollView>
    </View>
  );
}
const w = StyleSheet.create({
  splashContent: { flex: 1, alignItems: 'center', paddingHorizontal: 16 },
  top: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: 20,
    gap: 10,
  },
  brand: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: 2,
  },
  intro: { flex: 1, justifyContent: 'center' },
  credit: { fontSize: 10, color: '#69748f', textAlign: 'center' },
});
