import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

/**
 * JS-thread FPS via rAF. Shown in __DEV__ so we can screenshot
 * DevTools-style evidence without Flipper. Not shipped as product UI.
 */
export function FpsHud() {
  const [fps, setFps] = useState(0);

  useEffect(() => {
    let frames = 0;
    let windowStart = Date.now();
    let frameId = 0;

    const tick = () => {
      frames += 1;
      const now = Date.now();
      if (now - windowStart >= 1000) {
        setFps(frames);
        frames = 0;
        windowStart = now;
      }
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  if (!__DEV__) {
    return null;
  }

  return (
    <View style={styles.hud} pointerEvents="none">
      <Text style={styles.label}>{fps} FPS</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hud: {
    position: 'absolute',
    right: 12,
    bottom: 24,
    backgroundColor: 'rgba(15, 122, 98, 0.92)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    zIndex: 50,
  },
  label: {
    color: '#F4FFF9',
    fontSize: 13,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
});
