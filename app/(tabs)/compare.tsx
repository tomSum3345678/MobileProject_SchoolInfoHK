import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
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
import { usePreferencesStore } from '@/store/usePreferencesStore';
import { RADII, SPACING } from '@/theme/tokens';
import {
  callPhoneNumber,
  openExternalUrl,
  pickText,
} from '@/utils/schoolHelpers';
import { EmptyState } from '@/components/EmptyState';
import { SchoolMap } from '@/components/SchoolMap';
import type { School } from '@/types/school';

interface CompareRow {
  key: string;
  label: string;
  valA: string;
  valB: string;
  onPressA?: () => void;
  onPressB?: () => void;
}

export default function CompareScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { lang, t } = useI18n();

  const schoolById = useSchoolStore((s) => s.schoolById);
  const compareIds = usePreferencesStore((s) => s.compareIds);
  const favoriteIds = usePreferencesStore((s) => s.favoriteIds);
  const toggleCompare = usePreferencesStore((s) => s.toggleCompare);
  const removeCompare = usePreferencesStore((s) => s.removeCompare);
  const swapCompare = usePreferencesStore((s) => s.swapCompare);
  const clearCompare = usePreferencesStore((s) => s.clearCompare);

  const [highlightDiff, setHighlightDiff] = useState(true);

  const selectedSchools = useMemo(
    () => compareIds.map((id) => schoolById[id]).filter((s): s is School => Boolean(s)),
    [compareIds, schoolById]
  );

  const favoriteQuickPicks = useMemo(
    () =>
      favoriteIds
        .filter((id) => !compareIds.includes(id))
        .map((id) => schoolById[id])
        .filter((s): s is School => Boolean(s))
        .slice(0, 6),
    [favoriteIds, compareIds, schoolById]
  );

  const openDetail = (school: School) => {
    router.push({ pathname: '/school/[id]', params: { id: school.id } });
  };

  if (selectedSchools.length < 2) {
    const first = selectedSchools[0];
    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>{t.compare.title}</Text>
          {selectedSchools.length > 0 ? (
            <TouchableOpacity onPress={clearCompare} hitSlop={8}>
              <Text style={[styles.headerAction, { color: colors.danger }]}>
                {t.compare.clearAll}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView contentContainerStyle={styles.partialContent}>
          {first ? (
            <View
              style={[
                styles.oneSelectedBanner,
                { backgroundColor: colors.compareSoft, borderColor: colors.compare },
              ]}
            >
              <Text style={[styles.oneSelectedHint, { color: colors.compare }]}>
                {t.compare.oneSelectedHint}
              </Text>
              <View
                style={[
                  styles.selectedChipCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <TouchableOpacity
                  style={styles.selectedChipMain}
                  onPress={() => openDetail(first)}
                >
                  <Text style={[styles.selectedChipName, { color: colors.text }]}>
                    {pickText(first.name, lang)}
                  </Text>
                  <Text style={[styles.selectedChipMeta, { color: colors.textMuted }]}>
                    {pickText(first.category, lang)} · {pickText(first.district, lang)}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => removeCompare(first.id)}
                  hitSlop={8}
                >
                  <Ionicons name="close-circle" size={22} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <EmptyState
              icon="git-compare-outline"
              title={t.compare.emptyTitle}
              description={t.compare.emptyDesc}
              actionLabel={t.compare.browseSchools}
              onAction={() => router.navigate('/')}
            />
          )}

          {favoriteQuickPicks.length > 0 ? (
            <View style={styles.quickPickSection}>
              <Text style={[styles.quickPickTitle, { color: colors.text }]}>
                {t.compare.pickFromSaved}
              </Text>
              {favoriteQuickPicks.map((school) => (
                <TouchableOpacity
                  key={school.id}
                  activeOpacity={0.75}
                  onPress={() => toggleCompare(school.id)}
                  style={[
                    styles.quickPickRow,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.quickPickInfo}>
                    <Text
                      style={[styles.quickPickName, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {pickText(school.name, lang)}
                    </Text>
                    <Text
                      style={[styles.quickPickMeta, { color: colors.textMuted }]}
                      numberOfLines={1}
                    >
                      {pickText(school.category, lang)} · {pickText(school.district, lang)}
                    </Text>
                  </View>
                  <Ionicons name="add-circle-outline" size={22} color={colors.compare} />
                </TouchableOpacity>
              ))}
            </View>
          ) : null}

          {first ? (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.navigate('/')}
              style={[styles.browseCta, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.browseCtaText, { color: colors.primaryText }]}>
                {t.compare.browseSchools}
              </Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    );
  }

  const [schoolA, schoolB] = selectedSchools;

  const rows: CompareRow[] = [
    {
      key: 'category',
      label: t.detail.category,
      valA: pickText(schoolA.category, lang) || t.common.notAvailable,
      valB: pickText(schoolB.category, lang) || t.common.notAvailable,
    },
    {
      key: 'district',
      label: t.detail.district,
      valA: pickText(schoolA.district, lang) || t.common.notAvailable,
      valB: pickText(schoolB.district, lang) || t.common.notAvailable,
    },
    {
      key: 'financeType',
      label: t.detail.financeType,
      valA: pickText(schoolA.financeType, lang) || t.common.notAvailable,
      valB: pickText(schoolB.financeType, lang) || t.common.notAvailable,
    },
    {
      key: 'gender',
      label: t.detail.gender,
      valA: pickText(schoolA.gender, lang) || t.common.notAvailable,
      valB: pickText(schoolB.gender, lang) || t.common.notAvailable,
    },
    {
      key: 'session',
      label: t.detail.session,
      valA: pickText(schoolA.session, lang) || t.common.notAvailable,
      valB: pickText(schoolB.session, lang) || t.common.notAvailable,
    },
    {
      key: 'religion',
      label: t.detail.religion,
      valA: pickText(schoolA.religion, lang) || t.common.notAvailable,
      valB: pickText(schoolB.religion, lang) || t.common.notAvailable,
    },
    {
      key: 'address',
      label: t.detail.address,
      valA: pickText(schoolA.address, lang) || t.common.notAvailable,
      valB: pickText(schoolB.address, lang) || t.common.notAvailable,
    },
    {
      key: 'telephone',
      label: t.detail.telephone,
      valA: schoolA.telephone ?? t.common.notAvailable,
      valB: schoolB.telephone ?? t.common.notAvailable,
      onPressA: schoolA.telephone
        ? () => void callPhoneNumber(schoolA.telephone!)
        : undefined,
      onPressB: schoolB.telephone
        ? () => void callPhoneNumber(schoolB.telephone!)
        : undefined,
    },
    {
      key: 'fax',
      label: t.detail.fax,
      valA: schoolA.fax ?? t.common.notAvailable,
      valB: schoolB.fax ?? t.common.notAvailable,
    },
    {
      key: 'website',
      label: t.detail.website,
      valA: schoolA.website ?? t.common.notAvailable,
      valB: schoolB.website ?? t.common.notAvailable,
      onPressA: schoolA.website
        ? () => void openExternalUrl(schoolA.website!)
        : undefined,
      onPressB: schoolB.website
        ? () => void openExternalUrl(schoolB.website!)
        : undefined,
    },
  ];

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t.compare.title}</Text>
        <View style={styles.headerRightGroup}>
          <TouchableOpacity
            onPress={swapCompare}
            style={[
              styles.toolbarBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons name="swap-horizontal" size={16} color={colors.primary} />
            <Text style={[styles.toolbarBtnText, { color: colors.text }]}>
              {t.compare.swap}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={clearCompare}
            style={[
              styles.toolbarBtn,
              { backgroundColor: colors.dangerSoft, borderColor: colors.dangerSoft },
            ]}
          >
            <Text style={[styles.toolbarBtnText, { color: colors.danger }]}>
              {t.compare.clearAll}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Diff toggle */}
      <View style={styles.diffToggleRow}>
        <Text style={[styles.diffToggleLabel, { color: colors.textSecondary }]}>
          {t.compare.highlightDiff}
        </Text>
        <Switch
          value={highlightDiff}
          onValueChange={setHighlightDiff}
          trackColor={{ false: colors.border, true: colors.primary }}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Side-by-side School Headers */}
        <View style={styles.pairHeaderRow}>
          {[schoolA, schoolB].map((school) => (
            <View
              key={school.id}
              style={[
                styles.pairHeaderCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.pairHeaderTop}>
                <TouchableOpacity
                  onPress={() => openDetail(school)}
                  style={styles.pairNameTouch}
                >
                  <Text
                    style={[styles.pairName, { color: colors.primary }]}
                    numberOfLines={3}
                  >
                    {pickText(school.name, lang)}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => removeCompare(school.id)}
                  hitSlop={8}
                >
                  <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
              <Text style={[styles.pairSub, { color: colors.textMuted }]} numberOfLines={1}>
                {pickText(school.district, lang)}
              </Text>
            </View>
          ))}
        </View>

        {/* Matrix Rows */}
        <View
          style={[
            styles.matrixCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {rows.map((row, idx) => {
            const isDifferent = row.valA !== row.valB;
            const rowBg =
              highlightDiff && isDifferent ? colors.diffHighlight : 'transparent';

            return (
              <View
                key={row.key}
                style={[
                  styles.matrixRow,
                  { backgroundColor: rowBg },
                  idx > 0 && { borderTopWidth: 1, borderTopColor: colors.borderSubtle },
                ]}
              >
                <Text style={[styles.matrixLabel, { color: colors.textMuted }]}>
                  {row.label}
                </Text>
                <View style={styles.matrixValues}>
                  <View style={styles.matrixCell}>
                    {row.onPressA ? (
                      <TouchableOpacity onPress={row.onPressA}>
                        <Text
                          style={[
                            styles.matrixVal,
                            { color: colors.primary, textDecorationLine: 'underline' },
                          ]}
                        >
                          {row.valA}
                        </Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={[styles.matrixVal, { color: colors.text }]}>
                        {row.valA}
                      </Text>
                    )}
                  </View>

                  <View
                    style={[styles.cellDivider, { backgroundColor: colors.borderSubtle }]}
                  />

                  <View style={styles.matrixCell}>
                    {row.onPressB ? (
                      <TouchableOpacity onPress={row.onPressB}>
                        <Text
                          style={[
                            styles.matrixVal,
                            { color: colors.primary, textDecorationLine: 'underline' },
                          ]}
                        >
                          {row.valB}
                        </Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={[styles.matrixVal, { color: colors.text }]}>
                        {row.valB}
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* Maps Row */}
        <Text style={[styles.mapsHeading, { color: colors.text }]}>
          {t.compare.mapsRow}
        </Text>
        <View style={styles.pairMapsRow}>
          {[schoolA, schoolB].map((school) => (
            <View
              key={school.id}
              style={[
                styles.pairMapCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {school.latitude !== null && school.longitude !== null ? (
                <SchoolMap
                  schools={[school]}
                  selectedSchool={school}
                  height={160}
                  interactive={false}
                />
              ) : (
                <View style={[styles.noMapMini, { backgroundColor: colors.surfaceAlt }]}>
                  <Text style={[styles.noMapMiniText, { color: colors.textMuted }]}>
                    {t.common.notAvailable}
                  </Text>
                </View>
              )}
              <Text
                style={[styles.pairMapLabel, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {pickText(school.name, lang)}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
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
    paddingBottom: SPACING.sm,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  headerAction: {
    fontSize: 14,
    fontWeight: '700',
  },
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  toolbarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  toolbarBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  diffToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  diffToggleLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  partialContent: {
    flexGrow: 1,
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  oneSelectedBanner: {
    padding: SPACING.lg,
    borderRadius: RADII.lg,
    borderWidth: 1,
    gap: SPACING.md,
  },
  oneSelectedHint: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
  },
  selectedChipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  selectedChipMain: {
    flex: 1,
    gap: 2,
  },
  selectedChipName: {
    fontSize: 14,
    fontWeight: '700',
  },
  selectedChipMeta: {
    fontSize: 12,
  },
  quickPickSection: {
    gap: SPACING.sm,
  },
  quickPickTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  quickPickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  quickPickInfo: {
    flex: 1,
    gap: 2,
  },
  quickPickName: {
    fontSize: 14,
    fontWeight: '600',
  },
  quickPickMeta: {
    fontSize: 12,
  },
  browseCta: {
    paddingVertical: 14,
    borderRadius: RADII.md,
    alignItems: 'center',
  },
  browseCtaText: {
    fontSize: 15,
    fontWeight: '700',
  },
  scrollContent: {
    padding: SPACING.lg,
    gap: SPACING.md,
    paddingBottom: 36,
  },
  pairHeaderRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  pairHeaderCard: {
    flex: 1,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    gap: 6,
  },
  pairHeaderTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 6,
  },
  pairNameTouch: {
    flex: 1,
  },
  pairName: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
  },
  pairSub: {
    fontSize: 11,
    fontWeight: '600',
  },
  matrixCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  matrixRow: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    gap: 6,
  },
  matrixLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  matrixValues: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  matrixCell: {
    flex: 1,
  },
  cellDivider: {
    width: 1,
    alignSelf: 'stretch',
  },
  matrixVal: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '500',
  },
  mapsHeading: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: SPACING.xs,
  },
  pairMapsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  pairMapCard: {
    flex: 1,
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  pairMapLabel: {
    fontSize: 11,
    fontWeight: '600',
    padding: SPACING.sm,
  },
  noMapMini: {
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noMapMiniText: {
    fontSize: 12,
  },
});
