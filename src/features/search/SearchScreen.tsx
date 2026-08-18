import * as Haptics from 'expo-haptics';
import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getErrorMessage } from '@/api/client';
import type { Repository } from '@/api/schemas';
import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { FpsHud } from '@/components/FpsHud';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useSearchRepos } from '@/hooks/useSearchRepos';
import { formatAbsoluteCount } from '@/lib/format';
import { radius, spacing, useAppTheme, type Colors } from '@/theme';
import { RepoListItem } from './RepoListItem';

const SUGGESTIONS = ['react-native', 'expo', 'typescript', 'fintech'] as const;
const SEARCH_DEBOUNCE_MS = 400;

function keyExtractor(item: Repository): string {
  return String(item.id);
}

function renderItem({ item }: ListRenderItemInfo<Repository>) {
  return <RepoListItem repo={item} />;
}

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? '';
  }
  return value ?? '';
}

export function SearchScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { q } = useLocalSearchParams<{ q?: string | string[] }>();
  const [query, setQuery] = useState(() => firstParam(q));
  const debouncedQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    const fromLink = firstParam(q);
    if (fromLink.length > 0) {
      setQuery(fromLink);
    }
  }, [q]);

  const {
    items,
    totalCount,
    enabled,
    isPending,
    isFetching,
    isFetchingNextPage,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
  } = useSearchRepos(debouncedQuery);

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const onSuggestion = useCallback((value: string) => {
    void Haptics.selectionAsync();
    setQuery(value);
  }, []);

  const listEmpty = useMemo(() => {
    if (!enabled) {
      return (
        <EmptyState
          title="Search GitHub"
          message="Type a keyword to explore public repositories. Try one of the suggestions above."
        />
      );
    }
    if (isPending) {
      return (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} />
          <Text style={styles.loadingText}>Searching…</Text>
        </View>
      );
    }
    if (isError) {
      return (
        <ErrorView
          title="Search failed"
          message={getErrorMessage(error)}
          onAction={() => {
            void refetch();
          }}
        />
      );
    }
    return (
      <EmptyState
        title="No repositories"
        message={`Nothing matched “${debouncedQuery.trim()}”. Try a shorter or different keyword.`}
      />
    );
  }, [
    colors.accent,
    debouncedQuery,
    enabled,
    error,
    isError,
    isPending,
    refetch,
    styles.loading,
    styles.loadingText,
  ]);

  const listHeader = enabled && items.length > 0 ? (
    <Text style={styles.count}>
      {formatAbsoluteCount(totalCount)} repositories
    </Text>
  ) : null;

  const listFooter =
    isFetchingNextPage ? (
      <View style={styles.footer}>
        <ActivityIndicator color={colors.accent} />
      </View>
    ) : null;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Explore</Text>
        <Text style={styles.subtitle}>Public GitHub repositories</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search repos, e.g. react-native"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
          style={styles.input}
          accessibilityRole="search"
          accessibilityLabel="Search repositories"
        />
        <View style={styles.chips}>
          {SUGGESTIONS.map((suggestion) => {
            const active = query.trim().toLowerCase() === suggestion;
            return (
              <Pressable
                key={suggestion}
                onPress={() => onSuggestion(suggestion)}
                style={[
                  styles.chip,
                  active && { backgroundColor: colors.accent },
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.chipLabel, active && { color: colors.onAccent }]}>
                  {suggestion}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlashList
        style={styles.list}
        data={items}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        ListFooterComponent={listFooter}
        ItemSeparatorComponent={Separator}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        refreshing={isFetching && !isPending && !isFetchingNextPage}
        onRefresh={() => {
          if (enabled) {
            void refetch();
          }
        }}
        contentContainerStyle={styles.listContent}
      />
      <FpsHud />
    </View>
  );
}

function Separator() {
  const { colors } = useAppTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />;
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    header: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.md,
      gap: spacing.sm,
    },
    title: {
      fontSize: 32,
      fontWeight: '800',
      color: colors.text,
      letterSpacing: -0.6,
    },
    subtitle: {
      fontSize: 15,
      color: colors.muted,
      marginTop: -4,
    },
    input: {
      marginTop: spacing.sm,
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: 12,
      fontSize: 16,
      color: colors.text,
    },
    chips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    chip: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: radius.pill,
      paddingHorizontal: spacing.md,
      paddingVertical: 6,
    },
    chipLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.text,
    },
    count: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
      paddingBottom: spacing.sm,
      fontSize: 13,
      fontWeight: '600',
      color: colors.muted,
      backgroundColor: colors.bg,
    },
    list: {
      flex: 1,
    },
    listContent: {
      backgroundColor: colors.surface,
      paddingBottom: spacing.xxl,
      flexGrow: 1,
    },
    loading: {
      alignItems: 'center',
      paddingVertical: spacing.xxl,
      gap: spacing.md,
    },
    loadingText: {
      color: colors.muted,
      fontSize: 14,
    },
    footer: {
      paddingVertical: spacing.lg,
    },
  });
}
