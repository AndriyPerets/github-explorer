import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Repository } from '@/api/schemas';
import { formatCount, formatRelativeTime } from '@/lib/format';
import { languageColor } from '@/lib/languageColor';
import { radius, spacing, useAppTheme } from '@/theme';

type Props = {
  repo: Repository;
};

function RepoListItemComponent({ repo }: Props) {
  const router = useRouter();
  const { colors } = useAppTheme();

  const onPress = useCallback(() => {
    router.push({
      pathname: '/repo/[owner]/[name]',
      params: { owner: repo.owner.login, name: repo.name },
    });
  }, [repo.name, repo.owner.login, router]);

  const accessibilityLabel = `${repo.full_name}, ${formatCount(repo.stargazers_count)} stars${
    repo.language ? `, ${repo.language}` : ''
  }`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? colors.surfaceAlt : colors.surface },
      ]}
    >
      <Image
        source={{ uri: repo.owner.avatar_url }}
        style={[styles.avatar, { backgroundColor: colors.surfaceAlt }]}
        recyclingKey={String(repo.id)}
        cachePolicy="memory-disk"
        transition={120}
        accessibilityIgnoresInvertColors
      />
      <View style={styles.body}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {repo.full_name}
        </Text>
        {repo.description ? (
          <Text style={[styles.description, { color: colors.muted }]} numberOfLines={2}>
            {repo.description}
          </Text>
        ) : null}
        <View style={styles.meta}>
          <Text style={[styles.star, { color: colors.star }]}>
            ★ {formatCount(repo.stargazers_count)}
          </Text>
          {repo.language ? (
            <View style={styles.lang}>
              <View
                style={[styles.dot, { backgroundColor: languageColor(repo.language) }]}
              />
              <Text style={[styles.metaText, { color: colors.muted }]}>
                {repo.language}
              </Text>
            </View>
          ) : null}
          <Text style={[styles.metaText, { color: colors.muted }]}>
            Updated {formatRelativeTime(repo.updated_at)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
  },
  body: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: 2,
  },
  star: {
    fontSize: 13,
    fontWeight: '600',
  },
  lang: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  metaText: {
    fontSize: 13,
  },
});

export const RepoListItem = memo(RepoListItemComponent);
RepoListItem.displayName = 'RepoListItem';
