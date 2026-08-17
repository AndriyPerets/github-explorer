import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { getErrorMessage } from '@/api/client';
import { ErrorView } from '@/components/ErrorView';
import { useRepoDetail } from '@/hooks/useRepoDetail';
import { formatAbsoluteCount, formatDate } from '@/lib/format';
import { languageColor } from '@/lib/languageColor';
import { radius, spacing, useAppTheme, type Colors } from '@/theme';

type Params = {
  owner?: string | string[];
  name?: string | string[];
};

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? '';
  }
  return value ?? '';
}

export function RepoDetailScreen() {
  const params = useLocalSearchParams<Params>();
  const owner = first(params.owner);
  const name = first(params.name);
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { data, isPending, isError, error, refetch, isRefetching } = useRepoDetail(
    owner,
    name,
  );

  if (isPending) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (isError || !data) {
    return (
      <View style={styles.centered}>
        <ErrorView
          title="Could not load repository"
          message={getErrorMessage(error)}
          onAction={() => {
            void refetch();
          }}
          loading={isRefetching}
        />
      </View>
    );
  }

  const license = data.license?.spdx_id;
  const topics = data.topics ?? [];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      accessibilityRole="scrollbar"
    >
      <View style={styles.ownerRow}>
        <Image
          source={{ uri: data.owner.avatar_url }}
          style={styles.avatar}
          cachePolicy="memory-disk"
          transition={120}
        />
        <View style={styles.ownerMeta}>
          <Text style={styles.owner}>{data.owner.login}</Text>
          <Text style={styles.ownerType}>{data.owner.type ?? 'Owner'}</Text>
        </View>
      </View>

      <Text style={styles.title}>{data.full_name}</Text>
      <Text style={styles.description}>
        {data.description ?? 'No description provided.'}
      </Text>

      <View style={styles.stats}>
        <Stat label="Stars" value={formatAbsoluteCount(data.stargazers_count)} />
        <Stat label="Forks" value={formatAbsoluteCount(data.forks_count)} />
        <Stat label="Watchers" value={formatAbsoluteCount(data.watchers_count)} />
        <Stat label="Issues" value={formatAbsoluteCount(data.open_issues_count)} />
      </View>

      <View style={styles.facts}>
        {data.language ? (
          <Fact
            label="Language"
            value={data.language}
            swatch={languageColor(data.language)}
          />
        ) : null}
        {license && license !== 'NOASSERTION' ? (
          <Fact label="License" value={license} />
        ) : null}
        {data.subscribers_count !== undefined ? (
          <Fact label="Subscribers" value={formatAbsoluteCount(data.subscribers_count)} />
        ) : null}
        <Fact label="Created" value={formatDate(data.created_at)} />
        <Fact label="Updated" value={formatDate(data.updated_at)} />
      </View>

      {topics.length > 0 ? (
        <View style={styles.topics}>
          {topics.map((topic) => (
            <View key={topic} style={styles.topic}>
              <Text style={styles.topicLabel}>{topic}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <Pressable
        onPress={() => {
          void Linking.openURL(data.html_url);
        }}
        style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
        accessibilityRole="link"
        accessibilityLabel="Open repository on GitHub"
      >
        <Text style={styles.primaryLabel}>Open on GitHub</Text>
      </Pressable>

      <Pressable
        onPress={() => {
          void Share.share({
            message: `${data.full_name}\n${data.html_url}`,
            url: data.html_url,
            title: data.full_name,
          });
        }}
        style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Share repository"
      >
        <Text style={styles.secondaryLabel}>Share</Text>
      </Pressable>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={{ flex: 1, minWidth: '40%', gap: 2 }}>
      <Text style={{ fontSize: 20, fontWeight: '800', color: colors.text }}>{value}</Text>
      <Text style={{ fontSize: 13, color: colors.muted }}>{label}</Text>
    </View>
  );
}

function Fact({
  label,
  value,
  swatch,
}: {
  label: string;
  value: string;
  swatch?: string;
}) {
  const { colors } = useAppTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.border,
      }}
    >
      <Text style={{ fontSize: 15, color: colors.muted }}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {swatch ? (
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: swatch,
            }}
          />
        ) : null}
        <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text }}>
          {value}
        </Text>
      </View>
    </View>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    content: {
      padding: spacing.lg,
      paddingBottom: spacing.xxl,
      gap: spacing.md,
    },
    centered: {
      flex: 1,
      backgroundColor: colors.bg,
      justifyContent: 'center',
    },
    ownerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    avatar: {
      width: 56,
      height: 56,
      borderRadius: radius.md,
      backgroundColor: colors.surfaceAlt,
    },
    ownerMeta: {
      gap: 2,
    },
    owner: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    ownerType: {
      fontSize: 13,
      color: colors.muted,
    },
    title: {
      fontSize: 28,
      fontWeight: '800',
      color: colors.text,
      letterSpacing: -0.4,
    },
    description: {
      fontSize: 16,
      lineHeight: 24,
      color: colors.muted,
    },
    stats: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.lg,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: colors.border,
    },
    facts: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.lg,
      borderWidth: 1,
      borderColor: colors.border,
    },
    topics: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    topic: {
      backgroundColor: colors.accentMuted,
      borderRadius: radius.pill,
      paddingHorizontal: spacing.md,
      paddingVertical: 6,
    },
    topicLabel: {
      color: colors.accent,
      fontWeight: '600',
      fontSize: 13,
    },
    primaryButton: {
      marginTop: spacing.sm,
      backgroundColor: colors.accent,
      borderRadius: radius.md,
      paddingVertical: 14,
      alignItems: 'center',
    },
    primaryLabel: {
      color: colors.onAccent,
      fontSize: 16,
      fontWeight: '700',
    },
    secondaryButton: {
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      paddingVertical: 14,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    secondaryLabel: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '700',
    },
    pressed: {
      opacity: 0.75,
    },
  });
}
