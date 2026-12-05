import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '@/theme/useAppTheme';
import { useI18n } from '@/i18n/translations';
import { useSchoolStore } from '@/store/useSchoolStore';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import { RADII, SPACING } from '@/theme/tokens';
import { SchoolCard } from '@/components/SchoolCard';
import { EmptyState } from '@/components/EmptyState';
import { CompareReplaceModal } from '@/components/CompareReplaceModal';
import type { School } from '@/types/school';

export default function FavoritesScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { t } = useI18n();

  const schoolById = useSchoolStore((s) => s.schoolById);
  const favoriteIds = usePreferencesStore((s) => s.favoriteIds);
  const compareIds = usePreferencesStore((s) => s.compareIds);
  const toggleFavorite = usePreferencesStore((s) => s.toggleFavorite);
  const clearFavorites = usePreferencesStore((s) => s.clearFavorites);
  const toggleCompare = usePreferencesStore((s) => s.toggleCompare);
  const replaceCompareSlot = usePreferencesStore((s) => s.replaceCompareSlot);

  const [query, setQuery] = useState('');
  const [pendingCompareId, setPendingCompareId] = useState<string | null>(null);

  const compareSet = useMemo(() => new Set(compareIds), [compareIds]);

  const savedSchools = useMemo(() => {
    const resolved = favoriteIds
      .map((id) => schoolById[id])
      .filter((s): s is School => Boolean(s));
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return resolved;
    return resolved.filter((s) => s.searchIndex.includes(trimmed));
  }, [favoriteIds, schoolById, query]);

  const existingCompareSchools = useMemo(
    () => compareIds.map((id) => schoolById[id]).filter((s): s is School => Boolean(s)),
    [compareIds, schoolById]
  );

  const handleClearAll = () => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(t.favorites.clearAllDesc)) {
        clearFavorites();
      }
      return;
    }
    Alert.alert(t.favorites.clearAllTitle, t.favorites.clearAllDesc, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.favorites.clearAllAction,
        style: 'destructive',
        onPress: clearFavorites,
      },
    ]);
  };

  const handleOpenDetail = useCallback(
    (school: School) => {
      router.push({ pathname: '/school/[id]', params: { id: school.id } });
    },
    [router]
  );

  const handleToggleFavorite = useCallback(
    (school: School) => {
      toggleFavorite(school.id);
    },
    [toggleFavorite]
  );

  const handleToggleCompare = useCallback(
    (school: School) => {
      const result = toggleCompare(school.id);
      if (result === 'full') {
        setPendingCompareId(school.id);
      }
    },
    [toggleCompare]
  );

  const renderItem = useCallback(
    ({ item }: { item: School }) => (
      <SchoolCard
        school={item}
        isFavorite
        isCompared={compareSet.has(item.id)}
        onPress={handleOpenDetail}
        onToggleFavorite={handleToggleFavorite}
        onToggleCompare={handleToggleCompare}
      />
    ),
    [compareSet, handleOpenDetail, handleToggleFavorite, handleToggleCompare]
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>{t.favorites.title}</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {t.common.schoolsCount(favoriteIds.length)}
          </Text>
        </View>
        {favoriteIds.length > 0 ? (
          <TouchableOpacity onPress={handleClearAll} hitSlop={8}>
            <Text style={[styles.clearBtn, { color: colors.danger }]}>
              {t.favorites.clearAllAction}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {favoriteIds.length >= 3 ? (
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search" size={17} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t.favorites.searchPlaceholder}
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.text }]}
          />
          {query.length > 0 ? (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={17} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}

      <FlatList
        data={savedSchools}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={
          savedSchools.length === 0 ? styles.emptyContent : styles.listContent
        }
        ListEmptyComponent={
          <EmptyState
            icon="heart-outline"
            title={
              favoriteIds.length === 0
                ? t.favorites.emptyTitle
                : t.explore.noResultsTitle
            }
            description={
              favoriteIds.length === 0
                ? t.favorites.emptyDesc
                : t.explore.noResultsDesc
            }
            actionLabel={
              favoriteIds.length === 0 ? t.favorites.browseSchools : t.common.clear
            }
            onAction={() => {
              if (favoriteIds.length === 0) {
                router.navigate('/');
              } else {
                setQuery('');
              }
            }}
          />
        }
      />

      <CompareReplaceModal
        visible={pendingCompareId !== null}
        existingSchools={existingCompareSchools}
        onReplace={(slot) => {
          if (pendingCompareId) {
            replaceCompareSlot(slot, pendingCompareId);
          }
          setPendingCompareId(null);
        }}
        onClose={() => setPendingCompareId(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  clearBtn: {
    fontSize: 13,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
    height: 42,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  listContent: {
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xxl,
  },
  emptyContent: {
    flexGrow: 1,
  },
});
