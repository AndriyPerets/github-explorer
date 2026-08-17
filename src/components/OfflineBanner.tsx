import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing, useAppTheme } from '@/theme';

export function OfflineBanner() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: colors.surfaceAlt,
          borderBottomColor: colors.border,
          paddingTop: insets.top > 0 ? 0 : spacing.sm,
        },
      ]}
      accessibilityRole="text"
    >
      <Text style={[styles.text, { color: colors.text }]}>
        Offline — showing cached results when available
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});
