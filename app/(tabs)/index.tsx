import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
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
import {
  countActiveFilters,
  filterSchools,
  formatLevelShort,
} from '@/utils/schoolHelpers';
import { EMPTY_FILTERS, type School, type SchoolFilters } from '@/types/school';
import { SchoolCard } from '@/components/SchoolCard';
import { FilterSheet } from '@/components/FilterSheet';
import { EmptyState } from '@/components/EmptyState';
import { CompareReplaceModal } from '@/components/CompareReplaceModal';

export default function ExploreScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { lang, t, toggleLanguage } = useI18n();

  const schools = useSchoolStore((s) => s.schools);
  const schoolById = useSchoolStore((s) => s.schoolById);
  const facets = useSchoolStore((s) => s.facets);
  const loading = useSchoolStore((s) => s.loading);
  const refreshing = useSchoolStore((s) => s.refreshing);
  const error = useSchoolStore((s) => s.error);
  const fromCache = useSchoolStore((s) => s.fromCache);
  const fetchSchools = useSchoolStore((s) => s.fetchSchools);

  const favoriteIds = usePreferencesStore((s) => s.favoriteIds);
  const compareIds = usePreferencesStore((s) => s.compareIds);
  const toggleFavorite = usePreferencesStore((s) => s.toggleFavorite);
  const toggleCompare = usePreferencesStore((s) => s.toggleCompare);
  const replaceCompareSlot = usePreferencesStore((s) => s.replaceCompareSlot);

  const [filters, setFilters] = useState<SchoolFilters>(EMPTY_FILTERS);
  const [filterSheetVisible, setFilterSheetVisible] = useState(false);
  const [pendingCompareId, setPendingCompareId] = useState<string | null>(null);

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const compareSet = useMemo(() => new Set(compareIds), [compareIds]);

  const filteredSchools = useMemo(
    () => filterSchools(schools, filters),
    [schools, filters]
  );

  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  const existingCompareSchools = useMemo(
    () => compareIds.map((id) => schoolById[id]).filter((s): s is School => Boolean(s)),
    [compareIds, schoolById]
  );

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

  const handleReplaceCompare = useCallback(
    (slotIndex: 0 | 1) => {
      if (pendingCompareId) {
        replaceCompareSlot(slotIndex, pendingCompareId);
      }
      setPendingCompareId(null);
    },
    [pendingCompareId, replaceCompareSlot]
  );

  const renderItem = useCallback(
    ({ item }: { item: School }) => (
      <SchoolCard
        school={item}
        isFavorite={favoriteSet.has(item.id)}
        isCompared={compareSet.has(item.id)}
        onPress={handleOpenDetail}
        onToggleFavorite={handleToggleFavorite}
        onToggleCompare={handleToggleCompare}
      />
    ),
    [
      favoriteSet,
      compareSet,
      handleOpenDetail,
      handleToggleFavorite,
      handleToggleCompare,
    ]
  );

  const resetAllFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
  }, []);

  if (loading && schools.length === 0) {
    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.container, styles.center, { backgroundColor: colors.background }]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          {t.common.loadingSchools}
        </Text>
      </SafeAreaView>
    );
  }

  if (error && schools.length === 0) {
    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <EmptyState
          icon="cloud-offline-outline"
          title={t.common.loadErrorTitle}
          description={t.common.loadErrorDesc}
          actionLabel={t.common.retry}
          onAction={() => void fetchSchools(true)}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleGroup}>
          <View style={[styles.brandIcon, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="school" size={20} color={colors.primary} />
          </View>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>{t.appName}</Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              {t.appSubtitle}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.75}
          onPress={toggleLanguage}
          style={[
            styles.langToggle,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="language-outline" size={15} color={colors.primary} />
          <Text style={[styles.langToggleText, { color: colors.text }]}>
            {lang === 'EN' ? '中文' : 'EN'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search + Filter Button */}
      <View style={styles.searchRow}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            value={filters.query}
            onChangeText={(query) => setFilters((prev) => ({ ...prev, query }))}
            placeholder={t.explore.searchPlaceholder}
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.text }]}
            returnKeyType="search"
            autoCorrect={false}
          />
          {filters.query.length > 0 ? (
            <TouchableOpacity
              onPress={() => setFilters((prev) => ({ ...prev, query: '' }))}
              hitSlop={8}
            >
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setFilterSheetVisible(true)}
          style={[
            styles.filterBtn,
            {
              backgroundColor: activeFilterCount > 0 ? colors.primary : colors.surface,
              borderColor: activeFilterCount > 0 ? colors.primary : colors.border,
            },
          ]}
        >
          <Ionicons
            name="options-outline"
            size={18}
            color={activeFilterCount > 0 ? colors.primaryText : colors.text}
          />
          {activeFilterCount > 0 ? (
            <View style={[styles.filterCountDot, { backgroundColor: colors.surface }]}>
              <Text style={[styles.filterCountText, { color: colors.primary }]}>
                {activeFilterCount}
              </Text>
            </View>
          ) : null}
        </TouchableOpacity>
      </View>

      {/* Quick Level Chips */}
      <View style={styles.quickFilterWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickFilterContent}
        >
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setFilters((prev) => ({ ...prev, level: null }))}
            style={[
              styles.levelChip,
              {
                backgroundColor: filters.level === null ? colors.primary : colors.surface,
                borderColor: filters.level === null ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.levelChipText,
                {
                  color:
                    filters.level === null ? colors.primaryText : colors.textSecondary,
                },
              ]}
            >
              {t.common.all}
            </Text>
          </TouchableOpacity>

          {facets.levels.map((lv) => {
            const active = filters.level === lv.value;
            return (
              <TouchableOpacity
                key={lv.value}
                activeOpacity={0.75}
                onPress={() =>
                  setFilters((prev) => ({
                    ...prev,
                    level: active ? null : lv.value,
                  }))
                }
                style={[
                  styles.levelChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.levelChipText,
                    { color: active ? colors.primaryText : colors.textSecondary },
                  ]}
                >
                  {formatLevelShort(lv.value, lang)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Results meta bar */}
      <View style={styles.metaBar}>
        <Text style={[styles.resultCount, { color: colors.textMuted }]}>
          {t.common.resultsCount(filteredSchools.length, schools.length)}
        </Text>
        <View style={styles.metaBarRight}>
          {fromCache ? (
            <View style={[styles.cacheBadge, { backgroundColor: colors.warningSoft }]}>
              <Ionicons name="cloud-done-outline" size={12} color={colors.warning} />
              <Text style={[styles.cacheBadgeText, { color: colors.warning }]}>
                {lang === 'EN' ? 'Cached' : '快取'}
              </Text>
            </View>
          ) : null}
          {activeFilterCount > 0 || filters.query.length > 0 ? (
            <TouchableOpacity onPress={resetAllFilters} hitSlop={8}>
              <Text style={[styles.clearAllText, { color: colors.primary }]}>
                {t.explore.clearFilters}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* School List */}
      <FlatList
        data={filteredSchools}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={
          filteredSchools.length === 0 ? styles.emptyListContent : styles.listContent
        }
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={7}
        removeClippedSubviews
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void fetchSchools(true)}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title={t.explore.noResultsTitle}
            description={t.explore.noResultsDesc}
            actionLabel={t.explore.clearFilters}
            onAction={resetAllFilters}
          />
        }
      />

      {/* Multi-criteria Filter Sheet */}
      <FilterSheet
        visible={filterSheetVisible}
        filters={filters}
        facets={facets}
        matchedCount={filteredSchools.length}
        onChange={setFilters}
        onReset={() => setFilters((prev) => ({ ...EMPTY_FILTERS, query: prev.query }))}
        onClose={() => setFilterSheetVisible(false)}
      />

      {/* Cross-platform Compare Replacement Dialog */}
      <CompareReplaceModal
        visible={pendingCompareId !== null}
        existingSchools={existingCompareSchools}
        onReplace={handleReplaceCompare}
        onClose={() => setPendingCompareId(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  loadingText: {
    fontSize: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
  },
  langToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  langToggleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    height: 44,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterCountDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  filterCountText: {
    fontSize: 10,
    fontWeight: '800',
  },
  quickFilterWrap: {
    marginBottom: SPACING.sm,
  },
  quickFilterContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  levelChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  levelChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  metaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  resultCount: {
    fontSize: 12,
    fontWeight: '600',
  },
  metaBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  cacheBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.pill,
  },
  cacheBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  clearAllText: {
    fontSize: 12,
    fontWeight: '700',
  },
  listContent: {
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xxl,
  },
  emptyListContent: {
    flexGrow: 1,
  },
});
