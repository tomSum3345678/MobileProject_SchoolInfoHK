import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '@/theme/useAppTheme';
import { useI18n } from '@/i18n/translations';
import { useSchoolStore } from '@/store/useSchoolStore';
import { RADII, SPACING } from '@/theme/tokens';
import {
  formatLevelShort,
  openDirections,
  pickText,
} from '@/utils/schoolHelpers';
import { SchoolMap } from '@/components/SchoolMap';
import type { School } from '@/types/school';

const MAX_MAP_PINS = 120;

export default function MapExplorerScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { lang, t } = useI18n();

  const schools = useSchoolStore((s) => s.schools);
  const facets = useSchoolStore((s) => s.facets);

  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<string | null>('PRIMARY');
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);

  const mappableSchools = useMemo(() => {
    return schools.filter((s) => {
      if (s.latitude === null || s.longitude === null) return false;
      if (selectedDistrict && s.district.en !== selectedDistrict) return false;
      if (selectedLevel && s.level.en !== selectedLevel) return false;
      return true;
    });
  }, [schools, selectedDistrict, selectedLevel]);

  const displayedSchools = useMemo(
    () => mappableSchools.slice(0, MAX_MAP_PINS),
    [mappableSchools]
  );

  const activeSchool =
    selectedSchool && displayedSchools.some((s) => s.id === selectedSchool.id)
      ? selectedSchool
      : displayedSchools[0] ?? null;

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t.map.title}</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {t.map.showingPins(displayedSchools.length, mappableSchools.length)}
        </Text>
      </View>

      {/* Level Pills */}
      <View style={styles.filterRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRowContent}
        >
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setSelectedLevel(null)}
            style={[
              styles.chip,
              {
                backgroundColor:
                  selectedLevel === null ? colors.primary : colors.surface,
                borderColor:
                  selectedLevel === null ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                {
                  color:
                    selectedLevel === null
                      ? colors.primaryText
                      : colors.textSecondary,
                },
              ]}
            >
              {t.common.all}
            </Text>
          </TouchableOpacity>
          {facets.levels.map((lv) => {
            const active = selectedLevel === lv.value;
            return (
              <TouchableOpacity
                key={lv.value}
                activeOpacity={0.75}
                onPress={() => setSelectedLevel(active ? null : lv.value)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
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

      {/* District Pills */}
      <View style={styles.filterRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRowContent}
        >
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setSelectedDistrict(null)}
            style={[
              styles.chip,
              {
                backgroundColor:
                  selectedDistrict === null ? colors.compare : colors.surface,
                borderColor:
                  selectedDistrict === null ? colors.compare : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                {
                  color:
                    selectedDistrict === null ? '#FFFFFF' : colors.textSecondary,
                },
              ]}
            >
              {t.map.allDistricts}
            </Text>
          </TouchableOpacity>
          {facets.districts.map((dist) => {
            const active = selectedDistrict === dist.value;
            return (
              <TouchableOpacity
                key={dist.value}
                activeOpacity={0.75}
                onPress={() => setSelectedDistrict(active ? null : dist.value)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.compare : colors.surface,
                    borderColor: active ? colors.compare : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {pickText(dist.label, lang)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Map Area */}
      <View style={styles.mapWrapper}>
        <SchoolMap
          schools={displayedSchools}
          selectedSchool={activeSchool}
          onSelectSchool={setSelectedSchool}
          height={Platform.OS === 'web' ? 300 : 380}
        />
      </View>

      {/* Selected School Preview Card */}
      {activeSchool ? (
        <View
          style={[
            styles.previewCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.previewInfo}>
            <Text style={[styles.previewName, { color: colors.text }]} numberOfLines={1}>
              {pickText(activeSchool.name, lang)}
            </Text>
            <Text
              style={[styles.previewMeta, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {pickText(activeSchool.category, lang)} · {pickText(activeSchool.district, lang)}
            </Text>
            <Text
              style={[styles.previewAddress, { color: colors.textMuted }]}
              numberOfLines={1}
            >
              {pickText(activeSchool.address, lang)}
            </Text>
          </View>
          <View style={styles.previewActions}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => void openDirections(activeSchool, lang)}
              style={[styles.secondaryBtn, { backgroundColor: colors.surfaceAlt }]}
            >
              <Ionicons name="navigate-outline" size={16} color={colors.primary} />
              <Text style={[styles.secondaryBtnText, { color: colors.primary }]}>
                {t.detail.directions}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: '/school/[id]',
                  params: { id: activeSchool.id },
                })
              }
              style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.primaryBtnText, { color: colors.primaryText }]}>
                {t.map.viewDetails}
              </Text>
              <Ionicons name="arrow-forward" size={15} color={colors.primaryText} />
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {/* Quick School Selector Strip (especially handy on Web & dense districts) */}
      <FlatList
        data={displayedSchools}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.stripContent}
        style={styles.stripList}
        renderItem={({ item }) => {
          const isCurrent = activeSchool?.id === item.id;
          return (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setSelectedSchool(item)}
              style={[
                styles.stripCard,
                {
                  backgroundColor: isCurrent ? colors.primarySoft : colors.surface,
                  borderColor: isCurrent ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.stripName,
                  { color: isCurrent ? colors.primary : colors.text },
                ]}
                numberOfLines={1}
              >
                {pickText(item.name, lang)}
              </Text>
              <Text style={[styles.stripDistrict, { color: colors.textMuted }]} numberOfLines={1}>
                {pickText(item.district, lang)}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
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
  filterRow: {
    marginBottom: SPACING.sm,
  },
  chipRowContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  mapWrapper: {
    marginHorizontal: SPACING.lg,
    borderRadius: RADII.lg,
    overflow: 'hidden',
  },
  previewCard: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADII.lg,
    borderWidth: 1,
    gap: SPACING.sm,
  },
  previewInfo: {
    gap: 2,
  },
  previewName: {
    fontSize: 15,
    fontWeight: '700',
  },
  previewMeta: {
    fontSize: 12,
    fontWeight: '500',
  },
  previewAddress: {
    fontSize: 12,
  },
  previewActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: 9,
    borderRadius: RADII.md,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: 9,
    borderRadius: RADII.md,
  },
  primaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  stripList: {
    maxHeight: 74,
    marginTop: SPACING.sm,
  },
  stripContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    alignItems: 'center',
  },
  stripCard: {
    width: 190,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  stripName: {
    fontSize: 13,
    fontWeight: '600',
  },
  stripDistrict: {
    fontSize: 11,
    marginTop: 2,
  },
});
